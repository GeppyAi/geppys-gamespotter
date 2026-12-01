import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Calendar,
  Camera,
  Sparkles,
  Search,
  CheckCircle2,
  AlertCircle,
  Eye,
  SlidersHorizontal,
  Loader2,
} from 'lucide-react';

const LEAGUES = [
  { value: 'auto', label: 'All Pro Leagues' },
  { value: 'mlb', label: 'MLB' },
  { value: 'nba', label: 'NBA' },
  { value: 'nfl', label: 'NFL' },
  { value: 'nhl', label: 'NHL' },
  { value: 'mls', label: 'MLS' },
  { value: 'wnba', label: 'WNBA' },
  { value: 'eng.1', label: 'Premier League' },
  { value: 'uefa.champions', label: 'Champions League' },
  { value: 'ncaaf', label: 'NCAAF' },
  { value: 'ncaab', label: 'NCAAB' },
];

export default function ForensicsBar({
  photoUrl,
  forensics,
  vision,
  visionError,
  candidates,
  activeEventId,
  needsClues,
  switchingGame,
  onSelectCandidate,
  onManualSearch,
}) {
  const [showRefine, setShowRefine] = useState(Boolean(needsClues));
  const [date, setDate] = useState(forensics?.dateOnly || '');
  const [league, setLeague] = useState(vision?.league || forensics?.matchedVenues?.[0]?.leagues?.[0] || 'auto');
  const [team, setTeam] = useState(vision?.homeTeam || vision?.awayTeam || '');
  const [searching, setSearching] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);

  const topVenue = forensics?.matchedVenues?.[0] || null;

  const formattedTimestamp = forensics?.timestampISO
    ? new Date(forensics.timestampISO).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : null;

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearching(true);
    try {
      await onManualSearch({ date, league, team });
    } finally {
      setSearching(false);
    }
  };

  return (
    <section className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        {/* Uploaded Photo Thumbnail */}
        <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950 md:h-28 md:w-44">
          {photoUrl && !imgFailed ? (
            <img
              src={photoUrl}
              alt="Uploaded sports game"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-slate-900 to-slate-950 px-3 text-center">
              <Camera className="h-6 w-6 text-amber-400/80" />
              <span className="text-[10px] font-medium text-slate-400">
                Photo analyzed via EXIF
              </span>
            </div>
          )}
          <span className="absolute bottom-1.5 left-1.5 rounded bg-slate-950/85 px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-300 border border-slate-700/70">
            YOUR PHOTO
          </span>
        </div>

        {/* Forensic Evidence Pills */}
        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {needsClues ? (
                <AlertCircle className="h-4 w-4 text-amber-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              )}
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">
                {needsClues ? 'Help Geppy Lock Onto Your Game' : 'Photo Forensics & Match Lock'}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setShowRefine((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-amber-400/50 hover:text-white transition cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showRefine ? 'Hide Game Finder' : 'Wrong Game? Refine'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* GPS Stadium Lock */}
            {topVenue ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-200">
                <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="font-medium">{topVenue.name}</span>
                <span className="font-mono-tech text-[10px] text-emerald-300/80">
                  ({Math.round(topVenue.distanceKm * 1000)}m GPS lock)
                </span>
              </div>
            ) : forensics?.gps ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1.5 text-xs text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-mono-tech text-[11px]">
                  GPS {forensics.gps.lat}, {forensics.gps.lng}
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                <span>No GPS in photo EXIF</span>
              </div>
            )}

            {/* Date / Time EXIF */}
            {formattedTimestamp ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-xs text-sky-200">
                <Calendar className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span>{formattedTimestamp}</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                <span>No capture date in EXIF</span>
              </div>
            )}

            {/* Camera */}
            {forensics?.camera && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/60 px-2.5 py-1.5 text-xs text-slate-300">
                <Camera className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{forensics.camera}</span>
              </div>
            )}

            {/* AI Vision Clues */}
            {vision && (
              <>
                {vision.seatingVantage && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-200">
                    <Eye className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                    <span>Vantage: {vision.seatingVantage}</span>
                  </div>
                )}
                {vision.scoreboardState && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 text-xs text-purple-200">
                    <Sparkles className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                    <span>Scoreboard: {vision.scoreboardState}</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* AI Vision bullet clues if present */}
          {vision?.visualClues?.length > 0 && (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-slate-300">
              <span className="font-semibold text-amber-300 mr-1.5">AI Vision spotted:</span>
              {vision.visualClues.join(' • ')}
            </div>
          )}

          {visionError && (
            <p className="text-[11px] text-rose-300">
              AI Vision note: {visionError} (using EXIF + ESPN lookup instead)
            </p>
          )}
        </div>
      </div>

      {/* Refine / Manual Game Search Panel */}
      {(showRefine || needsClues) && (
        <div className="border-t border-slate-800 pt-4 space-y-3">
          {needsClues && (
            <p className="text-xs text-amber-200/90">
              Your image didn&apos;t include stadium GPS + date metadata (common for screenshots or texted photos). Enter the date and/or team below to pull the official ESPN stats &amp; full-game broadcasts!
            </p>
          )}
          <form onSubmit={handleSearch} className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
            <select
              value={league}
              onChange={(e) => setLeague(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
            >
              {LEAGUES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              placeholder="Team or stadium (e.g. Dodgers, Celtics)"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition cursor-pointer"
            >
              {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
              Find Matching Games
            </button>
          </form>
        </div>
      )}

      {/* Candidate Games Switcher (if multiple games matched date/venue) */}
      {candidates?.length > 1 && (
        <div className="border-t border-slate-800/80 pt-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Matching Games ({candidates.length}) — Click to Switch
            </span>
            {switchingGame && (
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
                <Loader2 className="h-3 w-3 animate-spin" /> Loading game stats...
              </span>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {candidates.slice(0, 8).map((c) => {
              const isSelected = String(c.eventId) === String(activeEventId);
              return (
                <button
                  key={`${c.leagueKey}-${c.eventId}`}
                  type="button"
                  disabled={switchingGame}
                  onClick={() => onSelectCandidate(c)}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-amber-400/70 bg-amber-500/15 text-white'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-tech text-slate-400">
                    <span className="font-bold text-amber-400">{c.leagueLabel}</span>
                    <span>&bull;</span>
                    <span>{c.statusDetail || c.status.toUpperCase()}</span>
                  </div>
                  <div className="mt-0.5 text-xs font-semibold whitespace-nowrap">
                    {c.away.abbreviation} {c.away.score} @ {c.home.abbreviation} {c.home.score}
                  </div>
                  {c.venue && (
                    <div className="text-[10px] text-slate-400 truncate max-w-[170px]">{c.venue}</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
