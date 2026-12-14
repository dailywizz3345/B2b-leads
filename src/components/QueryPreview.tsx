import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import {
  buildPlatformQueries,
  getDomainsForLocation,
  type SearchParams,
} from '../shared/leadConfig';

interface QueryPreviewProps {
  params: SearchParams;
}

export const QueryPreview: React.FC<QueryPreviewProps> = ({ params }) => {
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);
  const queries = buildPlatformQueries(params);
  const activeDomains = getDomainsForLocation(
    params.region,
    params.country,
    params.place
  );

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPlatform(key);
      setTimeout(() => setCopiedPlatform(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      id="query-builder"
      className="bg-white border border-slate-200 rounded-xl p-6"
      aria-label="Targeted Query Builder Preview"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">
            Targeted Query Builder (Free-Tier Clean Syntax)
          </h2>
        </div>
        <div className="text-xs text-slate-500">
          Rotates individually across:{' '}
          <span className="font-mono text-slate-700">
            {activeDomains.slice(0, 6).join(', ')}
            {activeDomains.length > 6 ? ` +${activeDomains.length - 6} more` : ''}
          </span>
        </div>
      </div>

      <div className="mt-4 divide-y divide-slate-100">
        {queries.map((q) => {
          const isCopied = copiedPlatform === q.platform;
          return (
            <div
              key={q.platform}
              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-700 mb-1">
                  {q.platformLabel}
                  <span className="font-normal text-slate-400">
                    {' '}
                    · rotates gmail.com, yahoo.*, hotmail.*, outlook.* individually
                  </span>
                </div>
                <p className="font-mono text-xs text-slate-600 break-all leading-relaxed">
                  {q.query}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(q.platform, q.query)}
                className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    Copy Query
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
