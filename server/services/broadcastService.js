/**
 * Broadcast & Replay Discovery Service
 * Finds real YouTube full-game broadcasts, live streams, condensed replays, and highlights,
 * computes estimated photo-to-broadcast timestamp offsets, and builds camera spotting advice.
 */

function parseDurationToSeconds(text) {
  if (!text) return 0;
  const parts = String(text)
    .trim()
    .split(':')
    .map((n) => parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

export function formatSecondsToHMS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

async function searchYouTube(query, maxResults = 10) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const match = html.match(/var ytInitialData = (\{.*?\});<\/script>/);
    if (!match) return [];

    const data = JSON.parse(match[1]);
    const sections =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];

    const videos = [];
    for (const sec of sections) {
      const items = sec?.itemSectionRenderer?.contents || [];
      for (const item of items) {
        const vr = item.videoRenderer;
        if (!vr?.videoId) continue;

        const title = vr.title?.runs?.map((r) => r.text).join('') || '';
        const channel = vr.ownerText?.runs?.[0]?.text || 'YouTube';
        const lengthText = vr.lengthText?.simpleText || '';
        const isLive =
          !lengthText &&
          (vr.badges?.some((b) => (b.metadataBadgeRenderer?.label || '').toLowerCase().includes('live')) ||
            vr.thumbnailOverlays?.some((o) => o.thumbnailOverlayTimeStatusRenderer?.style === 'LIVE'));

        const durationSeconds = parseDurationToSeconds(lengthText);
        const viewCountText = vr.viewCountText?.simpleText || vr.shortViewCountText?.simpleText || '';
        const publishedText = vr.publishedTimeText?.simpleText || '';
        const snippet =
          vr.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map((r) => r.text).join('') || '';
        const thumbnail =
          vr.thumbnail?.thumbnails?.[vr.thumbnail.thumbnails.length - 1]?.url ||
          `https://i.ytimg.com/vi/${vr.videoId}/hqdefault.jpg`;

        videos.push({
          videoId: vr.videoId,
          title,
          snippet,
          channel,
          durationText: isLive ? 'LIVE' : lengthText || '—',
          durationSeconds,
          isLive: Boolean(isLive),
          viewCountText,
          publishedText,
          thumbnail,
          url: `https://www.youtube.com/watch?v=${vr.videoId}`,
        });

        if (videos.length >= maxResults) return videos;
      }
    }
    return videos;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];
const MONTH_SHORTS = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
];

function getLocalGameDateParts(dateISO, leagueKey) {
  const d = dateISO ? new Date(dateISO) : new Date();
  const isEuropean = leagueKey === 'eng.1' || leagueKey === 'uefa.champions';
  const timeZone = isEuropean ? 'Europe/London' : 'America/New_York';

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(d);

  const monthNum = Number(parts.find((p) => p.type === 'month')?.value || 1);
  const dayNum = Number(parts.find((p) => p.type === 'day')?.value || 1);
  const yearNum = Number(parts.find((p) => p.type === 'year')?.value || d.getUTCFullYear());
  const monthName = new Intl.DateTimeFormat('en-US', { timeZone, month: 'long' }).format(d);
  const yearStr = String(yearNum);
  const shortYear = yearStr.slice(-2);

  return {
    monthNum,
    monthName,
    dayNum,
    yearNum,
    yearStr,
    shortYear,
    gameDateLabel: `${monthName} ${dayNum}, ${yearStr}`,
  };
}

/**
 * Checks whether a video title + description snippet explicitly matches the exact game date
 * or explicitly contradicts it (different year, different month/day, or different playoff game).
 */
function evaluateVideoDateMatch(title, snippet, dateInfo, gameNote) {
  const t = String(title || '').toLowerCase();
  const combined = `${t} ${String(snippet || '').toLowerCase()}`;
  const { monthNum, monthName, dayNum, yearStr, shortYear } = dateInfo;

  let hasWrongYear = false;
  let hasExactYear = false;
  let hasExactMonthDay = false;
  let hasConflictingMonthDay = false;
  let hasUniqueEventMatch = false;
  let hasWrongEventNum = false;

  // 1. Check 4-digit years in title (title is authoritative for wrong year)
  const titleYears = [...t.matchAll(/\b((?:19|20)\d{2})\b/g)].map((m) => m[1]);
  const allYears = [...combined.matchAll(/\b((?:19|20)\d{2})\b/g)].map((m) => m[1]);
  if (allYears.includes(yearStr)) hasExactYear = true;
  if (titleYears.length > 0 && !titleYears.includes(yearStr)) {
    hasWrongYear = true;
  }

  // 2. Check written month + day (e.g. "Oct 25", "October 25", "25 Oct")
  const mFull = monthName.toLowerCase();
  const mShort = MONTH_SHORTS[monthNum - 1];
  const exactWrittenA = new RegExp(`\\b(?:${mFull}|${mShort})\\.?\\s+0?${dayNum}(?:st|nd|rd|th)?\\b`, 'i');
  const exactWrittenB = new RegExp(`\\b0?${dayNum}(?:st|nd|rd|th)?\\s+(?:of\\s+)?(?:${mFull}|${mShort})\\b`, 'i');
  if (exactWrittenA.test(combined) || exactWrittenB.test(combined)) {
    hasExactMonthDay = true;
  }

  // Check numeric dates: M/D/YYYY, M-D-YYYY, M.D.YY, YYYY-MM-DD
  const mm = String(monthNum).padStart(2, '0');
  const dd = String(dayNum).padStart(2, '0');
  const exactNumericUS = new RegExp(`\\b0?${monthNum}[\\/\\-\\.]0?${dayNum}[\\/\\-\\.](?:${yearStr}|${shortYear})\\b`);
  const exactNumericISO = new RegExp(`\\b${yearStr}[\\/\\-\\.]${mm}[\\/\\-\\.]${dd}\\b`);
  const exactNumericMD = new RegExp(`(?:^|[\\s(\\[|])0?${monthNum}[\\/\\-]0?${dayNum}(?:$|[\\s)\\]|,])`);
  if (exactNumericUS.test(combined) || exactNumericISO.test(combined) || exactNumericMD.test(t)) {
    hasExactMonthDay = true;
    if (exactNumericUS.test(combined) || exactNumericISO.test(combined)) {
      hasExactYear = true;
    }
  }

  // Detect conflicting written month+day in TITLE (e.g., title says "July 14" when game was "May 4")
  const anyWrittenDates = [
    ...t.matchAll(/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+0?(\d{1,2})\b/gi),
  ];
  if (anyWrittenDates.length > 0 && !hasExactMonthDay) {
    for (const m of anyWrittenDates) {
      const foundMonthStr = m[1].toLowerCase().replace(/^sept$/, 'sep');
      const foundMonthIdx =
        MONTH_NAMES.indexOf(foundMonthStr) !== -1
          ? MONTH_NAMES.indexOf(foundMonthStr) + 1
          : MONTH_SHORTS.indexOf(foundMonthStr.slice(0, 3)) + 1;
      const foundDay = Number(m[2]);
      if (foundDay >= 1 && foundDay <= 31 && (foundMonthIdx !== monthNum || Math.abs(foundDay - dayNum) > 1)) {
        hasConflictingMonthDay = true;
      }
    }
  }

  // Detect conflicting numeric US dates in TITLE (e.g. 5/18/2024 vs 5/14/2024)
  const anyNumericUS = [...t.matchAll(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.]((?:19|20)?\d{2})\b/g)];
  if (anyNumericUS.length > 0 && !hasExactMonthDay) {
    for (const m of anyNumericUS) {
      const fM = Number(m[1]);
      const fD = Number(m[2]);
      const fY = m[3].length === 2 ? `20${m[3]}` : m[3];
      if (fM >= 1 && fM <= 12 && fD >= 1 && fD <= 31) {
        if (fY !== yearStr || fM !== monthNum || Math.abs(fD - dayNum) > 1) {
          hasConflictingMonthDay = true;
        }
      }
    }
  }

  // 3. Unique Championship / Playoff Series Game check (e.g. "World Series Game 1" + 2024, "Super Bowl LIX")
  if (gameNote) {
    const noteLower = gameNote.toLowerCase();
    const gameNumMatch = noteLower.match(/game\s+(\d+)/);
    if (gameNumMatch) {
      const targetNum = gameNumMatch[1];
      const titleGameNums = [...t.matchAll(/game\s+(\d+)/g)].map((m) => m[1]);
      if (titleGameNums.includes(targetNum)) {
        const isMajorSeries =
          (noteLower.includes('world series') && (t.includes('world series') || t.includes('ws '))) ||
          (noteLower.includes('nba finals') && (t.includes('nba finals') || t.includes('nbafinals'))) ||
          (noteLower.includes('stanley cup') && t.includes('stanley cup')) ||
          (noteLower.includes('conference') && t.includes('game ' + targetNum));
        if (isMajorSeries && !hasWrongYear && !hasConflictingMonthDay) {
          hasUniqueEventMatch = true;
        }
      } else if (titleGameNums.length > 0) {
        hasWrongEventNum = true;
      }
    }

    const sbMatch = noteLower.match(/super bowl\s+([ivxlc]+)/);
    if (sbMatch) {
      const targetRoman = sbMatch[1];
      const titleRomans = [...t.matchAll(/super bowl\s+([ivxlc]+)/g)].map((m) => m[1]);
      if (titleRomans.includes(targetRoman)) {
        hasUniqueEventMatch = true;
      } else if (titleRomans.length > 0) {
        hasWrongEventNum = true;
      }
    }
  }

  // Final verdict
  if (hasWrongYear || hasConflictingMonthDay || hasWrongEventNum) {
    return { status: 'wrong_date', hasExactMonthDay, hasExactYear, hasUniqueEventMatch };
  }

  if ((hasExactMonthDay && !hasWrongYear) || hasUniqueEventMatch) {
    return { status: 'exact', hasExactMonthDay, hasExactYear, hasUniqueEventMatch };
  }

  return { status: 'unverified', hasExactMonthDay, hasExactYear, hasUniqueEventMatch };
}

function classifyAndScoreVideo(video, { awayShort, homeShort, dateInfo, gameNote }) {
  const t = video.title.toLowerCase();
  const c = video.channel.toLowerCase();
  const awayToken = (awayShort || '').toLowerCase().split(' ').pop();
  const homeToken = (homeShort || '').toLowerCase().split(' ').pop();

  let relevance = 0;
  const matchesAway = Boolean(awayToken && t.includes(awayToken));
  const matchesHome = Boolean(homeToken && t.includes(homeToken));
  if (matchesAway) relevance += 30;
  if (matchesHome) relevance += 30;

  const dateEval = evaluateVideoDateMatch(video.title, video.snippet, dateInfo, gameNote);

  if (dateEval.status === 'exact') {
    relevance += 65;
  } else if (dateEval.status === 'wrong_date') {
    relevance -= 120;
  } else if (dateEval.hasExactYear) {
    relevance += 12;
  }

  // Boost official league/network channels
  const officialChannels = [
    'mlb',
    'nba',
    'nfl',
    'nhl',
    'espn',
    'fox sports',
    'cbs sports',
    'nbc sports',
    'mls',
    'premier league',
    'tnt',
    'bleacher report',
    'sportsnet',
  ];
  const isOfficial = officialChannels.some((oc) => c === oc || c.includes(oc));
  if (isOfficial) relevance += 18;

  const isHighlightTitle =
    t.includes('highlight') || t.includes('mini-movie') || t.includes('rewind') || t.includes('recap');

  let category = 'highlights';
  if (video.isLive) {
    category = 'live';
    relevance += 40;
  } else if (
    !isHighlightTitle &&
    (video.durationSeconds >= 2400 ||
      (video.durationSeconds >= 1500 &&
        (t.includes('full game') ||
          t.includes('full broadcast') ||
          t.includes('full match') ||
          t.includes('full replay'))))
  ) {
    category = 'full_broadcast';
    relevance += 35;
  } else if (
    video.durationSeconds >= 660 ||
    t.includes('condensed') ||
    t.includes('extended highlights') ||
    t.includes('every play')
  ) {
    category = 'condensed';
    relevance += 15;
  }

  // Penalize irrelevant video-game simulations
  if (
    t.includes('2k') ||
    t.includes('madden') ||
    t.includes('the show') ||
    t.includes('nhl 2') ||
    t.includes('ea fc') ||
    t.includes('fifa') ||
    t.includes('gameplay') ||
    t.includes('cpu vs cpu') ||
    t.includes('simulation')
  ) {
    relevance -= 120;
  }

  return {
    ...video,
    category,
    isOfficial,
    dateMatchStatus: dateEval.status,
    matchesBothTeams: matchesAway && matchesHome,
    relevance,
  };
}

/**
 * Estimate where in the broadcast video the uploaded photo was taken.
 */
function estimatePhotoBroadcastOffset(photoTimestampISO, gameStartISO, sport, scoreboardHint) {
  // 1. If we have exact EXIF timestamp AND ESPN game start time
  if (photoTimestampISO && gameStartISO) {
    const gameStart = new Date(gameStartISO);
    const photoDate = new Date(photoTimestampISO);
    if (!Number.isNaN(gameStart.getTime()) && !Number.isNaN(photoDate.getTime())) {
      // EXIF DateTimeOriginal often lacks timezone and gets parsed as UTC or local;
      // Find the timezone shift (whole hours between -10 and +10) that puts photo within [-45m, +4.5h] of game start
      let rawDiffMin = (photoDate.getTime() - gameStart.getTime()) / 60000;
      if (rawDiffMin < -45 || rawDiffMin > 300) {
        // Test common US/EU integer hour offsets to align local camera clock with UTC game start
        let bestDiff = null;
        for (let tz = -8; tz <= 8; tz++) {
          const adjusted = rawDiffMin - tz * 60;
          if (adjusted >= -20 && adjusted <= 240) {
            if (bestDiff === null || Math.abs(adjusted - 75) < Math.abs(bestDiff - 75)) {
              bestDiff = adjusted;
            }
          }
        }
        if (bestDiff !== null) rawDiffMin = bestDiff;
      }

      if (rawDiffMin >= -30 && rawDiffMin <= 270) {
        const clampedMin = Math.max(0, Math.round(rawDiffMin));
        // Full YouTube broadcasts typically trim commercial breaks (~75% of real elapsed time)
        const estimatedBroadcastSeconds = Math.round(clampedMin * 60 * 0.78);
        return {
          available: true,
          source: 'EXIF Photo Timestamp vs. Game Start',
          elapsedGameMinutes: clampedMin,
          estimatedBroadcastSeconds,
          estimatedBroadcastLabel: formatSecondsToHMS(estimatedBroadcastSeconds),
          windowStartSeconds: Math.max(0, estimatedBroadcastSeconds - 300),
          windowEndSeconds: estimatedBroadcastSeconds + 300,
          explanation:
            clampedMin === 0
              ? 'Photo was snapped right around pregame / opening introductions — check the first 10 minutes of the broadcast!'
              : `Photo was taken ~${clampedMin} min after game start. Accounting for broadcast commercial trims, scan around ${formatSecondsToHMS(estimatedBroadcastSeconds)} (±5 min) in the full-game broadcast.`,
        };
      }
    }
  }

  // 2. Fallback: parse scoreboard period hint from AI Vision (e.g. "Q3", "Top 6th", "2nd Period")
  if (scoreboardHint) {
    const h = String(scoreboardHint).toLowerCase();
    let frac = null;
    const innMatch = h.match(/(\d)(st|nd|rd|th)?\s*inn/) || h.match(/(top|bot|bottom)\s*(\d)/);
    if (innMatch) {
      const inn = Number(innMatch[1] || innMatch[2]);
      if (inn >= 1 && inn <= 12) frac = Math.min(0.95, (inn - 0.5) / 9);
    }
    const qMatch = h.match(/(?:q|quarter)\s*(\d)|(\d)(st|nd|rd|th)\s*(?:q|quarter)/);
    if (qMatch) {
      const q = Number(qMatch[1] || qMatch[2]);
      if (q >= 1 && q <= 4) frac = (q - 0.5) / 4;
    }
    const pMatch = h.match(/(?:p|period)\s*(\d)|(\d)(st|nd|rd)\s*(?:p|period)/);
    if (pMatch) {
      const p = Number(pMatch[1] || pMatch[2]);
      if (p >= 1 && p <= 3) frac = (p - 0.5) / 3;
    }
    if (frac !== null) {
      const typicalDurationSec = sport === 'football' ? 9000 : sport === 'baseball' ? 8400 : 7200;
      const estSec = Math.round(typicalDurationSec * frac);
      return {
        available: true,
        source: `AI Scoreboard Reading (${scoreboardHint})`,
        elapsedGameMinutes: Math.round(estSec / 60),
        estimatedBroadcastSeconds: estSec,
        estimatedBroadcastLabel: formatSecondsToHMS(estSec),
        windowStartSeconds: Math.max(0, estSec - 360),
        windowEndSeconds: estSec + 360,
        explanation: `Scoreboard clue "${scoreboardHint}" places this photo roughly ${Math.round(frac * 100)}% through the game (~${formatSecondsToHMS(estSec)} in a full broadcast).`,
      };
    }
  }

  return {
    available: false,
    source: null,
    elapsedGameMinutes: null,
    estimatedBroadcastSeconds: 0,
    estimatedBroadcastLabel: '0:00',
    windowStartSeconds: 0,
    windowEndSeconds: 600,
    explanation: 'No exact capture timestamp was found in the photo metadata — scrub the full game broadcast by inning/quarter or scoring plays below!',
  };
}

function buildStreamingPlatforms(leagueKey, broadcastNetworks = [], awayName = '', homeName = '', status = 'final', gameDateLabel = '') {
  const q = encodeURIComponent(`${awayName} vs ${homeName} ${gameDateLabel}`.trim());
  const platforms = [];

  if (leagueKey === 'mlb') {
    platforms.push({ name: 'MLB.tv Full Game Archive', type: 'Official League Replay', url: 'https://www.mlb.com/live-stream-games', badge: 'Full Broadcast' });
  } else if (leagueKey === 'nba') {
    platforms.push({ name: 'NBA League Pass', type: 'Official League Replay', url: 'https://www.nba.com/watch/league-pass-stream', badge: 'Full Broadcast' });
  } else if (leagueKey === 'nfl') {
    platforms.push({ name: 'NFL+ Full & Condensed Replays', type: 'Official League Replay', url: 'https://www.nfl.com/plus/', badge: 'All-22 & Broadcast' });
  } else if (leagueKey === 'nhl') {
    platforms.push({ name: 'ESPN+ NHL On-Demand', type: 'Official League Replay', url: 'https://www.espn.com/espnplus/catalog/_/category/nhl', badge: 'Full Broadcast' });
  } else if (leagueKey === 'mls') {
    platforms.push({ name: 'Apple TV MLS Season Pass', type: 'Official League Replay', url: 'https://tv.apple.com/sporting-event', badge: 'Full Match' });
  } else if (leagueKey === 'eng.1') {
    platforms.push({ name: 'Peacock Premier League Replays', type: 'Official Broadcast Archive', url: 'https://www.peacocktv.com/sports/premier-league', badge: 'Full Match' });
  }

  for (const net of broadcastNetworks.slice(0, 2)) {
    const n = net.name.toLowerCase();
    if (n.includes('espn') || n.includes('abc')) {
      platforms.push({ name: `${net.name} Watch`, type: status === 'live' ? 'Live TV Broadcast' : 'Original Broadcaster', url: 'https://www.espn.com/watch/', badge: status === 'live' ? 'LIVE' : 'Network' });
    } else if (n.includes('fox') || n.includes('fs1')) {
      platforms.push({ name: `${net.name} Sports`, type: status === 'live' ? 'Live TV Broadcast' : 'Original Broadcaster', url: 'https://www.foxsports.com/live', badge: status === 'live' ? 'LIVE' : 'Network' });
    } else if (n.includes('cbs') || n.includes('paramount')) {
      platforms.push({ name: 'CBS Sports / Paramount+', type: status === 'live' ? 'Live TV Broadcast' : 'Original Broadcaster', url: 'https://www.cbssports.com/live/', badge: status === 'live' ? 'LIVE' : 'Network' });
    } else if (n.includes('nbc') || n.includes('peacock')) {
      platforms.push({ name: 'NBC Sports / Peacock', type: status === 'live' ? 'Live TV Broadcast' : 'Original Broadcaster', url: 'https://www.nbcsports.com/watch', badge: status === 'live' ? 'LIVE' : 'Network' });
    } else if (n.includes('tnt') || n.includes('tbs')) {
      platforms.push({ name: `${net.name} / Max Sports`, type: status === 'live' ? 'Live TV Broadcast' : 'Original Broadcaster', url: 'https://www.tntdrama.com/sports', badge: status === 'live' ? 'LIVE' : 'Network' });
    }
  }

  platforms.push({
    name: 'YouTube Full Game Search',
    type: 'Broadcast & Fan Footage',
    url: `https://www.youtube.com/results?search_query=${q}+full+game`,
    badge: 'Free Search',
  });

  return platforms;
}

export function getCameraSpottingGuide(sport, seatingVantage = '') {
  const v = (seatingVantage || '').toLowerCase();

  const guidesBySport = {
    baseball: [
      {
        zone: 'Behind Home Plate / Lower Infield',
        visibility: 'Very High',
        cameras: 'Center-field pitcher/batter camera (on screen ~60% of the broadcast)',
        bestMoments: 'Every pitch! Pause right as the pitcher winds up or after foul balls.',
      },
      {
        zone: '1st / 3rd Base Line & Dugout Sections',
        visibility: 'High',
        cameras: 'High-home camera, dugout isolation cams, and foul-ball tracking pans',
        bestMoments: 'Runners rounding bases, dugout reactions after hits, and 7th-inning stretch cutaways.',
      },
      {
        zone: 'Outfield Pavilions / Bleachers',
        visibility: 'Medium-High',
        cameras: 'Home-run tracking cameras and outfield wall replay angles',
        bestMoments: 'Check every home run, deep fly ball, and inning-change crowd b-roll.',
      },
      {
        zone: 'Upper Deck / Terrace Level',
        visibility: 'Low-Medium',
        cameras: 'Wide stadium establishing shots coming back from commercial breaks',
        bestMoments: 'First 5 seconds returning from commercial breaks and big rally towel shots.',
      },
    ],
    basketball: [
      {
        zone: 'Courtside / Lower Sideline (Opposite Bench)',
        visibility: 'Very High',
        cameras: 'Main elevated midcourt broadcast camera (faces opposite sideline all game)',
        bestMoments: 'Visible continuously on live half-court sets — check fast breaks and timeouts.',
      },
      {
        zone: 'Behind the Basket / Baseline Lower Bowl',
        visibility: 'Very High',
        cameras: 'Free-throw camera, baseline low-angle cam, and slam-dunk slow-motion replays',
        bestMoments: 'Every free throw attempt, corner 3-pointers, and inbound passes under the hoop.',
      },
      {
        zone: 'Lower Bowl Corners',
        visibility: 'High',
        cameras: 'Corner 3-point pans and crowd celebration cutaways',
        bestMoments: 'Corner three-point shots, timeout jumbotron cutaways, and final 2 minutes.',
      },
      {
        zone: 'Upper Bowl / Balcony',
        visibility: 'Low-Medium',
        cameras: 'Arena wide establishing shots and intro hype montages',
        bestMoments: 'Tip-off intro, halftime return, and late-game standing ovations.',
      },
    ],
    football: [
      {
        zone: 'Lower Sideline (50-Yard to 20-Yard Line)',
        visibility: 'High',
        cameras: 'SkyCam, sideline handheld steadicams, and coach reaction shots',
        bestMoments: 'Sideline catches, first-down chains, and shots of coaches/players on the bench.',
      },
      {
        zone: 'End Zone Lower Sections',
        visibility: 'Very High',
        cameras: 'End-zone pylon cams, field-goal/extra-point straight-on angle, touchdown celebrations',
        bestMoments: 'Every field goal, extra point, and red-zone touchdown in your end zone!',
      },
      {
        zone: 'Club / Mid-Level & Upper Deck',
        visibility: 'Medium',
        cameras: 'Blimp/overhead wide angles and broadcast bumper crowd pans',
        bestMoments: 'Commercial return bumpers, 3rd-down noise meters, and post-touchdown wide shots.',
      },
    ],
    hockey: [
      {
        zone: 'Lower Bowl Behind the Glass (Sides)',
        visibility: 'Very High',
        cameras: 'Main center-ice broadcast camera and boards-level slow-mo replay cams',
        bestMoments: 'Visible during live play along the far boards, hits, and penalty box cutaways.',
      },
      {
        zone: 'Behind the Goal / Attack Zone Ends',
        visibility: 'Very High',
        cameras: 'Overhead goal cam, behind-net netcam, and goal celebration crowd shots',
        bestMoments: 'Every goal scored at your end, power-play setups, and goalie saves.',
      },
      {
        zone: 'Upper Bowl',
        visibility: 'Low-Medium',
        cameras: 'Wide arena establishing shots before faceoffs & period starts',
        bestMoments: 'National anthem, start of periods, and waving rally towels during stoppages.',
      },
    ],
    soccer: [
      {
        zone: 'Lower Sideline (Opposite Main TV Gantry)',
        visibility: 'High',
        cameras: 'Main tactical wide camera and touchline throw-in closeups',
        bestMoments: 'Throw-ins, substitutions, and counter-attacks down the far touchline.',
      },
      {
        zone: 'Behind the Goal / Supporters Section',
        visibility: 'Very High',
        cameras: 'Penalty-kick angle, corner-kick cams, and goal-celebration steadicam',
        bestMoments: 'Every shot on target, corner kick, and goal celebration at your end.',
      },
    ],
  };

  const zones = guidesBySport[sport] || guidesBySport.basketball;
  let recommendedIndex = 0;
  if (v) {
    const idx = zones.findIndex((z) =>
      z.zone
        .toLowerCase()
        .split(/[\s/]+/)
        .some((tok) => tok.length > 3 && v.includes(tok))
    );
    if (idx >= 0) recommendedIndex = idx;
  }

  return {
    detectedVantage: seatingVantage || null,
    recommendedIndex,
    zones,
  };
}

/**
 * Find broadcasts, full game replays, highlights, estimated photo timestamp, and camera spotting tips.
 */
export async function findGameBroadcasts({
  awayTeam,
  homeTeam,
  awayShort,
  homeShort,
  dateISO,
  leagueKey,
  leagueLabel,
  sport,
  gameNote,
  status,
  broadcastNetworks,
  photoTimestampISO,
  scoreboardHint,
  seatingVantage,
}) {
  const dateInfo = getLocalGameDateParts(dateISO, leagueKey);
  const { monthName, dayNum, yearStr, gameDateLabel } = dateInfo;

  const shortMatchup = `${awayShort || awayTeam} vs ${homeShort || homeTeam}`;
  const noteTag = gameNote && gameNote.length < 56 ? gameNote.replace(/[-–]/g, ' ').replace(/\s+/g, ' ').trim() : '';

  const exactSearchQuery = `${shortMatchup} ${monthName} ${dayNum} ${yearStr} full game`;
  const exactSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(exactSearchQuery)}`;

  const queries = [
    status === 'live'
      ? `${shortMatchup} live stream broadcast ${leagueLabel}`
      : `${shortMatchup} ${noteTag || `${monthName} ${dayNum}`} ${yearStr} full game broadcast`.replace(/\s+/g, ' ').trim(),
    `${shortMatchup} ${monthName} ${dayNum} ${yearStr} ${leagueLabel} full game highlights`.replace(/\s+/g, ' ').trim(),
  ];

  const [batch1, batch2] = await Promise.all([searchYouTube(queries[0], 10), searchYouTube(queries[1], 10)]);

  const map = new Map();
  for (const v of [...batch1, ...batch2]) {
    if (!map.has(v.videoId)) {
      map.set(
        v.videoId,
        classifyAndScoreVideo(v, {
          awayShort: awayShort || awayTeam,
          homeShort: homeShort || homeTeam,
          dateInfo,
          gameNote,
        })
      );
    }
  }

  const catBonus = { live: 50, full_broadcast: 28, condensed: 12, highlights: 0 };
  const sortVideos = (list) =>
    [...list].sort(
      (a, b) => b.relevance + (catBonus[b.category] || 0) - (a.relevance + (catBonus[a.category] || 0))
    );

  // Separate verified exact-date videos from unverified same-matchup videos (never keep wrong_date or video games)
  const exactVideos = sortVideos(
    [...map.values()].filter((v) => v.dateMatchStatus === 'exact' && v.relevance >= 30)
  ).slice(0, 12);

  const unverifiedVideos = sortVideos(
    [...map.values()].filter(
      (v) => v.dateMatchStatus === 'unverified' && v.matchesBothTeams && v.relevance >= 40
    )
  ).slice(0, 6);

  const hasExactDateBroadcast = exactVideos.some(
    (v) => v.category === 'full_broadcast' || v.category === 'live'
  );
  const hasExactDateHighlights = exactVideos.some(
    (v) => v.category === 'condensed' || v.category === 'highlights'
  );

  let verificationStatus = 'no_exact_date_found';
  let verificationMessage = `No broadcasts or highlights on YouTube could be verified for ${shortMatchup} on ${gameDateLabel}. Full regular-season games are usually hosted on official league archives instead of YouTube.`;

  if (hasExactDateBroadcast) {
    verificationStatus = 'exact_full_broadcast';
    verificationMessage = `Found verified full-game broadcast(s) for ${shortMatchup} on ${gameDateLabel}.`;
  } else if (hasExactDateHighlights) {
    verificationStatus = 'exact_highlights_only';
    verificationMessage = `Found highlights/condensed video verified for ${gameDateLabel}, but no uncut full-game broadcast was found on YouTube for this exact date. Try the official league archive links below for the full TV broadcast.`;
  }

  // Only show verified exact-date videos in the primary list; keep unverified videos separate so users are never misled
  const finalVideos = exactVideos;

  const estimatedOffset = estimatePhotoBroadcastOffset(photoTimestampISO, dateISO, sport, scoreboardHint);
  const streamingPlatforms = buildStreamingPlatforms(
    leagueKey,
    broadcastNetworks,
    awayTeam,
    homeTeam,
    status,
    gameDateLabel
  );
  const cameraSpotting = getCameraSpottingGuide(sport, seatingVantage);

  return {
    videos: finalVideos,
    unverifiedVideos,
    dateVerification: {
      gameDateLabel,
      status: verificationStatus,
      hasExactDateBroadcast,
      hasExactDateHighlights,
      exactDateCount: exactVideos.length,
      unverifiedCount: unverifiedVideos.length,
      exactSearchQuery,
      exactSearchUrl,
      message: verificationMessage,
    },
    counts: {
      live: finalVideos.filter((v) => v.category === 'live').length,
      fullBroadcast: finalVideos.filter((v) => v.category === 'full_broadcast').length,
      condensed: finalVideos.filter((v) => v.category === 'condensed').length,
      highlights: finalVideos.filter((v) => v.category === 'highlights').length,
    },
    estimatedOffset,
    streamingPlatforms,
    cameraSpotting,
  };
}
