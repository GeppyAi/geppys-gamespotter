import React from 'react';
import { X, Bookmark, ExternalLink, Trash2, Clock } from 'lucide-react';

export default function SpottedMomentsDrawer({ open, moments, onDelete, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#0A101E] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
              My Spotted Moments ({moments.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {moments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-2">
              <Bookmark className="h-8 w-8 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">No spotted moments yet</p>
              <p className="text-xs text-slate-500 max-w-xs">
                When you find yourself in a game broadcast, hit &ldquo;I Spotted Myself!&rdquo; to save the exact video timestamp link here.
              </p>
            </div>
          ) : (
            moments.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-amber-300">
                      {m.leagueLabel}
                    </span>
                    <h4 className="mt-1 text-sm font-semibold text-white">{m.gameName}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(m.id)}
                    className="rounded p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                    title="Delete bookmark"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="text-xs text-emerald-300 font-medium">&ldquo;{m.note}&rdquo;</p>
                <p className="text-[11px] text-slate-400 line-clamp-1">{m.videoTitle}</p>

                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center gap-1 font-mono-tech text-xs text-amber-300">
                    <Clock className="h-3 w-3" /> {m.timestampLabel}
                  </span>
                  <a
                    href={m.youtubeLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
                  >
                    Watch Clip <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
