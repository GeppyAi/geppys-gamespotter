import React, { useRef, useState, useEffect } from 'react';
import {
  Upload,
  Camera,
  MapPin,
  Tv,
  Trophy,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Search,
  Loader2,
} from 'lucide-react';

const LEAGUE_OPTIONS = [
  { value: 'auto', label: 'Auto-detect League' },
  { value: 'mlb', label: 'MLB (Baseball)' },
  { value: 'nba', label: 'NBA (Basketball)' },
  { value: 'nfl', label: 'NFL (Football)' },
  { value: 'nhl', label: 'NHL (Hockey)' },
  { value: 'mls', label: 'MLS (Soccer)' },
  { value: 'wnba', label: 'WNBA' },
  { value: 'eng.1', label: 'Premier League' },
  { value: 'uefa.champions', label: 'UEFA Champions League' },
  { value: 'ncaaf', label: 'College Football' },
  { value: 'ncaab', label: 'College Basketball' },
];

export default function UploadStudio({
  samples,
  loading,
  visionEnabled,
  onAnalyzeFile,
  onAnalyzeSample,
}) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [hintDate, setHintDate] = useState('');
  const [hintLeague, setHintLeague] = useState('auto');
  const [hintTeam, setHintTeam] = useState('');
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingPreview, setPendingPreview] = useState(null);

  // Support Ctrl+V image paste anywhere on the upload screen
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            handleSelectedFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  });

  const handleSelectedFile = (file) => {
    if (!file) return;
    if (showHints) {
      setPendingFile(file);
      setPendingPreview(URL.createObjectURL(file));
    } else {
      onAnalyzeFile(file, { date: hintDate, league: hintLeague, team: hintTeam });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleSelectedFile(file);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (pendingFile) {
      onAnalyzeFile(pendingFile, { date: hintDate, league: hintLeague, team: hintTeam });
    } else {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 py-6 sm:py-10">
      {/* Hero Copy */}
      <div className="mx-auto max-w-3xl text-center space-y-4">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex items-center justify-center">
            <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-orange-500/20 blur-3xl sm:h-72 sm:w-72" />
            <img
              src="/geppys-game-spotter-icon.png"
              alt="Geppy's Game Spotter"
              className="relative h-60 w-60 object-contain drop-shadow-[0_16px_38px_rgba(249,115,22,0.42)] sm:h-72 sm:w-72 md:h-80 md:w-80"
            />
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-300">
            <Camera className="h-3.5 w-3.5" />
            <span>Photo Stadium GPS Lock + Official ESPN Scores, Stats &amp; Replays</span>
          </div>
        </div>
        <h2 className="font-display text-4xl font-extrabold tracking-tight text-white uppercase sm:text-6xl leading-[1.02]">
          Find Every Game <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">You Were At</span>
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-slate-300 sm:text-base leading-relaxed">
          Upload any photo you snapped from the stands. Geppy&apos;s Game Spotter reads your photo&apos;s stadium GPS and timestamp{visionEnabled ? ' (plus visual scoreboard & jersey clues)' : ''} to tell you who played, who won, full team &amp; player stats, and key moments — plus finds available broadcasts and replays so you can relive it or see if you made TV.
        </p>
      </div>

      {/* Main Upload Dropzone */}
      <div className="mx-auto max-w-3xl">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => !loading && fileInputRef.current?.click()}
          className={`group relative overflow-hidden rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 cursor-pointer sm:p-12 ${
            dragActive
              ? 'border-amber-400 bg-amber-500/10 scale-[1.01]'
              : 'border-slate-700/80 bg-slate-900/60 hover:border-amber-400/60 hover:bg-slate-900/80'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.heic,.heif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleSelectedFile(f);
              e.target.value = '';
            }}
          />

          {loading ? (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="relative flex h-16 w-16 items-center justify-center">
                <span className="animate-radar absolute inset-0 rounded-full border-2 border-amber-400" />
                <Loader2 className="h-9 w-9 animate-spin text-amber-400" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  Scanning Photo &amp; Locking Stadium...
                </p>
                <p className="text-xs text-slate-400">
                  Reading EXIF GPS &amp; timestamp &bull; Querying ESPN Scoreboards &bull; Hunting Full Broadcasts
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-emerald-500/20 border border-amber-400/30 shadow-inner transition-transform duration-300 group-hover:scale-110">
                <Upload className="h-7 w-7 text-amber-400" />
              </div>
              <div className="space-y-1.5">
                <p className="text-lg font-semibold text-white">
                  Drop your game photo here, or <span className="text-amber-400 underline decoration-amber-400/50 underline-offset-4">browse files</span>
                </p>
                <p className="text-xs text-slate-400">
                  Supports original phone photos (JPG, PNG, WebP, HEIC) &bull; Paste with <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-300">Ctrl+V</kbd>
                </p>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-1 border border-slate-700/70">
                  <MapPin className="h-3 w-3 text-emerald-400" /> 150+ Pro Stadiums GPS
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-1 border border-slate-700/70">
                  <Trophy className="h-3 w-3 text-amber-400" /> MLB &bull; NBA &bull; NFL &bull; NHL &bull; MLS &bull; EPL
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-1 border border-slate-700/70">
                  <Tv className="h-3 w-3 text-rose-400" /> Full Broadcast Finder
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Optional Hints Drawer for screenshots / stripped-EXIF photos */}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowHints((v) => !v)}
            className="mx-auto flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-amber-300 transition cursor-pointer"
          >
            {showHints ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            Photo stripped of GPS/date (e.g. from text or Instagram)? Add optional clues first
          </button>

          {showHints && (
            <form
              onSubmit={handleManualSubmit}
              className="mt-3 glass-card rounded-xl p-4 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">Game Date</label>
                  <input
                    type="date"
                    value={hintDate}
                    onChange={(e) => setHintDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">League</label>
                  <select
                    value={hintLeague}
                    onChange={(e) => setHintLeague(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                  >
                    {LEAGUE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">Team or Stadium</label>
                  <input
                    type="text"
                    value={hintTeam}
                    onChange={(e) => setHintTeam(e.target.value)}
                    placeholder="e.g. Yankees, Fenway, Lakers"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {pendingFile ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-300">
                    {pendingPreview && !/\.(heic|heif)$/i.test(pendingFile.name || '') ? (
                      <img
                        src={pendingPreview}
                        alt="Selected"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-8 w-8 rounded object-cover border border-slate-700"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded border border-slate-700 bg-slate-900">
                        <Camera className="h-4 w-4 text-amber-400" />
                      </div>
                    )}
                    <span className="truncate max-w-[200px]">{pendingFile?.name}</span>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Fill any clue you remember, then click below to pick your photo.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5" />
                  {pendingFile ? 'Spot This Game' : 'Choose Photo & Spot Game'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Real-EXIF Sample Stadium Photos Gallery */}
      {samples.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                Try a Real Stadium Photo (Live EXIF + GPS + ESPN Demo)
              </h3>
              <p className="text-xs text-slate-400">
                Each sample carries authentic embedded EXIF GPS coordinates &amp; timestamps — click one to watch the full game &amp; broadcast spotter in action.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {samples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                disabled={loading}
                onClick={() => onAnalyzeSample(sample)}
                className="group relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80 text-left transition-all duration-200 hover:-translate-y-1 hover:border-amber-400/60 hover:shadow-xl hover:shadow-amber-500/10 disabled:opacity-60 cursor-pointer"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                  <img
                    src={sample.imageUrl}
                    alt={sample.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  <span className="absolute top-2.5 left-2.5 rounded-md bg-slate-950/85 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-amber-300 border border-amber-400/30 backdrop-blur-sm">
                    {sample.league}
                  </span>
                  <span className="absolute top-2.5 right-2.5 rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-emerald-300 border border-emerald-400/30 backdrop-blur-sm">
                    EXIF GPS
                  </span>
                </div>
                <div className="p-3.5 space-y-1">
                  <p className="font-semibold text-sm text-white group-hover:text-amber-300 transition">
                    {sample.title}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{sample.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
