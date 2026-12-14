import React, { useMemo, useState } from 'react';
import {
  Zap,
  Copy,
  Check,
  Download,
  ExternalLink,
  Search,
  RefreshCw,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Square,
  AlertTriangle,
} from 'lucide-react';
import type {
  EmailProvider,
  LeadRecord,
  MxStatus,
  PlatformId,
  TargetCount,
} from '../shared/leadConfig';

interface HarvestProgress {
  completedBatches: number;
  totalBatches: number;
  activeLabel: string;
}

interface ResultsTableProps {
  leads: LeadRecord[];
  targetCount: TargetCount;
  isHarvesting: boolean;
  isVerifyingMx: boolean;
  progress: HarvestProgress;
  rateLimitCountdown: number | null;
  statusMessage: string | null;
  errorMessage: string | null;
  onStopHarvest: () => void;
  onReverifyMx: () => void;
  onClearLeads: () => void;
}

const PROVIDER_COLORS: Record<EmailProvider, string> = {
  Gmail: 'text-rose-700',
  Hotmail: 'text-sky-700',
  Yahoo: 'text-violet-700',
  Outlook: 'text-blue-700',
};

function sanitizeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({
  leads,
  targetCount,
  isHarvesting,
  isVerifyingMx,
  progress,
  rateLimitCountdown,
  statusMessage,
  errorMessage,
  onStopHarvest,
  onReverifyMx,
  onClearLeads,
}) => {
  const [filterText, setFilterText] = useState('');
  const [providerFilter, setProviderFilter] = useState<'All' | EmailProvider>('All');
  const [platformFilter, setPlatformFilter] = useState<'All' | PlatformId>('All');
  const [mxFilter, setMxFilter] = useState<'All' | MxStatus>('All');
  const [copiedMode, setCopiedMode] = useState<string | null>(null);
  const [copiedRowEmail, setCopiedRowEmail] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 50;

  const stats = useMemo(() => {
    let validMx = 0;
    let gmail = 0;
    let hotmail = 0;
    let yahoo = 0;
    let outlook = 0;
    for (const l of leads) {
      if (l.mxStatus === 'Valid MX') validMx++;
      if (l.provider === 'Gmail') gmail++;
      else if (l.provider === 'Hotmail') hotmail++;
      else if (l.provider === 'Yahoo') yahoo++;
      else if (l.provider === 'Outlook') outlook++;
    }
    return { validMx, gmail, hotmail, yahoo, outlook };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return leads.filter((lead) => {
      if (providerFilter !== 'All' && lead.provider !== providerFilter) return false;
      if (platformFilter !== 'All' && lead.platform !== platformFilter) return false;
      if (mxFilter !== 'All' && lead.mxStatus !== mxFilter) return false;
      if (q) {
        const hay = `${lead.name} ${lead.email} ${lead.snippet} ${lead.place} ${lead.country} ${lead.platformLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, filterText, providerFilter, platformFilter, mxFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedLeads = filteredLeads.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const copyEmails = async (mode: 'lines' | 'csv' | 'mx') => {
    const source =
      mode === 'mx'
        ? filteredLeads.filter((l) => l.mxStatus === 'Valid MX')
        : filteredLeads;
    if (source.length === 0) return;

    const text =
      mode === 'csv'
        ? source.map((l) => l.email).join(', ')
        : source.map((l) => l.email).join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const copySingleEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedRowEmail(email);
      setTimeout(() => setCopiedRowEmail(null), 1500);
    } catch {
      // ignore
    }
  };

  const exportCsv = () => {
    if (filteredLeads.length === 0) return;
    const headers = [
      'Name',
      'Email',
      'Provider',
      'Platform',
      'Place',
      'Country',
      'Region',
      'MX Status',
    ];
    const rows = filteredLeads.map((l) =>
      [
        sanitizeCsvCell(l.name),
        sanitizeCsvCell(l.email),
        sanitizeCsvCell(l.provider),
        sanitizeCsvCell(l.platformLabel),
        sanitizeCsvCell(l.place),
        sanitizeCsvCell(l.country),
        sanitizeCsvCell(l.region),
        sanitizeCsvCell(l.mxStatus),
      ].join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leadpulse-export-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const progressPct =
    targetCount > 0 ? Math.min(100, Math.round((leads.length / targetCount) * 100)) : 0;
  const batchPct =
    progress.totalBatches > 0
      ? Math.min(100, Math.round((progress.completedBatches / progress.totalBatches) * 100))
      : 0;

  return (
    <section
      id="results"
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      aria-label="Harvested Leads and Export"
    >
      {/* Summary Metrics & Live Progress */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Harvested Leads
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
            <span>
              <strong className="font-semibold text-slate-900">
                {leads.length.toLocaleString()}
              </strong>{' '}
              / {targetCount.toLocaleString()} target
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              <strong className="font-semibold text-emerald-700">
                {stats.validMx.toLocaleString()}
              </strong>{' '}
              Valid MX
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Gmail {stats.gmail.toLocaleString()}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Yahoo {stats.yahoo.toLocaleString()}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Hotmail {stats.hotmail.toLocaleString()}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Outlook {stats.outlook.toLocaleString()}</span>
          </div>
        </div>

        {/* One-Click Copy & Export Action Strip */}
        <div id="export" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={filteredLeads.length === 0}
            onClick={() => copyEmails('lines')}
            className="h-9 px-4 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedMode === 'lines' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied {filteredLeads.length.toLocaleString()} Emails
              </>
            ) : (
              <>
                <Zap className="w-3.5 h-3.5" />
                Copy All ({filteredLeads.length.toLocaleString()})
              </>
            )}
          </button>

          <button
            type="button"
            disabled={filteredLeads.length === 0}
            onClick={() => copyEmails('csv')}
            className="h-9 px-3 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 disabled:opacity-45 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedMode === 'csv' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied Comma-Separated
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                Copy Comma-Separated
              </>
            )}
          </button>

          <button
            type="button"
            disabled={stats.validMx === 0}
            onClick={() => copyEmails('mx')}
            className="h-9 px-3 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 disabled:opacity-45 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedMode === 'mx' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied Verified MX
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Copy Verified MX Only
              </>
            )}
          </button>

          <button
            type="button"
            disabled={filteredLeads.length === 0}
            onClick={exportCsv}
            className="h-9 px-3 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 disabled:opacity-45 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export CSV
          </button>

          <button
            type="button"
            disabled={leads.length === 0 || isVerifyingMx || isHarvesting}
            onClick={onReverifyMx}
            className="h-9 px-3 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 disabled:opacity-45 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isVerifyingMx ? 'animate-spin' : ''}`} />
            {isVerifyingMx ? 'Checking MX...' : 'Verify MX'}
          </button>

          {leads.length > 0 && !isHarvesting && (
            <button
              type="button"
              onClick={onClearLeads}
              className="h-9 px-3 text-xs font-medium text-slate-600 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Active Harvesting Progress Bar */}
      {isHarvesting && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs font-medium text-slate-800 tabular-nums">
              {rateLimitCountdown !== null ? (
                <span className="text-amber-700 font-semibold">
                  Rate limit pause: resuming in {rateLimitCountdown}s...
                </span>
              ) : (
                <>
                  Query {progress.completedBatches} of {progress.totalBatches}{' '}
                  <span className="text-slate-400">·</span>{' '}
                  <span className="text-slate-600">{progress.activeLabel}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-600 tabular-nums">
                {leads.length.toLocaleString()} / {targetCount.toLocaleString()} leads ({progressPct}%)
              </span>
              <button
                type="button"
                onClick={onStopHarvest}
                className="px-3 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                Stop &amp; Keep Loaded
              </button>
            </div>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                rateLimitCountdown !== null ? 'bg-amber-500' : 'bg-blue-600'
              }`}
              style={{ width: `${Math.max(4, Math.max(progressPct, batchPct))}%` }}
            />
          </div>
        </div>
      )}

      {/* Status / Error Feedback */}
      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2.5 text-xs text-rose-800"
        >
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!errorMessage && statusMessage && !isHarvesting && (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700">
          {statusMessage}
        </div>
      )}

      {/* Client-Side Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => {
              setFilterText(e.target.value);
              setPage(1);
            }}
            placeholder="Filter loaded leads by name, email, place, or snippet..."
            className="w-full h-9 pl-9 pr-3 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Provider Filter */}
          <div className="inline-flex p-0.5 bg-slate-100 border border-slate-200 rounded-lg">
            {(['All', 'Gmail', 'Hotmail', 'Yahoo', 'Outlook'] as const).map((prov) => (
              <button
                key={prov}
                type="button"
                onClick={() => {
                  setProviderFilter(prov);
                  setPage(1);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  providerFilter === prov
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {prov}
              </button>
            ))}
          </div>

          {/* Platform Filter */}
          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => {
              setPlatformFilter(e.target.value as 'All' | PlatformId);
              setPage(1);
            }}
            className="h-8 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
          >
            <option value="All">All Platforms</option>
            <option value="linkedin">LinkedIn</option>
            <option value="facebook">Facebook</option>
            <option value="instagram">Instagram</option>
            <option value="x">X.com</option>
          </select>

          {/* MX Status Filter */}
          <select
            aria-label="Filter by MX status"
            value={mxFilter}
            onChange={(e) => {
              setMxFilter(e.target.value as 'All' | MxStatus);
              setPage(1);
            }}
            className="h-8 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
          >
            <option value="All">All MX Status</option>
            <option value="Valid MX">Valid MX Only</option>
            <option value="No MX">No MX</option>
          </select>
        </div>
      </div>

      {/* Data Table / States */}
      {isHarvesting && leads.length === 0 ? (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="px-4 py-3.5 flex items-center gap-4 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-1/4" />
                <div className="h-4 bg-slate-200 rounded w-1/5" />
                <div className="h-4 bg-slate-100 rounded w-16" />
                <div className="h-4 bg-slate-100 rounded w-20" />
                <div className="h-4 bg-slate-100 rounded w-24" />
                <div className="h-4 bg-slate-100 rounded w-16 ml-auto" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="py-14 px-6 text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
          <p className="text-sm font-semibold text-slate-800">
            {leads.length === 0
              ? 'No leads harvested yet'
              : 'No loaded leads match your active table filters'}
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
            {leads.length === 0
              ? 'Fill in any combination of Name, Position, or Place above, choose your platforms and region, and click Start Batch Harvest.'
              : 'Clear your table search text or reset the provider/platform/MX dropdowns to view all harvested leads.'}
          </p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Name / Snippet Context</th>
                <th className="py-2.5 px-4">Email</th>
                <th className="py-2.5 px-4">Provider</th>
                <th className="py-2.5 px-4">Platform</th>
                <th className="py-2.5 px-4">Place / Country</th>
                <th className="py-2.5 px-4 text-right">MX Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedLeads.map((lead) => (
                <tr
                  key={lead.id}
                  className="hover:bg-slate-50/80 transition-colors align-top"
                >
                  <td className="py-3 px-4 max-w-md">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <span className="truncate max-w-[260px]">{lead.name}</span>
                      <a
                        href={lead.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open source for ${lead.name}`}
                        className="text-slate-400 hover:text-blue-600 shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <p className="mt-0.5 text-slate-500 line-clamp-2 leading-relaxed">
                      {lead.snippet}
                    </p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => copySingleEmail(lead.email)}
                      title="Click to copy email"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-900 hover:text-blue-600 cursor-pointer"
                    >
                      <span>{lead.email}</span>
                      {copiedRowEmail === lead.email ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-400 shrink-0" />
                      )}
                    </button>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`font-semibold ${PROVIDER_COLORS[lead.provider]}`}>
                      {lead.provider}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-700 font-medium">
                    {lead.platformLabel}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                    <span>{lead.place}</span>
                    {lead.country && lead.country !== lead.place && (
                      <span className="text-slate-400"> · {lead.country}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-right">
                    {lead.mxStatus === 'Valid MX' && (
                      <span
                        title={lead.mxHost ? `MX: ${lead.mxHost}` : 'DNS MX verified'}
                        className="inline-flex items-center justify-end gap-1 font-medium text-emerald-700"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Valid MX
                      </span>
                    )}
                    {lead.mxStatus === 'No MX' && (
                      <span className="inline-flex items-center justify-end gap-1 font-medium text-rose-700">
                        <XCircle className="w-3.5 h-3.5" />
                        No MX
                      </span>
                    )}
                    {lead.mxStatus === 'Checking' && (
                      <span className="inline-flex items-center justify-end gap-1 font-medium text-amber-700">
                        <Clock className="w-3.5 h-3.5" />
                        Checking
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      {filteredLeads.length > PAGE_SIZE && (
        <div className="flex items-center justify-between pt-2 text-xs text-slate-600 tabular-nums">
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredLeads.length)} of{' '}
            {filteredLeads.length.toLocaleString()} matching leads
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-45 cursor-pointer"
            >
              Previous
            </button>
            <span>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-45 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
