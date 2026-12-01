import React from 'react';
import { Trophy, MapPin, Users, CloudSun, Tv, Calendar, Radio } from 'lucide-react';

export default function ScoreboardHero({ game }) {
  if (!game) return null;
  const { away, home } = game.teams;
  const isLive = game.status === 'live';

  const formattedDate = game.dateISO
    ? new Date(game.dateISO).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const maxPeriods = Math.max(away.linescores?.length || 0, home.linescores?.length || 0);
  const periodLabel = (idx) => {
    if (game.leagueKey === 'mlb') return `${idx + 1}`;
    if (game.leagueKey === 'nhl') return idx < 3 ? `P${idx + 1}` : `OT${idx - 2 || ''}`;
    if (game.sport === 'soccer') return idx === 0 ? '1H' : idx === 1 ? '2H' : `ET${idx - 1}`;
    return idx < 4 ? `Q${idx + 1}` : `OT${idx - 3 > 1 ? idx - 3 : ''}`;
  };

  const heroGradient = {
    background: `linear-gradient(125deg, ${away.color}38 0%, rgba(15, 23, 42, 0.94) 48%, ${home.color}38 100%)`,
  };

  return (
    <section
      style={heroGradient}
      className="relative overflow-hidden rounded-2xl border border-slate-700/70 shadow-2xl"
    >
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-950/50 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-white/10 px-2.5 py-0.5 font-mono-tech text-xs font-bold text-white">
            {game.leagueLabel}
          </span>
          {game.gameNote && (
            <span className="rounded-md border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
              {game.gameNote}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {formattedDate}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-500/50 px-3 py-1 font-mono-tech text-xs font-bold text-rose-300">
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
              LIVE &bull; {game.statusDetail}
            </span>
          ) : (
            <span className="rounded-full border border-slate-600/80 bg-slate-900/80 px-3 py-1 font-mono-tech text-xs font-semibold text-slate-200">
              {game.statusDetail || 'FINAL'}
            </span>
          )}
        </div>
      </div>

      {/* Main Matchup & Score */}
      <div className="px-4 py-6 sm:px-8 sm:py-8">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
          {/* Away Team */}
          <div className="flex items-center justify-between gap-4 md:justify-end">
            <div className="flex items-center gap-4 md:flex-row-reverse md:text-right">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-950/60 p-2 border border-white/10 sm:h-20 sm:w-20">
                {away.logo ? (
                  <img src={away.logo} alt={away.name} className="h-full w-full object-contain drop-shadow-lg" />
                ) : (
                  <span className="font-display text-2xl font-bold text-white">{away.abbreviation}</span>
                )}
                {away.winner && (
                  <span
                    title="Game Winner"
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-md"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 md:justify-end">
                  <span className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400">
                    Away
                  </span>
                  {away.winner && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-300 border border-amber-400/30">
                      Winner
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl leading-tight">
                  {away.name}
                </h2>
                {away.record && (
                  <p className="font-mono-tech text-xs text-slate-400">Record: {away.record}</p>
                )}
              </div>
            </div>
            <div
              className={`font-display text-5xl font-extrabold tabular-nums sm:text-6xl md:hidden ${
                away.winner ? 'text-white' : 'text-slate-400'
              }`}
            >
              {away.score}
            </div>
          </div>

          {/* Center Scoreboard (Desktop) */}
          <div className="hidden md:flex flex-col items-center justify-center px-6">
            <div className="flex items-center gap-5">
              <span
                className={`font-display text-6xl font-extrabold tabular-nums tracking-tight ${
                  away.winner ? 'text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'text-slate-400'
                }`}
              >
                {away.score}
              </span>
              <span className="font-display text-2xl font-bold text-slate-500">—</span>
              <span
                className={`font-display text-6xl font-extrabold tabular-nums tracking-tight ${
                  home.winner ? 'text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'text-slate-400'
                }`}
              >
                {home.score}
              </span>
            </div>
            {game.winner && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-0.5 text-xs font-semibold text-amber-200">
                <Trophy className="h-3.5 w-3.5 text-amber-400" />
                {game.winner.shortName || game.winner.name} Won
              </div>
            )}
          </div>

          {/* Home Team */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-950/60 p-2 border border-white/10 sm:h-20 sm:w-20">
                {home.logo ? (
                  <img src={home.logo} alt={home.name} className="h-full w-full object-contain drop-shadow-lg" />
                ) : (
                  <span className="font-display text-2xl font-bold text-white">{home.abbreviation}</span>
                )}
                {home.winner && (
                  <span
                    title="Game Winner"
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-md"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400">
                    Home
                  </span>
                  {home.winner && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-300 border border-amber-400/30">
                      Winner
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl leading-tight">
                  {home.name}
                </h2>
                {home.record && (
                  <p className="font-mono-tech text-xs text-slate-400">Record: {home.record}</p>
                )}
              </div>
            </div>
            <div
              className={`font-display text-5xl font-extrabold tabular-nums sm:text-6xl md:hidden ${
                home.winner ? 'text-white' : 'text-slate-400'
              }`}
            >
              {home.score}
            </div>
          </div>
        </div>

        {/* Linescore Table */}
        {maxPeriods > 0 && (
          <div className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-slate-950/65">
            <table className="w-full text-left font-mono-tech text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="px-3.5 py-2 font-semibold">TEAM</th>
                  {Array.from({ length: maxPeriods }).map((_, i) => (
                    <th key={i} className="px-2.5 py-2 text-center font-semibold">
                      {periodLabel(i)}
                    </th>
                  ))}
                  <th className="px-3.5 py-2 text-center font-bold text-amber-300">
                    {game.leagueKey === 'mlb' ? 'R' : 'T'}
                  </th>
                  {game.leagueKey === 'mlb' && away.hits !== undefined && (
                    <>
                      <th className="px-2.5 py-2 text-center font-semibold text-slate-300">H</th>
                      <th className="px-2.5 py-2 text-center font-semibold text-slate-300">E</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[away, home].map((t) => (
                  <tr key={t.id || t.abbreviation} className={t.winner ? 'bg-white/[0.03]' : ''}>
                    <td className="px-3.5 py-2 font-sans font-semibold text-white whitespace-nowrap">
                      {t.abbreviation || t.shortName}
                    </td>
                    {Array.from({ length: maxPeriods }).map((_, i) => (
                      <td key={i} className="px-2.5 py-2 text-center text-slate-300 tabular-nums">
                        {t.linescores?.[i]?.value ?? '—'}
                      </td>
                    ))}
                    <td className="px-3.5 py-2 text-center font-bold text-white tabular-nums">
                      {t.score}
                    </td>
                    {game.leagueKey === 'mlb' && away.hits !== undefined && (
                      <>
                        <td className="px-2.5 py-2 text-center text-slate-300 tabular-nums">{t.hits ?? '—'}</td>
                        <td className="px-2.5 py-2 text-center text-slate-300 tabular-nums">{t.errors ?? '—'}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom Venue & Broadcast Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-slate-950/60 px-4 py-3 text-xs text-slate-300 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            <strong className="font-medium text-white">{game.venue.name}</strong>
            {game.venue.city && <span className="text-slate-400">({game.venue.city})</span>}
          </span>
          {game.venue.attendance && (
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Users className="h-3.5 w-3.5 text-sky-400" />
              {Number(game.venue.attendance).toLocaleString()} fans
            </span>
          )}
          {game.venue.weather && (
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <CloudSun className="h-3.5 w-3.5 text-amber-300" />
              {game.venue.weather}
            </span>
          )}
        </div>

        {game.broadcastNetworks?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-1">Aired on:</span>
            {game.broadcastNetworks.slice(0, 4).map((b) => (
              <span
                key={`${b.name}-${b.type}`}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono-tech text-[11px] font-semibold text-slate-200"
              >
                {b.type === 'Radio' ? (
                  <Radio className="h-3 w-3 text-slate-400" />
                ) : (
                  <Tv className="h-3 w-3 text-rose-400" />
                )}
                {b.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
