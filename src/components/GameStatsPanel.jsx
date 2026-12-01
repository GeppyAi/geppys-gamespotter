import React, { useState } from 'react';
import { BarChart3, Award, Users } from 'lucide-react';

export default function GameStatsPanel({ game }) {
  const { away, home } = game.teams;
  const boxTeams = game.playerBoxScore || [];
  const [selectedTeamIdx, setSelectedTeamIdx] = useState(0);

  const activeBox = boxTeams[selectedTeamIdx] || boxTeams[0] || null;

  return (
    <div className="space-y-6">
      {/* Top Game Performers / Leaders */}
      {game.leaders?.length > 0 && (
        <section className="glass-card rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" />
            Standout Performers
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {game.leaders.map((leader, idx) => (
              <div
                key={`${leader.playerName}-${leader.category}-${idx}`}
                className="flex items-center gap-3.5 rounded-xl border border-slate-800 bg-slate-900/75 p-3.5"
              >
                <div
                  style={{ borderColor: `${leader.teamColor}88` }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-slate-950"
                >
                  {leader.headshot ? (
                    <img
                      src={leader.headshot}
                      alt={leader.playerName}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-lg font-bold text-slate-300">
                      {leader.teamAbbr}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-amber-400">
                      {leader.category}
                    </span>
                    <span className="text-[10px] text-slate-500">&bull; {leader.teamAbbr}</span>
                  </div>
                  <p className="truncate text-sm font-semibold text-white">
                    {leader.playerName}
                    {leader.position && (
                      <span className="ml-1.5 text-xs font-normal text-slate-400">
                        {leader.position}
                      </span>
                    )}
                  </p>
                  <p className="font-mono-tech text-xs text-emerald-300 truncate">
                    {leader.displayValue}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Team Stats Head-to-Head Comparison */}
      {game.teamStats?.length > 0 && (
        <section className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-sky-400" />
              Team Stats Comparison
            </h3>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: away.color }} />
                {away.abbreviation}
              </span>
              <span className="flex items-center gap-1.5 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: home.color }} />
                {home.abbreviation}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {game.teamStats.map((st) => {
              const aNum = st.awayNumeric;
              const hNum = st.homeNumeric;
              const total =
                aNum !== null && hNum !== null && aNum + hNum > 0 ? aNum + hNum : null;
              const awayPct = total ? Math.max(8, Math.min(92, (aNum / total) * 100)) : 50;

              return (
                <div
                  key={st.key}
                  className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tech font-bold text-white tabular-nums">
                      {st.awayValue}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 text-center px-2">
                      {st.label}
                    </span>
                    <span className="font-mono-tech font-bold text-white tabular-nums">
                      {st.homeValue}
                    </span>
                  </div>
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${awayPct}%`, backgroundColor: away.color }}
                      className="h-full transition-all duration-500"
                    />
                    <div
                      style={{ width: `${100 - awayPct}%`, backgroundColor: home.color }}
                      className="h-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Player Box Score */}
      {boxTeams.length > 0 && (
        <section className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-400" />
              Official Player Box Score
            </h3>
            <div className="flex rounded-lg border border-slate-700 bg-slate-950 p-1">
              {boxTeams.map((tb, idx) => (
                <button
                  key={tb.teamName}
                  type="button"
                  onClick={() => setSelectedTeamIdx(idx)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    selectedTeamIdx === idx
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tb.teamLogo && <img src={tb.teamLogo} alt="" className="h-4 w-4 object-contain" />}
                  {tb.teamName}
                </button>
              ))}
            </div>
          </div>

          {activeBox && (
            <div className="space-y-5">
              {activeBox.groups.map((grp) => (
                <div key={grp.title} className="space-y-2">
                  <h4 className="font-mono-tech text-xs font-bold uppercase tracking-wider text-amber-300">
                    {grp.title}
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/80 font-mono-tech text-[11px] text-slate-400">
                          <th className="px-3.5 py-2.5 font-semibold sticky left-0 bg-slate-900">
                            PLAYER
                          </th>
                          {grp.labels.map((lbl, i) => (
                            <th key={`${lbl}-${i}`} className="px-2.5 py-2.5 text-right font-semibold">
                              {lbl}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {grp.athletes.map((ath) => (
                          <tr
                            key={`${ath.id || ath.name}-${grp.title}`}
                            className="hover:bg-white/[0.03] transition"
                          >
                            <td className="px-3.5 py-2 font-medium text-white whitespace-nowrap sticky left-0 bg-slate-950/95">
                              <span>{ath.name}</span>
                              {ath.position && (
                                <span className="ml-1.5 font-mono-tech text-[10px] text-slate-400">
                                  {ath.position}
                                </span>
                              )}
                            </td>
                            {ath.stats.map((val, i) => (
                              <td
                                key={i}
                                className="px-2.5 py-2 text-right font-mono-tech text-slate-300 tabular-nums whitespace-nowrap"
                              >
                                {val}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
