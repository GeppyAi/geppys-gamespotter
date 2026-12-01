import React, { useState, useEffect } from 'react';
import {
  Tv,
  Play,
  Clock,
  Eye,
  BookmarkPlus,
  ExternalLink,
  Radio,
  Sparkles,
  Check,
  SkipBack,
  SkipForward,
  Video,
  Camera,
  CheckCircle2,
  AlertTriangle,
  CalendarX2,
  Search,
} from 'lucide-react';

function formatHMS(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function parseTimeInput(str) {
  const parts = String(str || '')
    .trim()
    .split(':')
    .map((x) => parseInt(x, 10));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return null;
}

const CATEGORY_LABELS = {
  all: 'All Exact-Date',
  live: 'Live Now',
  full_broadcast: 'Full Game Replays',
  condensed: 'Condensed / Extended',
  highlights: 'Highlights',
};

export default function BroadcastSpotter({ game, broadcasts, vision, onSaveSpotted }) {
  const videos = broadcasts?.videos || [];
  const unverifiedVideos = broadcasts?.unverifiedVideos || [];
  const dateVerification = broadcasts?.dateVerification || null;
  const offset = broadcasts?.estimatedOffset || {};
  const spotting = broadcasts?.cameraSpotting || { zones: [], recommendedIndex: 0 };
  const primaryArchive = broadcasts?.streamingPlatforms?.[0] || null;

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedVideo, setSelectedVideo] = useState(videos[0] || null);
  const [showUnverified, setShowUnverified] = useState(false);
  const [startSeconds, setStartSeconds] = useState(0);
  const [embedNonce, setEmbedNonce] = useState(0);
  const [customTime, setCustomTime] = useState('');
  const [spotNote, setSpotNote] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [selectedZoneIdx, setSelectedZoneIdx] = useState(spotting.recommendedIndex || 0);

  // Sync when game changes
  useEffect(() => {
    const first = broadcasts?.videos?.[0] || null;
    setSelectedVideo(first);
    setCategoryFilter('all');
    setShowUnverified(false);
    const isFull = first?.category === 'full_broadcast';
    const initialOffset = isFull && offset?.available ? offset.estimatedBroadcastSeconds : 0;
    setStartSeconds(initialOffset);
    setCustomTime(formatHMS(initialOffset));
    setSelectedZoneIdx(broadcasts?.cameraSpotting?.recommendedIndex || 0);
  }, [game?.eventId, broadcasts]);

  const filteredVideos =
    categoryFilter === 'all' ? videos : videos.filter((v) => v.category === categoryFilter);

  const jumpTo = (sec) => {
    const clamped = Math.max(0, Math.floor(sec));
    setStartSeconds(clamped);
    setCustomTime(formatHMS(clamped));
    setEmbedNonce((n) => n + 1);
  };

  const handleSelectVideo = (v) => {
    setSelectedVideo(v);
    const shouldSeek = v.category === 'full_broadcast' && v.dateMatchStatus === 'exact' && offset?.available;
    const targetSec = shouldSeek ? offset.estimatedBroadcastSeconds : 0;
    setStartSeconds(targetSec);
    setCustomTime(formatHMS(targetSec));
    setEmbedNonce((n) => n + 1);
  };

  const handleCustomJump = (e) => {
    e.preventDefault();
    const parsed = parseTimeInput(customTime);
    if (parsed !== null) jumpTo(parsed);
  };

  const handleSaveMoment = (e) => {
    e.preventDefault();
    if (!selectedVideo) return;
    onSaveSpotted({
      id: `${Date.now()}`,
      gameName: game.name,
      leagueLabel: game.leagueLabel,
      dateISO: game.dateISO,
      videoId: selectedVideo.videoId,
      videoTitle: selectedVideo.title,
      timestampSeconds: startSeconds,
      timestampLabel: formatHMS(startSeconds),
      note: spotNote.trim() || 'Spotted myself in the crowd!',
      youtubeLink: `https://youtu.be/${selectedVideo.videoId}?t=${startSeconds}`,
      savedAt: new Date().toISOString(),
    });
    setSpotNote('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  const activeZone = spotting.zones?.[selectedZoneIdx] || null;
  const gameDateLabel = dateVerification?.gameDateLabel || 'this game date';

  return (
    <div className="space-y-6">
      {/* Broadcast Date Verification Status Banner */}
      {dateVerification && (
        <div
          className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            dateVerification.status === 'exact_full_broadcast'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
              : dateVerification.status === 'exact_highlights_only'
                ? 'border-amber-400/40 bg-amber-500/10 text-amber-100'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
          }`}
        >
          <div className="flex items-start gap-3">
            {dateVerification.status === 'exact_full_broadcast' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
            ) : dateVerification.status === 'exact_highlights_only' ? (
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            ) : (
              <CalendarX2 className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
            )}
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold uppercase tracking-wide text-white sm:text-lg leading-tight">
                {dateVerification.status === 'exact_full_broadcast' &&
                  `Exact-Date Full Broadcast Found (${gameDateLabel})`}
                {dateVerification.status === 'exact_highlights_only' &&
                  `No Full-Game Broadcast Found on YouTube for ${gameDateLabel}`}
                {dateVerification.status === 'no_exact_date_found' &&
                  `No Broadcasts Found on YouTube for ${gameDateLabel}`}
              </h3>
              <p className="text-xs text-slate-200/90 leading-relaxed">
                {dateVerification.message}
              </p>
            </div>
          </div>

          {dateVerification.status !== 'exact_full_broadcast' && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {primaryArchive && (
                <a
                  href={primaryArchive.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
                >
                  Open {primaryArchive.name}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={dateVerification.exactSearchUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/60 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition"
              >
                <Search className="h-3.5 w-3.5" />
                Search YouTube Directly
              </a>
            </div>
          )}
        </div>
      )}

      {/* Main Broadcast Player + Playlist Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Embedded Broadcast Player & Crowd-Spotting Controls */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card overflow-hidden rounded-2xl">
            {selectedVideo ? (
              <>
                {selectedVideo.dateMatchStatus !== 'exact' && (
                  <div className="flex items-center gap-2 border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-xs text-amber-200">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      <strong>Date Not Verified:</strong> This video&apos;s title doesn&apos;t confirm{' '}
                      <strong>{gameDateLabel}</strong> — it may be from a different game between these teams.
                    </span>
                  </div>
                )}

                <div className="relative aspect-video w-full bg-black">
                  <iframe
                    key={`${selectedVideo.videoId}-${startSeconds}-${embedNonce}`}
                    src={`https://www.youtube.com/embed/${selectedVideo.videoId}?start=${startSeconds}&rel=0&modestbranding=1`}
                    title={selectedVideo.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                {/* Video Title & Direct YouTube Link */}
                <div className="p-4 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {selectedVideo.dateMatchStatus === 'exact' ? (
                          <span className="rounded bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-300">
                            EXACT DATE MATCH
                          </span>
                        ) : (
                          <span className="rounded bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-amber-300">
                            DATE UNVERIFIED
                          </span>
                        )}
                        {selectedVideo.category === 'live' && (
                          <span className="inline-flex items-center gap-1 rounded bg-rose-500 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white">
                            <Radio className="h-3 w-3 animate-pulse" /> LIVE BROADCAST
                          </span>
                        )}
                        {selectedVideo.category === 'full_broadcast' && (
                          <span className="rounded bg-sky-500/20 border border-sky-500/40 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-sky-300">
                            FULL GAME &bull; {selectedVideo.durationText}
                          </span>
                        )}
                        {selectedVideo.category === 'condensed' && (
                          <span className="rounded bg-sky-500/20 border border-sky-500/40 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-sky-300">
                            CONDENSED &bull; {selectedVideo.durationText}
                          </span>
                        )}
                        {selectedVideo.category === 'highlights' && (
                          <span className="rounded bg-slate-700 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-slate-200">
                            HIGHLIGHTS &bull; {selectedVideo.durationText}
                          </span>
                        )}
                        <span className="text-xs text-slate-400">{selectedVideo.channel}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-white leading-snug sm:text-base">
                        {selectedVideo.title}
                      </h3>
                    </div>

                    <a
                      href={`https://youtu.be/${selectedVideo.videoId}?t=${startSeconds}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-400/50 hover:text-white transition"
                    >
                      Open at {formatHMS(startSeconds)}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  {/* Estimated Photo Moment Smart Jump */}
                  <div
                    className={`rounded-xl border p-3.5 space-y-3 ${
                      offset.available
                        ? 'border-amber-400/35 bg-amber-500/10'
                        : 'border-slate-700/70 bg-slate-900/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Clock className={`h-4 w-4 ${offset.available ? 'text-amber-400' : 'text-slate-400'}`} />
                        <span className="text-xs font-semibold text-white">
                          {offset.available
                            ? `Estimated Photo Moment: ~${offset.estimatedBroadcastLabel}`
                            : 'Broadcast Crowd-Scan Scrubber'}
                        </span>
                      </div>
                      {offset.available && (
                        <button
                          type="button"
                          onClick={() => jumpTo(offset.estimatedBroadcastSeconds)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          Jump to {offset.estimatedBroadcastLabel}
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{offset.explanation}</p>

                    {/* Fine-tune Scrubber Controls */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => jumpTo(startSeconds - 600)}
                        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono-tech text-[11px] text-slate-300 hover:border-amber-400/50 hover:text-white cursor-pointer"
                      >
                        -10m
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpTo(startSeconds - 120)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono-tech text-[11px] text-slate-300 hover:border-amber-400/50 hover:text-white cursor-pointer"
                      >
                        <SkipBack className="h-3 w-3" /> -2m
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpTo(startSeconds - 30)}
                        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono-tech text-[11px] text-slate-300 hover:border-amber-400/50 hover:text-white cursor-pointer"
                      >
                        -30s
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpTo(startSeconds + 30)}
                        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono-tech text-[11px] text-slate-300 hover:border-amber-400/50 hover:text-white cursor-pointer"
                      >
                        +30s
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpTo(startSeconds + 120)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono-tech text-[11px] text-slate-300 hover:border-amber-400/50 hover:text-white cursor-pointer"
                      >
                        +2m <SkipForward className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpTo(startSeconds + 600)}
                        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono-tech text-[11px] text-slate-300 hover:border-amber-400/50 hover:text-white cursor-pointer"
                      >
                        +10m
                      </button>

                      <form onSubmit={handleCustomJump} className="ml-auto flex items-center gap-1.5">
                        <input
                          type="text"
                          value={customTime}
                          onChange={(e) => setCustomTime(e.target.value)}
                          placeholder="1:15:00"
                          className="w-20 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 font-mono-tech text-[11px] text-white text-center focus:border-amber-400 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                        >
                          Go
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* "I Spotted Myself!" Bookmark Form */}
                  <form
                    onSubmit={handleSaveMoment}
                    className="flex flex-col gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 sm:flex-row sm:items-center"
                  >
                    <input
                      type="text"
                      value={spotNote}
                      onChange={(e) => setSpotNote(e.target.value)}
                      placeholder={`Spot yourself around ${formatHMS(startSeconds)}? Add a note (e.g. "Blue jersey row 5")`}
                      className="flex-1 rounded-lg border border-slate-700/80 bg-slate-950/90 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
                    >
                      {justSaved ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Saved to Log!
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" /> I Spotted Myself!
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center p-10 text-center space-y-4 sm:p-14">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10">
                  <CalendarX2 className="h-7 w-7 text-rose-400" />
                </div>
                <div className="space-y-1.5 max-w-md">
                  <h4 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                    No Verified Broadcast on YouTube for {gameDateLabel}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    We searched YouTube for <strong>{game.teams.away.shortName} vs. {game.teams.home.shortName}</strong> on{' '}
                    <strong>{gameDateLabel}</strong>, and didn&apos;t find a broadcast or highlight video confirmed from that exact date. Rather than showing a misleading replay from a different day, check the official league archive below.
                  </p>
                </div>

                {offset.available && (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100 max-w-md">
                    <span className="font-semibold text-amber-300">Your Photo Timing Clue:</span>{' '}
                    When watching on {primaryArchive?.name || 'the official replay'}, scrub to around{' '}
                    <span className="font-mono-tech font-bold text-white">
                      {offset.elapsedGameMinutes} min
                    </span>{' '}
                    after game start!
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  {primaryArchive && (
                    <a
                      href={primaryArchive.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
                    >
                      Watch Full Replay on {primaryArchive.name}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {dateVerification?.exactSearchUrl && (
                    <a
                      href={dateVerification.exactSearchUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition"
                    >
                      <Search className="h-3.5 w-3.5" />
                      Manual YouTube Search
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Broadcast Video Results List */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="glass-card rounded-2xl p-4 flex flex-col h-full max-h-[640px]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white flex items-center gap-2">
                <Tv className="h-4 w-4 text-rose-400" />
                Verified for {gameDateLabel} ({videos.length})
              </h3>
            </div>

            {/* Category Filter Pills */}
            {videos.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
                  const count =
                    key === 'all' ? videos.length : videos.filter((v) => v.category === key).length;
                  if (key !== 'all' && count === 0) return null;
                  const active = categoryFilter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategoryFilter(key)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-slate-950 font-semibold'
                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {label} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Scrollable Video Cards */}
            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {filteredVideos.map((v) => {
                const isSelected = selectedVideo?.videoId === v.videoId;
                return (
                  <button
                    key={v.videoId}
                    type="button"
                    onClick={() => handleSelectVideo(v)}
                    className={`group flex w-full gap-3 rounded-xl border p-2 text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-amber-400/70 bg-amber-500/15'
                        : 'border-slate-800/90 bg-slate-900/60 hover:border-slate-600 hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-950">
                      <img
                        src={v.thumbnail}
                        alt={v.title}
                        onError={(e) => {
                          e.currentTarget.src = `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`;
                        }}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute bottom-1 right-1 rounded px-1 py-0.5 font-mono-tech text-[10px] font-bold ${
                          v.isLive
                            ? 'bg-rose-600 text-white'
                            : v.category === 'full_broadcast'
                              ? 'bg-emerald-600/95 text-white'
                              : 'bg-black/80 text-slate-100'
                        }`}
                      >
                        {v.durationText}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="line-clamp-2 text-xs font-semibold text-white group-hover:text-amber-200 transition">
                        {v.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                        <span className="truncate max-w-[120px]">{v.channel}</span>
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                          EXACT DATE
                        </span>
                        {v.isOfficial && (
                          <span className="rounded bg-sky-500/20 px-1 py-0.5 text-[9px] font-bold text-sky-300">
                            OFFICIAL
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}

              {videos.length === 0 && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center space-y-2">
                  <p className="text-xs font-semibold text-rose-300">
                    0 verified YouTube videos for {gameDateLabel}
                  </p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Regular-season broadcasts are typically archived on official league platforms rather than uploaded to YouTube.
                  </p>
                </div>
              )}

              {/* Optional Unverified Same-Matchup Videos Section */}
              {unverifiedVideos.length > 0 && (
                <div className="pt-3 mt-2 border-t border-slate-800/90 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowUnverified((v) => !v)}
                    className="flex w-full items-center justify-between rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-2 text-left text-[11px] font-medium text-amber-200 hover:bg-amber-500/10 transition cursor-pointer"
                  >
                    <span>
                      Other {game.teams.away.abbreviation}/{game.teams.home.abbreviation} videos (date not verified: {unverifiedVideos.length})
                    </span>
                    <span className="font-mono-tech text-[10px] underline">
                      {showUnverified ? 'Hide' : 'Show'}
                    </span>
                  </button>

                  {showUnverified &&
                    unverifiedVideos.map((v) => {
                      const isSelected = selectedVideo?.videoId === v.videoId;
                      return (
                        <button
                          key={v.videoId}
                          type="button"
                          onClick={() => handleSelectVideo(v)}
                          className={`group flex w-full gap-3 rounded-xl border p-2 text-left transition cursor-pointer ${
                            isSelected
                              ? 'border-amber-400/70 bg-amber-500/15'
                              : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-600'
                          }`}
                        >
                          <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-950">
                            <img src={v.thumbnail} alt={v.title} className="h-full w-full object-cover opacity-80" />
                            <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 font-mono-tech text-[10px] text-slate-200">
                              {v.durationText}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="line-clamp-2 text-xs font-medium text-slate-200">{v.title}</p>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                              <span className="truncate max-w-[110px]">{v.channel}</span>
                              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                                DATE UNVERIFIED
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Crowd-Spotting Camera Guide + Official Live/Replay Platforms */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Camera Angle Spotting Guide */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white flex items-center gap-2">
                <Eye className="h-4 w-4 text-emerald-400" />
                Where Were You Sitting? (Broadcast Camera Spotting Guide)
              </h3>
              <p className="text-xs text-slate-400">
                Select your seating area to see which TV cameras sweep your section and when to pause the broadcast.
              </p>
            </div>
          </div>

          {vision?.cameraTip && (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-100 flex items-start gap-2.5">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-amber-300">AI Photo Vantage Analysis ({vision.seatingVantage}): </span>
                {vision.cameraTip}
              </div>
            </div>
          )}

          {/* Zone Tabs */}
          <div className="flex flex-wrap gap-2">
            {(spotting.zones || []).map((z, idx) => (
              <button
                key={z.zone}
                type="button"
                onClick={() => setSelectedZoneIdx(idx)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  selectedZoneIdx === idx
                    ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                {z.zone}
              </button>
            ))}
          </div>

          {activeZone && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <span className="text-[10px] font-mono-tech uppercase text-slate-400">TV Visibility</span>
                <p className="mt-1 font-display text-xl font-bold text-emerald-400">
                  {activeZone.visibility}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:col-span-2">
                <span className="text-[10px] font-mono-tech uppercase text-slate-400 flex items-center gap-1">
                  <Camera className="h-3 w-3 text-amber-400" /> Primary Broadcast Cameras
                </span>
                <p className="mt-1 text-xs text-slate-200 leading-relaxed">{activeZone.cameras}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:col-span-3">
                <span className="text-[10px] font-mono-tech uppercase text-slate-400">
                  Best Moments to Pause &amp; Look for Yourself
                </span>
                <p className="mt-1 text-xs text-slate-200 leading-relaxed">{activeZone.bestMoments}</p>
              </div>
            </div>
          )}
        </div>

        {/* Official Network & League Streaming Archives */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white flex items-center gap-2">
              <Video className="h-4 w-4 text-sky-400" />
              Live TV &amp; Official Broadcast Archives
            </h3>
            <p className="text-xs text-slate-400">
              Full uncut network feeds, alternate camera angles &amp; official ESPN clips.
            </p>
          </div>

          <div className="space-y-2">
            {(broadcasts?.streamingPlatforms || []).map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 transition hover:border-sky-400/50 hover:bg-slate-800/80"
              >
                <div>
                  <p className="text-xs font-semibold text-white">{p.name}</p>
                  <p className="text-[11px] text-slate-400">{p.type}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-sky-500/15 border border-sky-400/30 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-sky-300">
                    {p.badge}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                </div>
              </a>
            ))}
          </div>

          {game.espnVideos?.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Official ESPN Game Clips
              </span>
              {game.espnVideos.slice(0, 3).map((ev) => (
                <a
                  key={ev.id}
                  href={ev.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 rounded-lg border border-slate-800/80 bg-slate-950/60 p-2 hover:border-amber-400/40 transition"
                >
                  {ev.thumbnail && (
                    <img src={ev.thumbnail} alt="" className="h-10 w-16 rounded object-cover shrink-0" />
                  )}
                  <p className="line-clamp-2 text-xs text-slate-200 flex-1">{ev.title}</p>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
