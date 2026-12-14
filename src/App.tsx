import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildBatchQueryPlan,
  getCountryCode,
  type LeadRecord,
  type MxStatus,
  type SearchParams,
} from './shared/leadConfig';
import { SearchCard } from './components/SearchCard';
import { QueryPreview } from './components/QueryPreview';
import { ResultsTable } from './components/ResultsTable';
import { ApiSettingsModal } from './components/ApiSettingsModal';

const SERPER_KEY_STORAGE = 'leadpulse_serper_api_key';

const DEFAULT_PARAMS: SearchParams = {
  name: '',
  position: 'Marketing Director',
  place: 'London',
  region: 'europe',
  country: 'United Kingdom',
  platforms: ['linkedin', 'facebook', 'instagram', 'x'],
  targetCount: 1000,
  personalOnly: true,
};

function sleepInterruptible(ms: number, shouldStop: () => boolean): Promise<boolean> {
  return new Promise((resolve) => {
    const start = Date.now();
    const interval = setInterval(() => {
      if (shouldStop()) {
        clearInterval(interval);
        resolve(false);
        return;
      }
      if (Date.now() - start >= ms) {
        clearInterval(interval);
        resolve(true);
      }
    }, 150);
  });
}

export default function App() {
  const [params, setParams] = useState<SearchParams>(DEFAULT_PARAMS);
  const [serperKey, setSerperKey] = useState<string>(() => {
    try {
      return localStorage.getItem(SERPER_KEY_STORAGE) ?? '';
    } catch {
      return '';
    }
  });
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [isHarvesting, setIsHarvesting] = useState(false);
  const [isVerifyingMx, setIsVerifyingMx] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rateLimitCountdown, setRateLimitCountdown] = useState<number | null>(null);
  const [progress, setProgress] = useState({
    completedBatches: 0,
    totalBatches: 0,
    activeLabel: '',
  });

  const abortRef = useRef<AbortController | null>(null);
  const stopRequestedRef = useRef(false);
  const leadsRef = useRef<LeadRecord[]>(leads);

  useEffect(() => {
    leadsRef.current = leads;
  }, [leads]);

  const handleSaveSerperKey = useCallback((nextKey: string) => {
    setSerperKey(nextKey);
    try {
      if (nextKey) {
        localStorage.setItem(SERPER_KEY_STORAGE, nextKey);
      } else {
        localStorage.removeItem(SERPER_KEY_STORAGE);
      }
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const handleStopHarvest = useCallback(() => {
    stopRequestedRef.current = true;
    setRateLimitCountdown(null);
    if (abortRef.current) {
      abortRef.current.abort();
    }
    setIsHarvesting(false);
    setStatusMessage('Harvest stopped. All loaded leads have been kept in the table.');
  }, []);

  const verifyDomainsForLeads = useCallback(async (domains: string[]) => {
    const unique = Array.from(new Set(domains)).slice(0, 200);
    if (unique.length === 0) return;

    setIsVerifyingMx(true);
    try {
      const res = await fetch('/api/verify-mx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domains: unique }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          results: Record<string, { status: MxStatus; mxHost?: string }>;
        };
        setLeads((prev) =>
          prev.map((lead) => {
            const updated = data.results[lead.domain];
            return updated
              ? { ...lead, mxStatus: updated.status, mxHost: updated.mxHost }
              : lead;
          })
        );
      }
    } finally {
      setIsVerifyingMx(false);
    }
  }, []);

  const handleAddExtractedLeads = useCallback(
    (incomingLeads: LeadRecord[]) => {
      const existingEmails = new Set(leadsRef.current.map((l) => l.email.toLowerCase()));
      const newUnique: LeadRecord[] = [];
      let duplicateCount = 0;

      for (const item of incomingLeads) {
        const key = item.email.toLowerCase();
        if (existingEmails.has(key)) {
          duplicateCount++;
          continue;
        }
        existingEmails.add(key);
        newUnique.push(item);
      }

      if (newUnique.length > 0) {
        setLeads((prev) => [...prev, ...newUnique]);
        void verifyDomainsForLeads(newUnique.map((l) => l.domain));
      }

      return { addedCount: newUnique.length, duplicateCount };
    },
    [verifyDomainsForLeads]
  );

  const handleStartHarvest = useCallback(async () => {
    const hasCriteria =
      params.name.trim().length > 0 ||
      params.position.trim().length > 0 ||
      params.place.trim().length > 0 ||
      (params.country && params.country !== 'all');

    if (!hasCriteria) {
      setValidationError(
        'Enter at least one of Name, Position, Place, or select a specific Country before starting.'
      );
      return;
    }

    if (!serperKey.trim()) {
      setValidationError(
        'Enter your Serper.dev API key in API Settings, or use the Manual X-Ray & Paste Extractor tab.'
      );
      setIsApiModalOpen(true);
      return;
    }

    setValidationError(null);
    setErrorMessage(null);
    setStatusMessage(null);
    setRateLimitCountdown(null);
    setLeads([]);
    setIsHarvesting(true);
    stopRequestedRef.current = false;

    const queryPlan = buildBatchQueryPlan(params);
    const countryCode = getCountryCode(params.region, params.country, params.place);

    setProgress({
      completedBatches: 0,
      totalBatches: queryPlan.length,
      activeLabel: 'Starting sequential Serper.dev harvest...',
    });

    const seenEmails = new Set<string>();
    let consecutive429Retries = 0;
    let consecutiveEmptyPages = 0;

    for (let i = 0; i < queryPlan.length; i++) {
      if (stopRequestedRef.current) break;
      if (seenEmails.size >= params.targetCount) break;

      const step = queryPlan[i];
      const activeSummary = `${step.platformLabel} · ${step.providerGroup} · Page ${step.page}`;

      setProgress({
        completedBatches: i,
        totalBatches: queryPlan.length,
        activeLabel: activeSummary,
      });

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/harvest/serper', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-KEY': serperKey.trim(),
          },
          signal: controller.signal,
          body: JSON.stringify({
            step,
            countryCode,
            personalOnly: params.personalOnly,
            place: params.place,
          }),
        });

        const payload = (await res.json()) as {
          leads?: LeadRecord[];
          error?: string;
          code?: string;
        };

        // Handle 429 with automatic 10-second countdown pause & retry
        if (res.status === 429) {
          consecutive429Retries++;
          if (consecutive429Retries > 3) {
            setErrorMessage(
              'Serper.dev rate limit persisted after 3 automatic retries. Loaded leads remain saved in the table.'
            );
            break;
          }

          for (let sec = 10; sec >= 1; sec--) {
            if (stopRequestedRef.current) break;
            setRateLimitCountdown(sec);
            const ok = await sleepInterruptible(1000, () => stopRequestedRef.current);
            if (!ok) break;
          }
          setRateLimitCountdown(null);
          if (stopRequestedRef.current) break;

          // Retry the exact same query step
          i--;
          continue;
        }

        consecutive429Retries = 0;

        if (!res.ok) {
          setErrorMessage(payload.error || `Serper.dev request failed (${res.status}).`);
          if (res.status === 401 || res.status === 403) {
            setIsApiModalOpen(true);
          }
          break;
        }

        // Immediately save and render newly found emails after every single page
        const incoming = Array.isArray(payload.leads) ? payload.leads : [];
        const newUnique: LeadRecord[] = [];
        for (const item of incoming) {
          const emailKey = item.email.toLowerCase();
          if (seenEmails.has(emailKey)) continue;
          if (seenEmails.size >= params.targetCount) break;
          seenEmails.add(emailKey);
          newUnique.push(item);
        }

        if (newUnique.length > 0) {
          consecutiveEmptyPages = 0;
          setLeads((prev) => [...prev, ...newUnique]);
        } else {
          consecutiveEmptyPages++;
        }

        setProgress({
          completedBatches: i + 1,
          totalBatches: queryPlan.length,
          activeLabel: activeSummary,
        });

        if (seenEmails.size >= params.targetCount) {
          break;
        }

        if (consecutiveEmptyPages >= 12 && i >= 15) {
          setStatusMessage(
            `Completed sequential search across ${i + 1} queries. Loaded ${seenEmails.size.toLocaleString()} unique matching leads.`
          );
          break;
        }

        // Sequential throttling: wait 1,500ms between requests to prevent 429 errors
        if (i < queryPlan.length - 1 && !stopRequestedRef.current) {
          const ok = await sleepInterruptible(1500, () => stopRequestedRef.current);
          if (!ok) break;
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          break;
        }
        setErrorMessage('Network interruption while querying Serper.dev.');
        break;
      }
    }

    abortRef.current = null;
    setRateLimitCountdown(null);
    setIsHarvesting(false);

    if (!stopRequestedRef.current) {
      setStatusMessage((prev) =>
        prev ||
        `Harvest finished with ${seenEmails.size.toLocaleString()} unique leads loaded.`
      );
    }
  }, [params, serperKey]);

  const handleReverifyMx = useCallback(async () => {
    if (leads.length === 0) return;
    await verifyDomainsForLeads(leads.map((l) => l.domain));
  }, [leads, verifyDomainsForLeads]);

  const handleReset = () => {
    setParams({
      name: '',
      position: '',
      place: '',
      region: 'all',
      country: 'all',
      platforms: ['linkedin', 'facebook', 'instagram', 'x'],
      targetCount: 1000,
      personalOnly: true,
    });
    setValidationError(null);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#search"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            LeadPulse
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#search"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Search
            </a>
            <a
              href="#query-builder"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Query Builder
            </a>
            <a
              href="#results"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Results
            </a>
            <a
              href="#export"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Export
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                isHarvesting
                  ? handleStopHarvest()
                  : leads.length > 0
                    ? scrollToSection('export')
                    : setIsApiModalOpen(true)
              }
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isHarvesting
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {isHarvesting
                ? 'Stop & Keep Loaded'
                : leads.length > 0
                  ? `View ${leads.length.toLocaleString()} Leads`
                  : 'API Settings'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-6 space-y-6">
        <SearchCard
          params={params}
          onChange={setParams}
          hasSerperKey={Boolean(serperKey.trim())}
          onOpenApiSettings={() => setIsApiModalOpen(true)}
          isHarvesting={isHarvesting}
          onStartHarvest={handleStartHarvest}
          onStopHarvest={handleStopHarvest}
          onReset={handleReset}
          validationError={validationError}
          onAddExtractedLeads={handleAddExtractedLeads}
        />

        <QueryPreview params={params} />

        <ResultsTable
          leads={leads}
          targetCount={params.targetCount}
          isHarvesting={isHarvesting}
          isVerifyingMx={isVerifyingMx}
          progress={progress}
          rateLimitCountdown={rateLimitCountdown}
          statusMessage={statusMessage}
          errorMessage={errorMessage}
          onStopHarvest={handleStopHarvest}
          onReverifyMx={handleReverifyMx}
          onClearLeads={() => {
            setLeads([]);
            setStatusMessage(null);
            setErrorMessage(null);
          }}
        />
      </main>

      <ApiSettingsModal
        isOpen={isApiModalOpen}
        currentKey={serperKey}
        onSaveKey={handleSaveSerperKey}
        onClose={() => setIsApiModalOpen(false)}
      />
    </div>
  );
}
