import React, { useState } from 'react';
import {
  MapPin,
  Briefcase,
  User,
  Globe,
  Play,
  Square,
  RotateCcw,
  ShieldCheck,
  KeyRound,
  SearchCode,
} from 'lucide-react';
import {
  PLATFORMS,
  REGIONS,
  type LeadRecord,
  type PlatformId,
  type RegionId,
  type SearchParams,
  type TargetCount,
} from '../shared/leadConfig';
import { ManualXrayExtractor } from './ManualXrayExtractor';

export type SearchModeTab = 'serper' | 'manual';

interface SearchCardProps {
  params: SearchParams;
  onChange: (next: SearchParams) => void;
  hasSerperKey: boolean;
  onOpenApiSettings: () => void;
  isHarvesting: boolean;
  onStartHarvest: () => void;
  onStopHarvest: () => void;
  onReset: () => void;
  validationError: string | null;
  onAddExtractedLeads: (newLeads: LeadRecord[]) => { addedCount: number; duplicateCount: number };
}

const QUICK_EXAMPLES: {
  label: string;
  patch: Partial<SearchParams>;
}[] = [
  {
    label: 'Sarah Jenkins · Marketing Director · London',
    patch: {
      name: 'Sarah Jenkins',
      position: 'Marketing Director',
      place: 'London',
      region: 'europe',
      country: 'United Kingdom',
      platforms: ['linkedin'],
    },
  },
  {
    label: 'Real Estate Agent · Miami',
    patch: {
      name: '',
      position: 'Real Estate Agent',
      place: 'Miami',
      region: 'north-america',
      country: 'United States',
      platforms: ['instagram', 'facebook'],
    },
  },
  {
    label: 'Founder · Lagos',
    patch: {
      name: '',
      position: 'Founder',
      place: 'Lagos',
      region: 'africa',
      country: 'Nigeria',
      platforms: ['x', 'linkedin'],
    },
  },
  {
    label: 'Chidi Okafor · Aba',
    patch: {
      name: 'Chidi Okafor',
      position: '',
      place: 'Aba',
      region: 'africa',
      country: 'Nigeria',
      platforms: ['linkedin', 'facebook', 'instagram', 'x'],
    },
  },
];

export const SearchCard: React.FC<SearchCardProps> = ({
  params,
  onChange,
  hasSerperKey,
  onOpenApiSettings,
  isHarvesting,
  onStartHarvest,
  onStopHarvest,
  onReset,
  validationError,
  onAddExtractedLeads,
}) => {
  const [activeTab, setActiveTab] = useState<SearchModeTab>('serper');
  const activeRegion = REGIONS.find((r) => r.id === params.region) ?? REGIONS[0];

  const handleRegionChange = (regionId: RegionId) => {
    onChange({
      ...params,
      region: regionId,
      country: 'all',
    });
  };

  const togglePlatform = (platformId: PlatformId) => {
    const exists = params.platforms.includes(platformId);
    if (exists && params.platforms.length === 1) {
      return;
    }
    const nextPlatforms = exists
      ? params.platforms.filter((p) => p !== platformId)
      : [...params.platforms, platformId];
    onChange({ ...params, platforms: nextPlatforms });
  };

  const selectAllPlatforms = () => {
    onChange({
      ...params,
      platforms: PLATFORMS.map((p) => p.id),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isHarvesting && activeTab === 'serper') {
      onStartHarvest();
    }
  };

  return (
    <section
      id="search"
      className="bg-white border border-slate-200 rounded-xl p-6"
      aria-label="Lead Search Configuration"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Social Lead &amp; Email Harvester
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Combine Name, Position, and Place in any order across LinkedIn, Facebook, Instagram, and X.com with strict Gmail, Hotmail, Yahoo, and Outlook domain filtering and live DNS MX verification.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenApiSettings}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <KeyRound
              className={`w-3.5 h-3.5 ${
                hasSerperKey ? 'text-emerald-600' : 'text-amber-600'
              }`}
            />
            {hasSerperKey ? 'API Settings (Key Saved)' : 'API Settings'}
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={isHarvesting}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        {/* Dedicated Name, Position, and Place Fields */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="search-name"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
            >
              <User className="w-3.5 h-3.5 text-slate-400" />
              Name (Person or Brand)
              <span className="font-normal text-slate-400">— optional</span>
            </label>
            <input
              id="search-name"
              type="text"
              value={params.name}
              disabled={isHarvesting}
              onChange={(e) => onChange({ ...params, name: e.target.value })}
              placeholder="e.g., Chidi Okafor, Sarah Jenkins, Apex Logistics"
              className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-slate-50 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="search-position"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
            >
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              Position / Title / Niche
              <span className="font-normal text-slate-400">— optional</span>
            </label>
            <input
              id="search-position"
              type="text"
              value={params.position}
              disabled={isHarvesting}
              onChange={(e) => onChange({ ...params, position: e.target.value })}
              placeholder="e.g., Marketing Director, Real Estate Agent, Founder"
              className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-slate-50 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="search-place"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              Place / Location
              <span className="font-normal text-slate-400">— optional</span>
            </label>
            <input
              id="search-place"
              type="text"
              value={params.place}
              disabled={isHarvesting}
              onChange={(e) => onChange({ ...params, place: e.target.value })}
              placeholder="e.g., Lagos, Aba, London, Houston, Dubai"
              className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-slate-50 transition-colors"
            />
          </div>
        </div>

        {/* Region, Country, and Platform Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-3">
            <label
              htmlFor="search-region"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              Global Region
            </label>
            <select
              id="search-region"
              value={params.region}
              disabled={isHarvesting}
              onChange={(e) => handleRegionChange(e.target.value as RegionId)}
              className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-slate-50"
            >
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="search-country"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Country &amp; Regional Domains
            </label>
            <select
              id="search-country"
              value={params.country}
              disabled={isHarvesting || activeRegion.countries.length === 0}
              onChange={(e) => onChange({ ...params, country: e.target.value })}
              className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value="all">
                {activeRegion.countries.length === 0
                  ? 'Select a region to pick country'
                  : `All ${activeRegion.label} Countries`}
              </option>
              {activeRegion.countries.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-6">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Target Platforms
              </span>
              <button
                type="button"
                onClick={selectAllPlatforms}
                disabled={isHarvesting}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50 cursor-pointer"
              >
                Select all 4
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PLATFORMS.map((platform) => {
                const selected = params.platforms.includes(platform.id);
                return (
                  <button
                    key={platform.id}
                    type="button"
                    disabled={isHarvesting}
                    onClick={() => togglePlatform(platform.id)}
                    aria-pressed={selected}
                    className={`h-10 px-3 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 ${
                      selected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    } disabled:opacity-60`}
                  >
                    {platform.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Harvest Mode Tabs: Serper.dev API vs Manual X-Ray & Paste Extractor */}
        <div className="pt-4 border-t border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex p-1 bg-slate-100 border border-slate-200 rounded-lg self-start">
              <button
                type="button"
                disabled={isHarvesting}
                onClick={() => setActiveTab('serper')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'serper'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Serper.dev Automated Harvest
              </button>
              <button
                type="button"
                disabled={isHarvesting}
                onClick={() => setActiveTab('manual')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'manual'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <SearchCode className="w-3.5 h-3.5 text-blue-600" />
                Manual X-Ray &amp; Paste Extractor (Zero Quota)
              </button>
            </div>

            {/* Human-Style Email Quality Toggle (applies to both modes) */}
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={params.personalOnly}
                disabled={isHarvesting}
                onChange={(e) =>
                  onChange({ ...params, personalOnly: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Personal / Human-Style Addresses Only
              </span>
            </label>
          </div>

          {activeTab === 'serper' ? (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                    Harvest Target
                  </span>
                  <div className="inline-flex p-0.5 bg-white border border-slate-200 rounded-lg">
                    {([1000, 2000] as TargetCount[]).map((count) => {
                      const active = params.targetCount === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          disabled={isHarvesting}
                          onClick={() => onChange({ ...params, targetCount: count })}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors tabular-nums whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {count.toLocaleString()} Emails
                        </button>
                      );
                    })}
                  </div>
                </div>

                <span className="text-xs text-slate-600">
                  Sequential 1,500ms throttling · 10 results/page · Auto-retry on 429
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {!hasSerperKey && !isHarvesting && (
                  <button
                    type="button"
                    onClick={onOpenApiSettings}
                    className="h-10 px-4 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Set Serper.dev Key
                  </button>
                )}

                {isHarvesting ? (
                  <button
                    type="button"
                    onClick={onStopHarvest}
                    className="h-10 px-5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Stop &amp; Keep Loaded
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="h-10 px-5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Start Harvest
                  </button>
                )}
              </div>
            </div>
          ) : (
            <ManualXrayExtractor
              params={params}
              onAddExtractedLeads={onAddExtractedLeads}
            />
          )}
        </div>

        {/* Validation feedback */}
        {validationError && (
          <p className="text-xs font-medium text-rose-600" role="alert">
            {validationError}
          </p>
        )}

        {/* Quick Examples Row */}
        <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-600">Try combination:</span>
          {QUICK_EXAMPLES.map((ex, i) => (
            <React.Fragment key={ex.label}>
              {i > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                disabled={isHarvesting}
                onClick={() =>
                  onChange({
                    ...params,
                    ...ex.patch,
                  })
                }
                className="text-blue-600 hover:text-blue-700 hover:underline disabled:opacity-50 cursor-pointer"
              >
                {ex.label}
              </button>
            </React.Fragment>
          ))}
        </div>
      </form>
    </section>
  );
};
