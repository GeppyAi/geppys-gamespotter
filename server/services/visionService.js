/**
 * Optional Gemini Vision Service
 * Inspects uploaded stadium photographs to identify sport, league, venue, teams,
 * visible scoreboard state, approximate date/event, and seating vantage point.
 */

const VISION_PROMPT = `You are a professional sports photo analyst for an app called "Geppy's Game Spotter".
Inspect this photograph taken at a professional sporting event and extract every visual clue you can see.

Return ONLY valid JSON matching this exact schema:
{
  "sport": "baseball" | "basketball" | "football" | "hockey" | "soccer" | "other",
  "league": "mlb" | "nba" | "nfl" | "nhl" | "mls" | "wnba" | "eng.1" | "uefa.champions" | "ncaaf" | "ncaab" | null,
  "venue": "Stadium or arena name if recognizable, else null",
  "homeTeam": "Full team name of home team if identifiable, else null",
  "awayTeam": "Full team name of away team if identifiable, else null",
  "teamColorsSeen": ["array of primary jersey/crowd colors visible"],
  "dateEstimate": "YYYY-MM-DD if exact date or event is clearly identifiable from signage/scoreboard, else null",
  "seasonYear": 2024,
  "eventContext": "e.g. 'World Series', 'NBA Finals', 'Super Bowl', 'Regular Season', or null",
  "scoreboardState": "Visible score, inning/quarter/period, or game clock if readable, else null",
  "seatingVantage": "e.g. 'Lower Bowl Third Base Line', 'Behind Home Plate', 'Lower Corner', 'Behind the Glass', 'Upper Sideline'",
  "cameraVisibility": "Very High" | "High" | "Medium" | "Low",
  "cameraTip": "One concise sentence explaining which broadcast camera angle would most likely capture a fan sitting in this exact spot.",
  "visualClues": ["3 to 5 concise bullet strings describing specific visual evidence seen in the photo"],
  "confidence": 0.0
}

Be honest — if you cannot read the exact date or teams, set those fields to null rather than guessing wildly.`;

export async function analyzeImageWithGemini(buffer, mimeType, apiKey) {
  if (!apiKey) return null;

  const base64Data = buffer.toString('base64');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    contents: [
      {
        parts: [
          { text: VISION_PROMPT },
          {
            inline_data: {
              mime_type: mimeType || 'image/jpeg',
              data: base64Data,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.15,
      responseMimeType: 'application/json',
    },
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini Vision HTTP ${res.status}: ${errText.slice(0, 180)}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleaned);
  } finally {
    clearTimeout(timer);
  }
}
