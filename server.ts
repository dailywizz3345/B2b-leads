import 'dotenv/config';
import express from 'express';
import dns from 'node:dns/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classifyEmail,
  getProviderFromDomain,
  type BatchQueryStep,
  type LeadRecord,
  type MxStatus,
  type PlatformId,
} from './src/shared/leadConfig.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// In-memory DNS MX cache (5-minute TTL)
const mxCache = new Map<string, { status: MxStatus; mxHost?: string; expiresAt: number }>();
const MX_TTL_MS = 5 * 60 * 1000;

async function verifyDomainMx(domainRaw: string): Promise<{ status: MxStatus; mxHost?: string }> {
  const domain = domainRaw.trim().toLowerCase();
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain) || !getProviderFromDomain(domain)) {
    return { status: 'No MX' };
  }

  const cached = mxCache.get(domain);
  if (cached && cached.expiresAt > Date.now()) {
    return { status: cached.status, mxHost: cached.mxHost };
  }

  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('DNS MX timeout')), 3500)
      ),
    ]);

    if (Array.isArray(records) && records.length > 0) {
      const sorted = [...records].sort((a, b) => a.priority - b.priority);
      const result = { status: 'Valid MX' as MxStatus, mxHost: sorted[0].exchange };
      mxCache.set(domain, { ...result, expiresAt: Date.now() + MX_TTL_MS });
      return result;
    }
  } catch {
    // Fall through to No MX
  }

  const fallback = { status: 'No MX' as MxStatus };
  mxCache.set(domain, { ...fallback, expiresAt: Date.now() + 60_000 });
  return fallback;
}

function sanitizeHttpUrl(rawUrl: string | undefined, fallbackPlatform: PlatformId): string {
  if (rawUrl && typeof rawUrl === 'string') {
    try {
      const parsed = new URL(rawUrl.trim());
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      // ignore invalid URL
    }
  }
  switch (fallbackPlatform) {
    case 'linkedin':
      return 'https://www.linkedin.com';
    case 'facebook':
      return 'https://www.facebook.com';
    case 'instagram':
      return 'https://www.instagram.com';
    case 'x':
      return 'https://x.com';
  }
}

function inferPlatformFromUrl(urlStr: string, defaultPlatform: PlatformId): {
  platform: PlatformId;
  platformLabel: string;
} {
  const lower = urlStr.toLowerCase();
  if (lower.includes('linkedin.com')) return { platform: 'linkedin', platformLabel: 'LinkedIn' };
  if (lower.includes('facebook.com') || lower.includes('fb.com'))
    return { platform: 'facebook', platformLabel: 'Facebook' };
  if (lower.includes('instagram.com')) return { platform: 'instagram', platformLabel: 'Instagram' };
  if (lower.includes('x.com') || lower.includes('twitter.com'))
    return { platform: 'x', platformLabel: 'X.com' };

  const map: Record<PlatformId, string> = {
    linkedin: 'LinkedIn',
    facebook: 'Facebook',
    instagram: 'Instagram',
    x: 'X.com',
  };
  return { platform: defaultPlatform, platformLabel: map[defaultPlatform] };
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

interface SerperOrganicItem {
  title?: string;
  link?: string;
  snippet?: string;
  sitelinks?: Array<{ title?: string; link?: string; snippet?: string }>;
}

interface SerperResponseBody {
  organic?: SerperOrganicItem[];
  message?: string;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, provider: 'serper' });
  });

  // Real DNS MX verification endpoint
  app.post('/api/verify-mx', async (req, res) => {
    const domainsInput = req.body?.domains;
    if (!Array.isArray(domainsInput) || domainsInput.length === 0 || domainsInput.length > 200) {
      res.status(400).json({ error: 'Provide an array of 1 to 200 domains.' });
      return;
    }

    const uniqueDomains = Array.from(
      new Set(
        domainsInput
          .filter((d): d is string => typeof d === 'string')
          .map((d) => d.trim().toLowerCase())
          .filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(d))
      )
    );

    const results: Record<string, { status: MxStatus; mxHost?: string }> = {};
    await Promise.all(
      uniqueDomains.map(async (domain) => {
        results[domain] = await verifyDomainMx(domain);
      })
    );

    res.json({ results });
  });

  // Dedicated sequential Serper.dev JSON Search API endpoint
  app.post('/api/harvest/serper', async (req, res) => {
    const headerKey = req.header('x-api-key')?.trim();
    const serperKey = headerKey || process.env.SERPER_API_KEY?.trim() || '';

    if (!serperKey) {
      res.status(401).json({
        error: 'Serper.dev API key is missing. Open API Settings to enter your key.',
        code: 'API_KEY_MISSING',
        leads: [],
      });
      return;
    }

    const step = req.body?.step as BatchQueryStep | undefined;
    const personalOnly = req.body?.personalOnly !== false;
    const countryCodeRaw =
      typeof req.body?.countryCode === 'string' ? req.body.countryCode.trim().toLowerCase() : 'us';
    const countryCode = /^[a-z]{2}$/.test(countryCodeRaw) ? countryCodeRaw : 'us';
    const fallbackPlace =
      typeof req.body?.place === 'string' ? req.body.place.slice(0, 120).trim() : '';

    if (
      !step ||
      typeof step !== 'object' ||
      typeof step.query !== 'string' ||
      step.query.length === 0 ||
      step.query.length > 1000
    ) {
      res.status(400).json({ error: 'Invalid query step payload.', leads: [] });
      return;
    }

    const pageNum = typeof step.page === 'number' && step.page >= 1 && step.page <= 20 ? step.page : 1;
    const cleanQuery = step.query
      .replace(/["'()]/g, ' ')
      .replace(/\bOR\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15_000);

      const serperRes = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        headers: {
          'X-API-KEY': serperKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: cleanQuery,
          gl: countryCode,
          num: 10,
          page: pageNum,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (serperRes.status === 429) {
        res.status(429).json({
          error: 'Serper.dev rate limit reached (429). Pausing briefly before retrying.',
          code: 'RATE_LIMITED',
          leads: [],
        });
        return;
      }

      if (serperRes.status === 401 || serperRes.status === 403) {
        res.status(401).json({
          error: 'Serper.dev rejected the API key (401/403). Verify your key in API Settings.',
          code: 'API_KEY_ERROR',
          leads: [],
        });
        return;
      }

      if (!serperRes.ok) {
        const errBody = (await serperRes.json().catch(() => ({}))) as SerperResponseBody;
        res.status(serperRes.status).json({
          error: errBody?.message || `Serper.dev returned status ${serperRes.status}.`,
          code: 'SERPER_ERROR',
          leads: [],
        });
        return;
      }

      const data = (await serperRes.json()) as SerperResponseBody;
      const organic = Array.isArray(data.organic) ? data.organic : [];

      const collectedLeads: LeadRecord[] = [];
      const seenBatchEmails = new Set<string>();

      for (const item of organic) {
        const title = typeof item.title === 'string' ? item.title.trim() : '';
        const snippet = typeof item.snippet === 'string' ? item.snippet.trim() : '';
        const link = typeof item.link === 'string' ? item.link.trim() : '';

        const sitelinksText = Array.isArray(item.sitelinks)
          ? item.sitelinks
              .map((s) => `${s.title ?? ''} ${s.snippet ?? ''} ${s.link ?? ''}`)
              .join(' ')
          : '';

        const searchableText = `${title} ${snippet} ${link} ${sitelinksText}`;
        const extracted = searchableText.match(EMAIL_REGEX) ?? [];

        for (const rawEmail of extracted) {
          const classified = classifyEmail(rawEmail, personalOnly);
          if (!classified.valid || !classified.provider) continue;
          if (seenBatchEmails.has(classified.email)) continue;
          seenBatchEmails.add(classified.email);

          const safeUrl = sanitizeHttpUrl(link, step.platform);
          const inferredPlatform = inferPlatformFromUrl(safeUrl, step.platform);
          const displayName =
            title.split(/\s[-|•—]\s/)[0]?.trim() || title || 'Public Profile';

          collectedLeads.push({
            id: `${classified.email}-${step.index}-${pageNum}`,
            name: displayName.slice(0, 120),
            snippet: (snippet || title || `${step.platformLabel} result`).slice(0, 240),
            email: classified.email,
            domain: classified.domain,
            provider: classified.provider,
            platform: inferredPlatform.platform,
            platformLabel: inferredPlatform.platformLabel,
            place: step.place || fallbackPlace || step.country,
            country: step.country || 'Global',
            region: step.region || 'Global',
            sourceUrl: safeUrl,
            mxStatus: 'Checking',
          });
        }
      }

      // Immediately verify DNS MX records for unique domains discovered on this page
      const uniqueDomains = Array.from(new Set(collectedLeads.map((l) => l.domain)));
      const mxResults = new Map<string, { status: MxStatus; mxHost?: string }>();
      await Promise.all(
        uniqueDomains.map(async (d) => {
          mxResults.set(d, await verifyDomainMx(d));
        })
      );

      const verifiedLeads = collectedLeads.map((lead) => {
        const mx = mxResults.get(lead.domain);
        return {
          ...lead,
          mxStatus: mx?.status ?? 'No MX',
          mxHost: mx?.mxHost,
        };
      });

      res.json({
        leads: verifiedLeads,
        organicCount: organic.length,
      });
    } catch (err: unknown) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      res.status(isTimeout ? 504 : 502).json({
        error: isTimeout
          ? 'Serper.dev request timed out.'
          : 'Failed to connect to Serper.dev Search API.',
        code: 'NETWORK_ERROR',
        leads: [],
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LeadPulse server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start LeadPulse server:', err);
  process.exit(1);
});
