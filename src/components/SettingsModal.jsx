import React, { useState } from 'react';
import { X, Sparkles, KeyRound, ShieldCheck, ExternalLink } from 'lucide-react';

export default function SettingsModal({
  open,
  apiKey,
  serverVisionConfigured,
  onSaveApiKey,
  onClose,
}) {
  const [inputKey, setInputKey] = useState(apiKey || '');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveApiKey(inputKey.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md rounded-2xl p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/30">
              <Sparkles className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                AI Vision Enhancement
              </h3>
              <p className="text-xs text-slate-400">Optional Gemini Vision for no-EXIF photos</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <p>
            <strong className="text-white">How Geppy&apos;s Game Spotter works:</strong> Original smartphone photos already contain EXIF GPS + timestamp metadata, which locks onto 150+ pro stadiums and live ESPN stats automatically — no API key required!
          </p>
          <p>
            Adding an optional <strong className="text-amber-300">Gemini API Key</strong> unlocks visual AI inspection to read stadium signage, team jerseys, live scoreboards, and your exact seating section even when EXIF metadata is missing.
          </p>
        </div>

        {serverVisionConfigured ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Server-side Gemini Vision key is already active!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="flex items-center justify-between text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <KeyRound className="h-3.5 w-3.5 text-amber-400" /> Gemini API Key
                </span>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline"
                >
                  Get free key <ExternalLink className="h-3 w-3" />
                </a>
              </label>
              <input
                type="password"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono-tech text-xs text-white placeholder-slate-600 focus:border-amber-400 focus:outline-none"
              />
              <p className="text-[11px] text-slate-500">
                Stored only in your browser&apos;s local storage and sent directly to your local server.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              {apiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setInputKey('');
                    onSaveApiKey('');
                    onClose();
                  }}
                  className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                >
                  Clear Key
                </button>
              )}
              <button
                type="submit"
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
