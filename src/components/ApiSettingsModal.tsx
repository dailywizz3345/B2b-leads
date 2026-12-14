import React, { useEffect, useState } from 'react';
import { X, KeyRound, Eye, EyeOff, ExternalLink, Check, Trash2 } from 'lucide-react';

interface ApiSettingsModalProps {
  isOpen: boolean;
  currentKey: string;
  onSaveKey: (key: string) => void;
  onClose: () => void;
}

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  currentKey,
  onSaveKey,
  onClose,
}) => {
  const [draftKey, setDraftKey] = useState(currentKey);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraftKey(currentKey);
    }
  }, [isOpen, currentKey]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(draftKey.trim());
    onClose();
  };

  const handleClear = () => {
    setDraftKey('');
    onSaveKey('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-settings-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-blue-600" />
            <h2 id="api-settings-title" className="text-base font-bold text-slate-900">
              API Settings — Serper.dev
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API Settings"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Automated harvesting uses the{' '}
            <a
              href="https://serper.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline font-medium inline-flex items-center gap-0.5"
            >
              Serper.dev Google Search API
              <ExternalLink className="w-3 h-3" />
            </a>{' '}
            (<code className="font-mono text-slate-800">num: 10</code> results per page). Your key is stored locally in your browser&apos;s{' '}
            <code className="font-mono text-slate-800">localStorage</code> and sent only when running a harvest.
          </p>

          <div>
            <label
              htmlFor="serper-api-key-input"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Serper.dev API Key
            </label>
            <div className="relative">
              <input
                id="serper-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="Paste your Serper.dev X-API-KEY..."
                autoComplete="off"
                className="w-full h-10 pl-3 pr-10 font-mono text-xs text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
            No Serper.dev key yet? Use the built-in{' '}
            <strong className="text-slate-800">Manual X-Ray &amp; Paste Extractor</strong>{' '}
            tab at any time with zero API quota required.
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            {currentKey ? (
              <button
                type="button"
                onClick={handleClear}
                className="h-9 px-3 text-xs font-medium text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Key
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save API Key
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
