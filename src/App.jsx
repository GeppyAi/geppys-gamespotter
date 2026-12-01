import React, { useState, useEffect } from 'react';
import { Tv, BarChart3, Flame, AlertTriangle } from 'lucide-react';
import Header from './components/Header.jsx';
import UploadStudio from './components/UploadStudio.jsx';
import ForensicsBar from './components/ForensicsBar.jsx';
import ScoreboardHero from './components/ScoreboardHero.jsx';
import BroadcastSpotter from './components/BroadcastSpotter.jsx';
import GameStatsPanel from './components/GameStatsPanel.jsx';
import TimelinePanel from './components/TimelinePanel.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import SpottedMomentsDrawer from './components/SpottedMomentsDrawer.jsx';

const SPOTTED_STORAGE_KEY = 'geppys_game_spotter_moments_v1';
const API_KEY_STORAGE_KEY = 'geppys_game_spotter_gemini_key';

export default function App() {
  const [samples, setSamples] = useState([]);
  const [serverVisionConfigured, setServerVisionConfigured] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE_KEY) || '');
  const [spottedMoments, setSpottedMoments] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SPOTTED_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(false);
  const [switchingGame, setSwitchingGame] = useState(false);
  const [error, setError] = useState(null);

  const [photoUrl, setPhotoUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('stats');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [spottedOpen, setSpottedOpen] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setServerVisionConfigured(Boolean(d.serverVisionConfigured)))
      .catch(() => {});

    fetch('/api/samples')
      .then((r) => r.json())
      .then((d) => setSamples(d.samples || []))
      .catch(() => {});
  }, []);

  const visionEnabled = serverVisionConfigured || Boolean(geminiApiKey);

  const handleSaveApiKey = (key) => {
    setGeminiApiKey(key);
    if (key) localStorage.setItem(API_KEY_STORAGE_KEY, key);
    else localStorage.removeItem(API_KEY_STORAGE_KEY);
  };

  const handleSaveSpotted = (moment) => {
    setSpottedMoments((prev) => {
      const next = [moment, ...prev];
      localStorage.setItem(SPOTTED_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleDeleteSpotted = (id) => {
    setSpottedMoments((prev) => {
      const next = prev.filter((m) => m.id !== id);
      localStorage.setItem(SPOTTED_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const buildHeaders = () => {
    const headers = {};
    if (geminiApiKey) headers['X-Gemini-Api-Key'] = geminiApiKey;
    return headers;
  };

  const updatePhotoUrl = (nextUrl) => {
    setPhotoUrl((prev) => {
      if (prev && prev.startsWith('blob:') && prev !== nextUrl) {
        URL.revokeObjectURL(prev);
      }
      return nextUrl;
    });
  };

  const handleAnalyzeFile = async (file, hints = {}) => {
    setError(null);
    setLoading(true);
    const isLikelyHeic =
      /\.(heic|heif)$/i.test(file.name || '') ||
      /heic|heif/i.test(file.type || '');
    const preview = isLikelyHeic ? null : URL.createObjectURL(file);
    updatePhotoUrl(preview);

    try {
      const form = new FormData();
      form.append('image', file);
      if (hints.date) form.append('date', hints.date);
      if (hints.league && hints.league !== 'auto') form.append('league', hints.league);
      if (hints.team) form.append('team', hints.team);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: buildHeaders(),
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');

      if (data.photoPreview) {
        updatePhotoUrl(data.photoPreview);
      }
      setResult(data);
      setActiveTab('stats');
    } catch (err) {
      setError(err.message || 'Could not analyze image');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeSample = async (sample) => {
    setError(null);
    setLoading(true);
    updatePhotoUrl(sample.imageUrl);

    try {
      const form = new FormData();
      form.append('sampleId', sample.id);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: buildHeaders(),
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sample analysis failed');

      setResult(data);
      setActiveTab('stats');
    } catch (err) {
      setError(err.message || 'Could not analyze sample game photo');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCandidate = async (candidate) => {
    if (!candidate) return;
    setSwitchingGame(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (result?.forensics?.timestampISO) {
        params.set('photoTimestampISO', result.forensics.timestampISO);
      }
      if (result?.vision?.scoreboardState) {
        params.set('scoreboardHint', result.vision.scoreboardState);
      }
      if (result?.vision?.seatingVantage) {
        params.set('seatingVantage', result.vision.seatingVantage);
      }

      const res = await fetch(`/api/game/${candidate.leagueKey}/${candidate.eventId}?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load game');

      setResult((prev) => ({
        ...prev,
        needsClues: false,
        game: data.game,
        broadcasts: data.broadcasts,
      }));
    } catch (err) {
      setError(err.message || 'Failed to switch game');
    } finally {
      setSwitchingGame(false);
    }
  };

  const handleManualSearch = async ({ date, league, team }) => {
    setError(null);
    const params = new URLSearchParams();
    if (date) params.set('date', date);
    if (league && league !== 'auto') params.set('league', league);
    if (team) params.set('team', team);

    try {
      const res = await fetch(`/api/search?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');

      const candidates = data.candidates || [];
      setResult((prev) => ({
        ...prev,
        candidates,
      }));

      if (candidates.length > 0) {
        await handleSelectCandidate(candidates[0]);
      } else {
        setError('No pro games matched those exact clues. Try adjusting the date or clearing the team filter.');
      }
    } catch (err) {
      setError(err.message || 'Search failed');
    }
  };

  const handleReset = () => {
    setResult(null);
    updatePhotoUrl(null);
    setError(null);
    setActiveTab('stats');
  };

  const game = result?.game || null;
  const broadcasts = result?.broadcasts || null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        visionEnabled={visionEnabled}
        spottedCount={spottedMoments.length}
        hasResult={Boolean(result)}
        onReset={handleReset}
        onOpenSpotted={() => setSpottedOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-4 sm:px-6">
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!result ? (
          <UploadStudio
            samples={samples}
            loading={loading}
            visionEnabled={visionEnabled}
            onAnalyzeFile={handleAnalyzeFile}
            onAnalyzeSample={handleAnalyzeSample}
          />
        ) : (
          <div className="space-y-6">
            {/* Photo Forensics & Candidate Switcher */}
            <ForensicsBar
              photoUrl={photoUrl}
              forensics={result.forensics}
              vision={result.vision}
              visionError={result.visionError}
              candidates={result.candidates}
              activeEventId={game?.eventId}
              needsClues={result.needsClues}
              switchingGame={switchingGame}
              onSelectCandidate={handleSelectCandidate}
              onManualSearch={handleManualSearch}
            />

            {game && (
              <>
                {/* Who Played & Who Won Scoreboard Hero */}
                <ScoreboardHero game={game} />

                {/* Interactive Navigation Tabs */}
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('stats')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wide transition cursor-pointer ${
                      activeTab === 'stats'
                        ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                        : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    <BarChart3 className="h-4 w-4" />
                    Game Stats &amp; Box Score
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('timeline')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wide transition cursor-pointer ${
                      activeTab === 'timeline'
                        ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                        : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    <Flame className="h-4 w-4" />
                    Key Moments &amp; Recap
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('broadcasts')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wide transition cursor-pointer ${
                      activeTab === 'broadcasts'
                        ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                        : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    <Tv className="h-4 w-4" />
                    Broadcasts &amp; Replays
                    {broadcasts?.videos?.length > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono-tech text-[10px] ${
                          activeTab === 'broadcasts'
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-slate-800 text-amber-300'
                        }`}
                      >
                        {broadcasts.videos.length}
                      </span>
                    )}
                  </button>
                </div>

                {/* Active Tab Content */}
                {activeTab === 'broadcasts' && (
                  <BroadcastSpotter
                    game={game}
                    broadcasts={broadcasts}
                    vision={result.vision}
                    onSaveSpotted={handleSaveSpotted}
                  />
                )}
                {activeTab === 'stats' && <GameStatsPanel game={game} />}
                {activeTab === 'timeline' && <TimelinePanel game={game} />}
              </>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/70 py-5 text-center text-xs text-slate-500">
        Geppy&apos;s Game Spotter &bull; Live Sports Data via ESPN Public API &bull; Full Broadcast &amp; Replay Discovery
      </footer>

      <SettingsModal
        open={settingsOpen}
        apiKey={geminiApiKey}
        serverVisionConfigured={serverVisionConfigured}
        onSaveApiKey={handleSaveApiKey}
        onClose={() => setSettingsOpen(false)}
      />

      <SpottedMomentsDrawer
        open={spottedOpen}
        moments={spottedMoments}
        onDelete={handleDeleteSpotted}
        onClose={() => setSpottedOpen(false)}
      />
    </div>
  );
}
