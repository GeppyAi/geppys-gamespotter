import React from 'react';
import { Flame, Newspaper, ExternalLink } from 'lucide-react';

export default function TimelinePanel({ game }) {
  const plays = game.scoringPlays || [];
  const recap = game.recap;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Scoring Plays / Key Moments */}
      <section className="lg:col-span-8 glass-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-400" />
            Scoring Plays &amp; Key Game Moments
          </h3>
          <span className="font-mono-tech text-[11px] text-slate-400">
            {plays.length} highlights
          </span>
        </div>

        {plays.length > 0 ? (
          <div className="relative space-y-3 before:absolute before:left-[19px] before:top-3 before:bottom-3 before:w-px before:bg-slate-800">
            {plays.map((p, idx) => (
              <div
                key={idx}
                className="relative flex items-start gap-3.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-3.5"
              >
                <div className="relative z-10 flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-700 bg-slate-900 font-mono-tech text-[10px] font-bold text-amber-300">
                  <span>{p.period || `#${idx + 1}`}</span>
                  {p.clock && <span className="text-[9px] text-slate-400">{p.clock}</span>}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {p.teamAbbr && (
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-white">
                          {p.teamAbbr}
                        </span>
                      )}
                      {p.type && (
                        <span className="text-[11px] font-semibold text-amber-300">{p.type}</span>
                      )}
                    </div>
                    {p.awayScore !== undefined && p.homeScore !== undefined && (
                      <span className="rounded-md bg-slate-900 border border-slate-700 px-2 py-0.5 font-mono-tech text-[11px] font-bold text-slate-200">
                        {game.teams.away.abbreviation} {p.awayScore} &ndash; {game.teams.home.abbreviation}{' '}
                        {p.homeScore}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-xs text-slate-400">
            Play-by-play scoring timeline is not available from ESPN for this specific game. Check the Broadcast tab for full video replays!
          </p>
        )}
      </section>

      {/* Official Recap Card */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-sky-400" />
            Game Recap
          </h3>
          {recap?.headline ? (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-white leading-snug">{recap.headline}</h4>
              {recap.description && (
                <p className="text-xs text-slate-300 leading-relaxed">{recap.description}</p>
              )}
              {recap.url && (
                <a
                  href={recap.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/20 transition"
                >
                  Read Full ESPN Recap <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              {game.teams.away.name} ({game.teams.away.score}) at {game.teams.home.name} (
              {game.teams.home.score}) at {game.venue.name}.
            </p>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2">
          <h4 className="font-display text-base font-bold uppercase tracking-wide text-amber-300">
            Crowd-Spotting Pro Tip
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Big scoring plays trigger 15&ndash;30 seconds of wide crowd celebration cutaways! Use the scoring moments on the left to jump right to home runs, touchdowns, clutch threes, or goals in the Broadcast tab.
          </p>
        </div>
      </aside>
    </div>
  );
}
