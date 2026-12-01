/**
 * Live & Historical Professional Sports Game Data Service (ESPN Public API)
 */

export const LEAGUES = {
  mlb: { key: 'mlb', sport: 'baseball', league: 'mlb', label: 'MLB', fullName: 'Major League Baseball' },
  nba: { key: 'nba', sport: 'basketball', league: 'nba', label: 'NBA', fullName: 'National Basketball Association' },
  nfl: { key: 'nfl', sport: 'football', league: 'nfl', label: 'NFL', fullName: 'National Football League' },
  nhl: { key: 'nhl', sport: 'hockey', league: 'nhl', label: 'NHL', fullName: 'National Hockey League' },
  mls: { key: 'mls', sport: 'soccer', league: 'usa.1', label: 'MLS', fullName: 'Major League Soccer' },
  wnba: { key: 'wnba', sport: 'basketball', league: 'wnba', label: 'WNBA', fullName: 'Women\'s National Basketball Association' },
  'eng.1': { key: 'eng.1', sport: 'soccer', league: 'eng.1', label: 'Premier League', fullName: 'English Premier League' },
  'uefa.champions': { key: 'uefa.champions', sport: 'soccer', league: 'uefa.champions', label: 'UCL', fullName: 'UEFA Champions League' },
  ncaaf: { key: 'ncaaf', sport: 'football', league: 'college-football', label: 'NCAAF', fullName: 'College Football' },
  ncaab: { key: 'ncaab', sport: 'basketball', league: 'mens-college-basketball', label: 'NCAAB', fullName: 'Men\'s College Basketball' },
};

const ESPN_BASE = 'https://site.api.espn.com/apis/site/v2/sports';

function formatYYYYMMDD(dateObj) {
  const y = dateObj.getUTCFullYear();
  const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function parseDateInput(dateStr) {
  if (!dateStr) return null;
  const cleaned = String(dateStr).trim();
  const match = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0));
  }
  const d = new Date(cleaned);
  return Number.isNaN(d.getTime()) ? null : d;
}

function shiftDate(dateObj, days) {
  return new Date(dateObj.getTime() + days * 86400000);
}

async function fetchJson(url, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'GeppysGameSpotter/1.0',
      },
    });
    if (!res.ok) throw new Error(`ESPN HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function normalizeStr(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenMatchScore(haystack, needle) {
  if (!haystack || !needle) return 0;
  const h = normalizeStr(haystack);
  const n = normalizeStr(needle);
  if (!h || !n) return 0;
  if (h === n) return 100;
  if (h.includes(n) || n.includes(h)) return 80;
  const nTokens = n.split(' ').filter((t) => t.length >= 3);
  if (!nTokens.length) return 0;
  const hits = nTokens.filter((t) => h.includes(t)).length;
  return Math.round((hits / nTokens.length) * 70);
}

/**
 * Search ESPN scoreboards across candidate leagues & dates.
 */
export async function searchGames({ date, leagues = [], venueName = '', teamHints = [] }) {
  const baseDate = parseDateInput(date) || new Date();
  const leagueKeys = (leagues && leagues.length > 0 ? leagues : ['mlb', 'nba', 'nfl', 'nhl', 'mls', 'eng.1'])
    .map((k) => String(k).toLowerCase())
    .filter((k) => Boolean(LEAGUES[k]));

  const uniqueLeagues = [...new Set(leagueKeys.length ? leagueKeys : ['mlb', 'nba', 'nfl', 'nhl'])];

  // Check primary date, plus next day (evening US games often cross UTC midnight on ESPN)
  const dateStrings = [formatYYYYMMDD(baseDate)];
  if (date) {
    dateStrings.push(formatYYYYMMDD(shiftDate(baseDate, 1)));
    dateStrings.push(formatYYYYMMDD(shiftDate(baseDate, -1)));
  }

  const jobs = [];
  for (const lk of uniqueLeagues) {
    const cfg = LEAGUES[lk];
    for (const ds of dateStrings) {
      jobs.push(
        fetchJson(`${ESPN_BASE}/${cfg.sport}/${cfg.league}/scoreboard?dates=${ds}&limit=100`)
          .then((data) => ({ leagueKey: lk, cfg, dateStr: ds, events: data.events || [] }))
          .catch(() => ({ leagueKey: lk, cfg, dateStr: ds, events: [] }))
      );
    }
  }

  const results = await Promise.all(jobs);
  const seen = new Set();
  const candidates = [];

  for (const batch of results) {
    for (const ev of batch.events) {
      const uid = `${batch.leagueKey}:${ev.id}`;
      if (seen.has(uid)) continue;
      seen.add(uid);

      const comp = ev.competitions?.[0];
      if (!comp) continue;

      const home = comp.competitors?.find((c) => c.homeAway === 'home') || comp.competitors?.[0];
      const away = comp.competitors?.find((c) => c.homeAway === 'away') || comp.competitors?.[1];
      const evVenue = comp.venue?.fullName || '';
      const evCity = [comp.venue?.address?.city, comp.venue?.address?.state].filter(Boolean).join(', ');

      let score = 0;
      const matchReasons = [];

      // Date exactness
      const primaryDS = dateStrings[0];
      if (batch.dateStr === primaryDS) {
        score += 25;
      } else {
        // Evening US game stored as next UTC day
        const evTime = new Date(comp.date || ev.date);
        const diffHours = Math.abs(evTime.getTime() - baseDate.getTime()) / 3600000;
        if (diffHours <= 20) score += 18;
        else score += 4;
      }

      // Venue match
      if (venueName && evVenue) {
        const vScore = tokenMatchScore(evVenue, venueName);
        if (vScore >= 55) {
          score += 120 + Math.round(vScore * 0.4);
          matchReasons.push(`Venue match: ${evVenue}`);
        }
      }

      // Team matches
      const cleanHints = (teamHints || []).filter(Boolean);
      for (const hint of cleanHints) {
        const homeName = `${home?.team?.displayName || ''} ${home?.team?.shortDisplayName || ''} ${home?.team?.abbreviation || ''}`;
        const awayName = `${away?.team?.displayName || ''} ${away?.team?.shortDisplayName || ''} ${away?.team?.abbreviation || ''}`;
        const hMatch = tokenMatchScore(homeName, hint);
        const aMatch = tokenMatchScore(awayName, hint);
        const best = Math.max(hMatch, aMatch);
        if (best >= 55) {
          score += 75;
          matchReasons.push(`Team match: ${hint}`);
        }
      }

      // Boost big events / completed or live games slightly as tiebreaker
      const state = comp.status?.type?.state;
      if (state === 'in') score += 8;
      else if (state === 'post') score += 5;

      candidates.push({
        eventId: ev.id,
        leagueKey: batch.leagueKey,
        leagueLabel: batch.cfg.label,
        sport: batch.cfg.sport,
        name: ev.name,
        shortName: ev.shortName,
        dateISO: comp.date || ev.date,
        venue: evVenue,
        city: evCity,
        status: state === 'in' ? 'live' : state === 'post' ? 'final' : 'scheduled',
        statusDetail: comp.status?.type?.shortDetail || comp.status?.type?.description || '',
        note: comp.notes?.[0]?.headline || '',
        away: {
          name: away?.team?.displayName || 'Away',
          shortName: away?.team?.shortDisplayName || away?.team?.abbreviation || 'AWAY',
          abbreviation: away?.team?.abbreviation || '',
          logo: away?.team?.logo || '',
          score: away?.score ?? '',
          winner: Boolean(away?.winner),
          color: away?.team?.color ? `#${away.team.color}` : '#334155',
        },
        home: {
          name: home?.team?.displayName || 'Home',
          shortName: home?.team?.shortDisplayName || home?.team?.abbreviation || 'HOME',
          abbreviation: home?.team?.abbreviation || '',
          logo: home?.team?.logo || '',
          score: home?.score ?? '',
          winner: Boolean(home?.winner),
          color: home?.team?.color ? `#${home.team.color}` : '#1e293b',
        },
        matchScore: score,
        matchReasons: [...new Set(matchReasons)],
      });
    }
  }

  candidates.sort((a, b) => b.matchScore - a.matchScore);
  return candidates;
}

function parseNumericStat(val) {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  if (s.includes('%')) {
    const n = parseFloat(s.replace('%', ''));
    return Number.isNaN(n) ? null : n;
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  if (/^\d+-\d+$/.test(s)) {
    const [made, att] = s.split('-').map(Number);
    return att > 0 ? Math.round((made / att) * 1000) / 10 : made;
  }
  if (/^\d+:\d+$/.test(s)) {
    const [m, sec] = s.split(':').map(Number);
    return m * 60 + sec;
  }
  return null;
}

function formatTeamStats(boxTeams, awayId, homeId) {
  if (!Array.isArray(boxTeams) || boxTeams.length < 2) return [];
  const awayTeamBox = boxTeams.find((t) => String(t.team?.id) === String(awayId)) || boxTeams[0];
  const homeTeamBox = boxTeams.find((t) => String(t.team?.id) === String(homeId)) || boxTeams[1];

  const awayStats = awayTeamBox?.statistics || [];
  const homeStats = homeTeamBox?.statistics || [];
  const homeMap = new Map();
  for (const st of homeStats) {
    homeMap.set(st.name || st.label, st);
  }

  const rows = [];
  for (const st of awayStats) {
    const key = st.name || st.label;
    const hSt = homeMap.get(key);
    if (!hSt) continue;
    const label = st.label || st.abbreviation || st.name;
    if (!label) continue;
    rows.push({
      key,
      label,
      awayValue: st.displayValue ?? '—',
      homeValue: hSt.displayValue ?? '—',
      awayNumeric: parseNumericStat(st.displayValue),
      homeNumeric: parseNumericStat(hSt.displayValue),
    });
  }
  return rows.slice(0, 14);
}

function formatPlayerBoxScore(boxPlayers, rosters) {
  const result = [];

  if (Array.isArray(boxPlayers) && boxPlayers.length > 0) {
    for (const teamBlock of boxPlayers) {
      const teamName = teamBlock.team?.displayName || 'Team';
      const teamAbbr = teamBlock.team?.abbreviation || '';
      const teamLogo = teamBlock.team?.logo || '';
      const teamColor = teamBlock.team?.color ? `#${teamBlock.team.color}` : '#3b82f6';
      const groups = [];

      for (const statGroup of teamBlock.statistics || []) {
        const labels = statGroup.labels || statGroup.names || [];
        const athletes = (statGroup.athletes || [])
          .filter((a) => a.athlete && Array.isArray(a.stats) && a.stats.length > 0)
          .slice(0, 20)
          .map((a) => ({
            id: a.athlete.id,
            name: a.athlete.displayName || a.athlete.shortName || 'Player',
            shortName: a.athlete.shortName || a.athlete.displayName || 'Player',
            jersey: a.athlete.jersey || '',
            position: a.athlete.position?.abbreviation || '',
            headshot: a.athlete.headshot?.href || '',
            starter: Boolean(a.starter),
            stats: a.stats,
          }));

        if (athletes.length > 0) {
          const rawTitle = statGroup.name || statGroup.type || 'Players';
          const title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
          groups.push({
            title,
            labels: labels.slice(0, 10),
            athletes: athletes.map((a) => ({ ...a, stats: a.stats.slice(0, 10) })),
          });
        }
      }

      if (groups.length > 0) {
        result.push({ teamName, teamAbbr, teamLogo, teamColor, groups });
      }
    }
  } else if (Array.isArray(rosters) && rosters.length > 0) {
    // Soccer rosters fallback
    for (const r of rosters) {
      const teamName = r.team?.displayName || 'Team';
      const teamAbbr = r.team?.abbreviation || '';
      const teamLogo = r.team?.logo || '';
      const teamColor = r.team?.color ? `#${r.team.color}` : '#3b82f6';
      const athletes = (r.roster || []).slice(0, 16).map((p) => {
        const statsMap = {};
        for (const s of p.stats || []) statsMap[s.abbreviation || s.name] = s.displayValue;
        return {
          id: p.athlete?.id,
          name: p.athlete?.displayName || 'Player',
          shortName: p.athlete?.shortName || p.athlete?.displayName || 'Player',
          jersey: p.jersey || '',
          position: p.position?.abbreviation || '',
          headshot: '',
          starter: Boolean(p.starter),
          stats: [
            statsMap.G ?? '0',
            statsMap.A ?? '0',
            statsMap.SH ?? '0',
            statsMap.ST ?? '0',
            statsMap.FC ?? '0',
          ],
        };
      });
      if (athletes.length > 0) {
        result.push({
          teamName,
          teamAbbr,
          teamLogo,
          teamColor,
          groups: [{ title: 'Squad Stats', labels: ['G', 'A', 'SH', 'SOT', 'FC'], athletes }],
        });
      }
    }
  }

  return result;
}

function formatLeaders(summary, awayTeam, homeTeam) {
  const leadersOut = [];

  if (Array.isArray(summary.leaders) && summary.leaders.length > 0) {
    for (const teamLeaderBlock of summary.leaders) {
      const tName = teamLeaderBlock.team?.displayName || '';
      const tAbbr = teamLeaderBlock.team?.abbreviation || '';
      const tColor = teamLeaderBlock.team?.color ? `#${teamLeaderBlock.team.color}` : '#3b82f6';
      for (const cat of (teamLeaderBlock.leaders || []).slice(0, 3)) {
        const top = cat.leaders?.[0];
        if (!top?.athlete) continue;
        leadersOut.push({
          category: cat.displayName || cat.name || 'Leader',
          teamName: tName,
          teamAbbr: tAbbr,
          teamColor: tColor,
          playerName: top.athlete.displayName || top.athlete.shortName,
          position: top.athlete.position?.abbreviation || '',
          headshot: top.athlete.headshot?.href || '',
          displayValue: top.displayValue || '',
        });
      }
    }
  }

  // MLB fallback: pick top batter & top pitcher from boxscore.players if summary.leaders is absent
  if (leadersOut.length === 0 && Array.isArray(summary.boxscore?.players)) {
    for (const tb of summary.boxscore.players) {
      const tName = tb.team?.displayName || '';
      const tAbbr = tb.team?.abbreviation || '';
      const tColor = tb.team?.color ? `#${tb.team.color}` : '#3b82f6';
      for (const grp of tb.statistics || []) {
        const labels = grp.labels || [];
        const isBatting = (grp.type || grp.name || '').toLowerCase().includes('bat');
        const athletes = (grp.athletes || []).filter((a) => a.athlete && a.stats?.length);
        if (!athletes.length) continue;

        let best = athletes[0];
        if (isBatting) {
          const rbiIdx = labels.indexOf('RBI');
          const hIdx = labels.indexOf('H');
          const hrIdx = labels.indexOf('HR');
          best = [...athletes].sort((a, b) => {
            const scoreA = (Number(a.stats[hrIdx]) || 0) * 4 + (Number(a.stats[rbiIdx]) || 0) * 2 + (Number(a.stats[hIdx]) || 0);
            const scoreB = (Number(b.stats[hrIdx]) || 0) * 4 + (Number(b.stats[rbiIdx]) || 0) * 2 + (Number(b.stats[hIdx]) || 0);
            return scoreB - scoreA;
          })[0];
          const abIdx = labels.indexOf('AB');
          const summaryStr = `${best.stats[hIdx] || 0}-${best.stats[abIdx] || 0}, ${best.stats[hrIdx] || 0} HR, ${best.stats[rbiIdx] || 0} RBI`;
          leadersOut.push({
            category: 'Top Hitter',
            teamName: tName,
            teamAbbr: tAbbr,
            teamColor: tColor,
            playerName: best.athlete.displayName,
            position: best.athlete.position?.abbreviation || '',
            headshot: best.athlete.headshot?.href || '',
            displayValue: summaryStr,
          });
        } else {
          const ipIdx = labels.indexOf('IP');
          const kIdx = labels.indexOf('K');
          const erIdx = labels.indexOf('ER');
          best = [...athletes].sort((a, b) => (parseFloat(b.stats[ipIdx]) || 0) - (parseFloat(a.stats[ipIdx]) || 0))[0];
          const summaryStr = `${best.stats[ipIdx] || 0} IP, ${best.stats[erIdx] || 0} ER, ${best.stats[kIdx] || 0} K`;
          leadersOut.push({
            category: 'Starting Pitcher',
            teamName: tName,
            teamAbbr: tAbbr,
            teamColor: tColor,
            playerName: best.athlete.displayName,
            position: 'P',
            headshot: best.athlete.headshot?.href || '',
            displayValue: summaryStr,
          });
        }
      }
    }
  }

  return leadersOut.slice(0, 6);
}

function formatScoringPlays(summary, leagueKey) {
  const plays = [];

  if (Array.isArray(summary.scoringPlays) && summary.scoringPlays.length > 0) {
    for (const p of summary.scoringPlays) {
      plays.push({
        period: p.period?.number ? `Q${p.period.number}` : p.period?.displayValue || '',
        clock: p.clock?.displayValue || '',
        teamAbbr: p.team?.abbreviation || '',
        teamLogo: p.team?.logo || '',
        awayScore: p.awayScore,
        homeScore: p.homeScore,
        text: p.text || '',
        type: p.scoringType?.displayName || p.type?.text || 'Score',
      });
    }
  } else if (Array.isArray(summary.keyEvents) && summary.keyEvents.length > 0) {
    for (const p of summary.keyEvents) {
      if (!p.text && !p.shortText) continue;
      plays.push({
        period: p.period?.number ? `H${p.period.number}` : '',
        clock: p.clock?.displayValue || '',
        teamAbbr: p.team?.abbreviation || '',
        teamLogo: p.team?.logo || '',
        awayScore: p.awayScore,
        homeScore: p.homeScore,
        text: p.text || p.shortText || '',
        type: p.type?.text || 'Key Event',
      });
    }
  } else if (Array.isArray(summary.plays) && summary.plays.length > 0) {
    const scoringOnly = summary.plays.filter((p) => p.scoringPlay);
    const list = scoringOnly.length > 0 ? scoringOnly : summary.plays.slice(-15);
    for (const p of list.slice(0, 25)) {
      const pPrefix = leagueKey === 'mlb' ? `${p.period?.type === 'Top' ? 'Top' : p.period?.type === 'Bottom' ? 'Bot' : 'Inn'} ${p.period?.number || ''}` : `P${p.period?.number || ''}`;
      plays.push({
        period: pPrefix.trim(),
        clock: p.clock?.displayValue || '',
        teamAbbr: p.team?.abbreviation || '',
        teamLogo: '',
        awayScore: p.awayScore,
        homeScore: p.homeScore,
        text: p.text || '',
        type: p.type?.text || 'Scoring Play',
      });
    }
  }

  return plays.slice(0, 25);
}

/**
 * Fetch full game summary, stats, box score, scoring plays, and broadcast info from ESPN.
 */
export async function getGameDetails(leagueKey, eventId) {
  const cfg = LEAGUES[leagueKey] || LEAGUES.mlb;
  const summary = await fetchJson(`${ESPN_BASE}/${cfg.sport}/${cfg.league}/summary?event=${eventId}`, 12000);

  const comp = summary.header?.competitions?.[0] || {};
  const competitors = comp.competitors || [];
  const homeRaw = competitors.find((c) => c.homeAway === 'home') || competitors[0] || {};
  const awayRaw = competitors.find((c) => c.homeAway === 'away') || competitors[1] || {};

  const mapTeam = (raw) => {
    const t = raw.team || {};
    const recordObj = (raw.record || []).find((r) => r.type === 'total') || raw.record?.[0];
    return {
      id: t.id || '',
      name: t.displayName || t.name || 'Team',
      shortName: t.shortDisplayName || t.name || '',
      location: t.location || '',
      abbreviation: t.abbreviation || '',
      logo: t.logos?.[0]?.href || t.logo || '',
      color: t.color ? `#${t.color}` : '#2563eb',
      alternateColor: t.alternateColor ? `#${t.alternateColor}` : '#0f172a',
      score: raw.score !== undefined ? String(raw.score) : '0',
      winner: Boolean(raw.winner),
      record: recordObj?.displayValue || recordObj?.summary || '',
      linescores: (raw.linescores || []).map((ls, idx) => ({
        period: idx + 1,
        value: ls.displayValue ?? ls.value ?? '-',
      })),
      hits: raw.hits,
      errors: raw.errors,
    };
  };

  const away = mapTeam(awayRaw);
  const home = mapTeam(homeRaw);

  // Determine winner if ESPN didn't explicitly flag winner on a final game
  const statusState = comp.status?.type?.state || 'post';
  const status = statusState === 'in' ? 'live' : statusState === 'post' ? 'final' : 'scheduled';
  if (status === 'final' && !away.winner && !home.winner) {
    const aNum = Number(away.score);
    const hNum = Number(home.score);
    if (!Number.isNaN(aNum) && !Number.isNaN(hNum) && aNum !== hNum) {
      if (aNum > hNum) away.winner = true;
      else home.winner = true;
    }
  }

  const BROADCAST_ALIAS = {
    ERADM: 'ESPN Radio',
    ERAD: 'ESPN Radio',
    ESPN2: 'ESPN2',
  };
  const broadcastsRaw = comp.broadcasts || summary.broadcasts || [];
  const broadcastNetworks = [];
  for (const b of broadcastsRaw) {
    const rawName = b.media?.shortName || b.names?.[0] || b.station;
    const name = rawName ? BROADCAST_ALIAS[rawName] || rawName : null;
    if (name && !broadcastNetworks.some((x) => x.name === name)) {
      broadcastNetworks.push({
        name,
        type: b.type?.shortName || 'TV',
        market: b.market?.type || 'National',
      });
    }
  }

  const venue = summary.gameInfo?.venue || {};
  const weather = summary.gameInfo?.weather || null;

  const teamStats = formatTeamStats(summary.boxscore?.teams, away.id, home.id);
  const playerBoxScore = formatPlayerBoxScore(summary.boxscore?.players, summary.rosters);
  const leaders = formatLeaders(summary, away, home);
  const scoringPlays = formatScoringPlays(summary, leagueKey);

  const espnVideos = (summary.videos || []).slice(0, 6).map((v) => ({
    id: v.id,
    title: v.headline || v.title || 'Game Clip',
    description: v.description || '',
    thumbnail: v.thumbnail || '',
    durationSeconds: v.duration || 0,
    url: v.links?.web?.href || v.links?.source?.href || '',
  }));

  return {
    eventId: String(eventId),
    leagueKey: cfg.key,
    leagueLabel: cfg.label,
    leagueFullName: cfg.fullName,
    sport: cfg.sport,
    name: `${away.name} at ${home.name}`,
    shortName: `${away.abbreviation} @ ${home.abbreviation}`,
    dateISO: comp.date || summary.header?.competitions?.[0]?.date || '',
    status,
    statusDetail: comp.status?.type?.shortDetail || comp.status?.type?.detail || '',
    gameNote: summary.header?.gameNote || comp.notes?.[0]?.headline || summary.notes?.[0]?.headline || '',
    venue: {
      name: venue.fullName || 'Unknown Venue',
      city: [venue.address?.city, venue.address?.state, venue.address?.country].filter(Boolean).join(', '),
      attendance: summary.gameInfo?.attendance || null,
      capacity: venue.capacity || null,
      weather: weather
        ? `${weather.temperature ? `${weather.temperature}°F` : ''} ${weather.displayValue || ''}`.trim()
        : null,
    },
    broadcastNetworks,
    teams: { away, home },
    winner: away.winner ? away : home.winner ? home : null,
    teamStats,
    leaders,
    playerBoxScore,
    scoringPlays,
    recap: summary.article
      ? {
          headline: summary.article.headline || '',
          description: summary.article.description || '',
          url: summary.article.links?.web?.href || '',
        }
      : null,
    espnVideos,
  };
}
