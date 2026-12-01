import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import exifr from 'exifr';
import convertHeic from 'heic-convert';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { findVenuesByGPS, findVenueByName } from './data/venues.js';
import { LEAGUES, searchGames, getGameDetails } from './services/espnService.js';
import { findGameBroadcasts } from './services/broadcastService.js';
import { analyzeImageWithGemini } from './services/visionService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '4mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

const SAMPLE_PHOTOS = [
  {
    id: 'ws-2024-g1',
    title: '2024 World Series • Game 1',
    subtitle: 'Dodger Stadium • Third Base Lower Box',
    league: 'MLB',
    imageUrl: '/samples/sample-mlb.jpg',
    fileName: 'sample-mlb.jpg',
    seatingHint: 'Lower Bowl, 3rd Base Line',
  },
  {
    id: 'nba-finals-2024-g5',
    title: '2024 NBA Finals • Game 5',
    subtitle: 'TD Garden • Lower Bowl Corner',
    league: 'NBA',
    imageUrl: '/samples/sample-nba.jpg',
    fileName: 'sample-nba.jpg',
    seatingHint: 'Lower Bowl Corner',
  },
  {
    id: 'sb-lix-2025',
    title: 'Super Bowl LIX',
    subtitle: 'Caesars Superdome • Lower Sideline',
    league: 'NFL',
    imageUrl: '/samples/sample-nfl.jpg',
    fileName: 'sample-nfl.jpg',
    seatingHint: 'Lower Sideline, 30-Yard Line',
  },
  {
    id: 'scf-2024-g7',
    title: '2024 Stanley Cup Final • Game 7',
    subtitle: 'Amerant Bank Arena • Behind the Glass',
    league: 'NHL',
    imageUrl: '/samples/sample-nhl.jpg',
    fileName: 'sample-nhl.jpg',
    seatingHint: 'Lower Bowl Behind the Glass',
  },
];

function detectImageKind(buffer, mimeType = '', fileName = '') {
  if (!buffer || buffer.length < 12) return 'unknown';

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'png';
  // GIF: GIF87a / GIF89a
  if (buffer.subarray(0, 3).toString('ascii') === 'GIF') return 'gif';
  // WebP: RIFF....WEBP
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'webp';
  }
  // ISO BMFF (HEIC / HEIF / AVIF): ....ftyp<brand>
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii').toLowerCase();
    if (brand === 'avif' || brand === 'avis') return 'avif';
    if (['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1', 'heif'].includes(brand)) {
      return 'heic';
    }
  }

  const lowerMime = String(mimeType).toLowerCase();
  const lowerName = String(fileName).toLowerCase();
  if (lowerMime.includes('heic') || lowerMime.includes('heif') || /\.(heic|heif)$/i.test(lowerName)) {
    return 'heic';
  }
  if (lowerMime.includes('jpeg') || lowerMime.includes('jpg')) return 'jpeg';
  if (lowerMime.includes('png')) return 'png';
  if (lowerMime.includes('webp')) return 'webp';
  return 'other';
}

/**
 * Produces a browser-safe JPEG/PNG/WebP data URL preview (and JPEG buffer for Vision AI)
 * for any uploaded image, including iPhone HEIC/HEIF and RAW/TIFF files with embedded thumbnails.
 */
async function buildBrowserPreview(buffer, mimeType, fileName) {
  const kind = detectImageKind(buffer, mimeType, fileName);

  // Convert HEIC / HEIF (iPhone default format that Chrome/Edge cannot display natively)
  if (kind === 'heic') {
    try {
      const jpegOut = await convertHeic({
        buffer,
        format: 'JPEG',
        quality: 0.85,
      });
      const jpegBuf = Buffer.from(jpegOut);
      return {
        previewDataUrl: `data:image/jpeg;base64,${jpegBuf.toString('base64')}`,
        visionBuffer: jpegBuf,
        visionMimeType: 'image/jpeg',
        convertedFrom: 'HEIC',
      };
    } catch (err) {
      console.warn('[HEIC convert fallback -> EXIF thumbnail]', err.message);
      try {
        const thumb = await exifr.thumbnail(buffer);
        if (thumb && thumb.length > 0) {
          const thumbBuf = Buffer.from(thumb);
          return {
            previewDataUrl: `data:image/jpeg;base64,${thumbBuf.toString('base64')}`,
            visionBuffer: thumbBuf,
            visionMimeType: 'image/jpeg',
            convertedFrom: 'HEIC-thumb',
          };
        }
      } catch {
        // Ignore thumbnail fallback errors
      }
    }
  }

  // Browser-native formats: return a data URL so the preview never breaks even if blob URLs fail
  if (kind === 'jpeg' || kind === 'png' || kind === 'webp' || kind === 'gif' || kind === 'avif') {
    const safeMime = kind === 'jpeg' ? 'image/jpeg' : `image/${kind}`;
    return {
      previewDataUrl: `data:${safeMime};base64,${buffer.toString('base64')}`,
      visionBuffer: buffer,
      visionMimeType: safeMime,
      convertedFrom: null,
    };
  }

  // Fallback for TIFF / DNG / RAW: try extracting embedded EXIF JPEG thumbnail
  try {
    const thumb = await exifr.thumbnail(buffer);
    if (thumb && thumb.length > 0) {
      const thumbBuf = Buffer.from(thumb);
      return {
        previewDataUrl: `data:image/jpeg;base64,${thumbBuf.toString('base64')}`,
        visionBuffer: thumbBuf,
        visionMimeType: 'image/jpeg',
        convertedFrom: 'EXIF-thumb',
      };
    }
  } catch {
    // Ignore
  }

  return {
    previewDataUrl: null,
    visionBuffer: buffer,
    visionMimeType: mimeType || 'image/jpeg',
    convertedFrom: null,
  };
}

async function extractPhotoForensics(buffer) {
  const forensics = {
    hasExif: false,
    timestampISO: null,
    dateOnly: null,
    gps: null,
    camera: null,
    matchedVenues: [],
  };

  try {
    const parsed = await exifr.parse(buffer, {
      gps: true,
      exif: true,
      tiff: true,
      xmp: true,
      translateValues: true,
    });

    if (!parsed) return forensics;
    forensics.hasExif = true;

    const rawDate = parsed.DateTimeOriginal || parsed.CreateDate || parsed.ModifyDate;
    if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
      forensics.timestampISO = rawDate.toISOString();
      const y = rawDate.getFullYear();
      const m = String(rawDate.getMonth() + 1).padStart(2, '0');
      const d = String(rawDate.getDate()).padStart(2, '0');
      forensics.dateOnly = `${y}-${m}-${d}`;
    } else if (typeof rawDate === 'string') {
      const m = rawDate.match(/^(\d{4})[:\-](\d{2})[:\-](\d{2})(?:[\sT](\d{2}):(\d{2}):(\d{2}))?/);
      if (m) {
        forensics.dateOnly = `${m[1]}-${m[2]}-${m[3]}`;
        forensics.timestampISO = `${m[1]}-${m[2]}-${m[3]}T${m[4] || '19'}:${m[5] || '00'}:${m[6] || '00'}Z`;
      }
    }

    if (typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
      forensics.gps = {
        lat: Number(parsed.latitude.toFixed(6)),
        lng: Number(parsed.longitude.toFixed(6)),
      };
      forensics.matchedVenues = findVenuesByGPS(parsed.latitude, parsed.longitude, 3.0);
    }

    const camParts = [parsed.Make, parsed.Model].filter(Boolean);
    const lens = parsed.FocalLength ? `${Math.round(parsed.FocalLength)}mm` : null;
    if (camParts.length > 0 || lens) {
      forensics.camera = [...camParts, lens].filter(Boolean).join(' • ');
    }
  } catch (err) {
    console.warn('[EXIF parse warning]', err.message);
  }

  return forensics;
}

// Health & config
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    app: "Geppy's Game Spotter",
    serverVisionConfigured: Boolean(process.env.GEMINI_API_KEY),
    leagues: Object.values(LEAGUES),
  });
});

app.get('/api/samples', (_req, res) => {
  res.json({ samples: SAMPLE_PHOTOS });
});

/**
 * Core photo analysis endpoint:
 * 1. Extract EXIF timestamp, GPS, camera
 * 2. Match GPS to 150+ pro sports venues
 * 3. Optionally analyze image with Gemini Vision (if API key configured or sent in header)
 * 4. Query ESPN live/historical scoreboards to pinpoint the exact game
 * 5. Fetch full ESPN box score + team stats + scoring plays + YouTube full broadcasts & highlights
 */
app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    let buffer = req.file?.buffer;
    let mimeType = req.file?.mimetype || 'image/jpeg';
    let originalName = req.file?.originalname || '';
    let sampleSeatingHint = null;
    let isSample = false;

    // Allow analyzing one of the built-in real-EXIF sample photos via sampleId
    if (!buffer && req.body?.sampleId) {
      const sample = SAMPLE_PHOTOS.find((s) => s.id === req.body.sampleId);
      if (!sample) return res.status(404).json({ error: 'Sample photo not found' });
      const samplePath = path.join(ROOT_DIR, 'public', 'samples', sample.fileName);
      if (!fs.existsSync(samplePath)) {
        return res.status(404).json({ error: 'Sample image file missing on disk' });
      }
      buffer = fs.readFileSync(samplePath);
      mimeType = 'image/jpeg';
      originalName = sample.fileName;
      sampleSeatingHint = sample.seatingHint;
      isSample = true;
    }

    if (!buffer) {
      return res.status(400).json({ error: 'Please upload a photo or choose a sample game photo.' });
    }

    // Optional manual hint overrides from user
    const hintDate = req.body?.date || '';
    const hintLeague = req.body?.league || '';
    const hintTeam = req.body?.team || '';
    const hintVenue = req.body?.venue || '';
    const hintSeating = req.body?.seatingVantage || sampleSeatingHint || '';

    const apiKey = req.headers['x-gemini-api-key'] || process.env.GEMINI_API_KEY || '';

    // Build browser-safe preview (converts iPhone HEIC/HEIF -> JPEG) & extract EXIF in parallel
    const [forensics, previewInfo] = await Promise.all([
      extractPhotoForensics(buffer),
      isSample
        ? Promise.resolve({
            previewDataUrl: null,
            visionBuffer: buffer,
            visionMimeType: 'image/jpeg',
            convertedFrom: null,
          })
        : buildBrowserPreview(buffer, mimeType, originalName),
    ]);

    const visionResult = apiKey
      ? await analyzeImageWithGemini(previewInfo.visionBuffer, previewInfo.visionMimeType, String(apiKey)).catch(
          (err) => {
            console.warn('[Vision fallback]', err.message);
            return { _error: err.message };
          }
        )
      : null;

    const vision = visionResult && !visionResult._error ? visionResult : null;
    const visionError = visionResult?._error || null;

    // Synthesize all clues (User Overrides > EXIF GPS/Date > AI Vision)
    const gpsVenue = forensics.matchedVenues?.[0] || null;
    const visionVenueObj = vision?.venue ? findVenueByName(vision.venue) : null;
    const manualVenueObj = hintVenue ? findVenueByName(hintVenue) : null;

    const resolvedVenueName = hintVenue || gpsVenue?.name || vision?.venue || '';
    const resolvedDate = hintDate || forensics.dateOnly || vision?.dateEstimate || '';

    const candidateLeagues = [];
    if (hintLeague && hintLeague !== 'auto') candidateLeagues.push(hintLeague);
    if (vision?.league) candidateLeagues.push(vision.league);
    if (gpsVenue?.leagues) candidateLeagues.push(...gpsVenue.leagues);
    if (visionVenueObj?.leagues) candidateLeagues.push(...visionVenueObj.leagues);
    if (manualVenueObj?.leagues) candidateLeagues.push(...manualVenueObj.leagues);

    const teamHints = [];
    if (hintTeam) teamHints.push(hintTeam);
    if (vision?.awayTeam) teamHints.push(vision.awayTeam);
    if (vision?.homeTeam) teamHints.push(vision.homeTeam);
    if (gpsVenue?.teams && !hintTeam && !vision?.homeTeam) {
      teamHints.push(...gpsVenue.teams.slice(0, 3));
    }

    const canAutoSearch = Boolean(resolvedDate || (resolvedVenueName && candidateLeagues.length > 0));
    let candidates = [];
    let game = null;
    let broadcasts = null;

    if (canAutoSearch) {
      candidates = await searchGames({
        date: resolvedDate || undefined,
        leagues: [...new Set(candidateLeagues)],
        venueName: resolvedVenueName,
        teamHints,
      });

      const best = candidates[0];
      // Auto-select top candidate if it has a strong match or we had an explicit date
      if (best && (best.matchScore >= 60 || resolvedDate)) {
        try {
          game = await getGameDetails(best.leagueKey, best.eventId);
          broadcasts = await findGameBroadcasts({
            awayTeam: game.teams.away.name,
            homeTeam: game.teams.home.name,
            awayShort: game.teams.away.shortName,
            homeShort: game.teams.home.shortName,
            dateISO: game.dateISO,
            leagueKey: game.leagueKey,
            leagueLabel: game.leagueLabel,
            sport: game.sport,
            gameNote: game.gameNote,
            status: game.status,
            broadcastNetworks: game.broadcastNetworks,
            photoTimestampISO: forensics.timestampISO,
            scoreboardHint: vision?.scoreboardState || null,
            seatingVantage: hintSeating || vision?.seatingVantage || '',
          });
        } catch (err) {
          console.error('[Game detail load failed]', err.message);
        }
      }
    }

    const needsClues = !game;

    res.json({
      photoPreview: previewInfo.previewDataUrl,
      forensics,
      vision,
      visionError,
      resolvedClues: {
        date: resolvedDate || null,
        venue: resolvedVenueName || null,
        leagues: [...new Set(candidateLeagues)],
        teamHints: [...new Set(teamHints)],
      },
      needsClues,
      candidates: candidates.slice(0, 12),
      game,
      broadcasts,
    });
  } catch (err) {
    console.error('[/api/analyze error]', err);
    res.status(500).json({ error: err.message || 'Failed to analyze sports game photo' });
  }
});

/**
 * Manual / Refinement search endpoint
 */
app.get('/api/search', async (req, res) => {
  try {
    const { date, league, team, venue } = req.query;
    const leagues = league && league !== 'all' && league !== 'auto' ? [String(league)] : [];
    const teamHints = team ? [String(team)] : [];

    const candidates = await searchGames({
      date: date ? String(date) : undefined,
      leagues,
      venueName: venue ? String(venue) : '',
      teamHints,
    });

    res.json({ candidates: candidates.slice(0, 20) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to search games' });
  }
});

/**
 * Load full game stats + broadcasts for a specific ESPN event
 */
app.get('/api/game/:league/:eventId', async (req, res) => {
  try {
    const { league, eventId } = req.params;
    const { photoTimestampISO, scoreboardHint, seatingVantage } = req.query;

    const game = await getGameDetails(league, eventId);
    const broadcasts = await findGameBroadcasts({
      awayTeam: game.teams.away.name,
      homeTeam: game.teams.home.name,
      awayShort: game.teams.away.shortName,
      homeShort: game.teams.home.shortName,
      dateISO: game.dateISO,
      leagueKey: game.leagueKey,
      leagueLabel: game.leagueLabel,
      sport: game.sport,
      gameNote: game.gameNote,
      status: game.status,
      broadcastNetworks: game.broadcastNetworks,
      photoTimestampISO: photoTimestampISO ? String(photoTimestampISO) : null,
      scoreboardHint: scoreboardHint ? String(scoreboardHint) : null,
      seatingVantage: seatingVantage ? String(seatingVantage) : '',
    });

    res.json({ game, broadcasts });
  } catch (err) {
    console.error('[/api/game error]', err);
    res.status(500).json({ error: err.message || 'Failed to load game details' });
  }
});

// Serve static assets in production
const distPath = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Geppy's Game Spotter API running at http://localhost:${PORT}`);
});
