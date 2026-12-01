import React from 'react';
import { Bookmark, Sparkles, SlidersHorizontal, RotateCcw } from 'lucide-react';

export default function Header({
  visionEnabled,
  spottedCount,
  hasResult,
  onReset,
  onOpenSpotted,
  onOpenSettings,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={onReset}
          className="group flex items-center gap-3 text-left focus:outline-none cursor-pointer"
        >
          <img
            src="/geppys-game-spotter-icon.png"
            alt="Geppy's Game Spotter"
            className="h-12 w-12 shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(249,115,22,0.35)] transition-transform duration-300 group-hover:scale-105"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold tracking-wide text-white uppercase leading-none">
                Geppy&apos;s <span className="text-amber-400">Game Spotter</span>
              </h1>
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-emerald-300 sm:inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE ESPN + TV
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Upload a stadium photo &rarr; Find who played, who won, stats &amp; broadcasts
            </p>
          </div>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {hasResult && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Photo</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSpotted}
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-400/50 hover:text-white cursor-pointer"
          >
            <Bookmark className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Spotted Log</span>
            {spottedCount > 0 && (
              <span className="ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 font-mono-tech text-[10px] font-bold text-slate-950">
                {spottedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition cursor-pointer ${
              visionEnabled
                ? 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                : 'border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-slate-500 hover:text-white'
            }`}
            title="Configure optional Gemini AI Vision"
          >
            {visionEnabled ? (
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span className="hidden md:inline">
              {visionEnabled ? 'AI Vision On' : 'AI Vision Setup'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
