import React, { useState } from 'react';
import { ExternalLink, ClipboardPaste, Copy, Check, Trash2, Sparkles } from 'lucide-react';
import {
  buildPlatformQueries,
  extractLeadsFromPastedText,
  getCountryContext,
  type LeadRecord,
  type SearchParams,
} from '../shared/leadConfig';

interface ManualXrayExtractorProps {
  params: SearchParams;
  onAddExtractedLeads: (newLeads: LeadRecord[]) => { addedCount: number; duplicateCount: number };
}

export const ManualXrayExtractor: React.FC<ManualXrayExtractorProps> = ({
  params,
  onAddExtractedLeads,
}) => {
  const [pastedText, setPastedText] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [extractionReport, setExtractionReport] = useState<string | null>(null);

  const queries = buildPlatformQueries(params);
  const ctx = getCountryContext(params.region, params.country, params.place);

  const openGoogleXray = (query: string) => {
    const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyQuery = async (platform: string, query: string) => {
    try {
      await navigator.clipboard.writeText(query);
      setCopiedKey(platform);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  const runExtraction = (textToParse: string) => {
    if (!textToParse.trim()) {
      setExtractionReport(null);
      return;
    }

    const result = extractLeadsFromPastedText(textToParse, {
      personalOnly: params.personalOnly,
      defaultPlatform: params.platforms[0] ?? 'linkedin',
      place: params.place.trim() || ctx.countryLabel,
      country: ctx.countryLabel,
      region: ctx.regionLabel,
    });

    if (result.leads.length === 0) {
      setExtractionReport(
        result.totalMatched === 0
          ? 'No email addresses detected in the pasted text yet.'
          : `Found ${result.totalMatched} email(s), all filtered out by the strict Gmail/Hotmail/Yahoo/Outlook or personal-only rules.`
      );
      return;
    }

    const { addedCount, duplicateCount } = onAddExtractedLeads(result.leads);
    const parts = [
      `Added ${addedCount.toLocaleString()} new lead${addedCount === 1 ? '' : 's'} to table`,
    ];
    if (duplicateCount > 0) {
      parts.push(`${duplicateCount.toLocaleString()} duplicate${duplicateCount === 1 ? '' : 's'} skipped`);
    }
    if (result.filteredNonWhitelist > 0) {
      parts.push(`${result.filteredNonWhitelist.toLocaleString()} non-whitelist filtered`);
    }
    setExtractionReport(parts.join(' · '));
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const incoming = e.clipboardData.getData('text');
    if (incoming) {
      // Let textarea update cleanly, then immediately run extraction on the full text
      const nextValue = pastedText ? `${pastedText}\n${incoming}` : incoming;
      e.preventDefault();
      setPastedText(nextValue);
      runExtraction(nextValue);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              Step 1 — Open Generated Google X-Ray Search (Zero API Quota)
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Launch any platform query below in a new tab, press <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[11px] font-mono">Ctrl+A</kbd> then <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[11px] font-mono">Ctrl+C</kbd>, and paste the page below.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg">
          {queries.map((q) => (
            <div
              key={q.platform}
              className="p-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-slate-800">
                  {q.platformLabel}
                </span>
                <p className="font-mono text-xs text-slate-600 truncate mt-0.5" title={q.query}>
                  {q.query}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopyQuery(q.platform, q.query)}
                  className="h-8 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  {copiedKey === q.platform ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      Copy
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openGoogleXray(q.query)}
                  className="h-8 px-3 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open {q.platformLabel} X-Ray
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Paste Box */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="manual-xray-paste"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-900"
          >
            <ClipboardPaste className="w-3.5 h-3.5 text-blue-600" />
            Step 2 — Paste Copied Search Results (Auto-Extracts Instantly)
          </label>
          {pastedText && (
            <button
              type="button"
              onClick={() => {
                setPastedText('');
                setExtractionReport(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Clear Paste Box
            </button>
          )}
        </div>

        <textarea
          id="manual-xray-paste"
          rows={5}
          value={pastedText}
          onPaste={handlePaste}
          onChange={(e) => setPastedText(e.target.value)}
          placeholder="Paste copied Google Search results (Ctrl+V) or any text containing public Gmail, Hotmail, Yahoo, or Outlook addresses..."
          className="w-full p-3 font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            {extractionReport ? (
              <span className="font-medium text-emerald-700">{extractionReport}</span>
            ) : (
              <span>
                Pasting automatically extracts, deduplicates, checks the strict provider whitelist, and runs DNS MX verification.
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!pastedText.trim()}
            onClick={() => runExtraction(pastedText)}
            className="h-9 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Extract &amp; Add Leads
          </button>
        </div>
      </div>
    </div>
  );
};
