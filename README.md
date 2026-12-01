# Geppy's Game Spotter

Upload a photograph you took at a professional sports game to identify **who was playing**, **who won**, **full ESPN team & player stats**, and **live / full-game TV broadcasts** so you can scrub directly to your moment and spot yourself in the stands.

## Features

- **Photo Forensics (EXIF GPS + Timestamp)**: Automatically extracts capture timestamp, GPS coordinates, and camera metadata from smartphone photos (JPG, PNG, WebP, HEIC) and locks onto 150+ pro stadiums across MLB, NBA, NFL, NHL, MLS, WNBA, and Premier League.
- **Optional AI Vision (Gemini 2.5 Flash)**: Add a free Gemini API key in `.env` (`GEMINI_API_KEY`) or via the in-app **AI Vision Setup** modal to visually identify stadiums, jerseys, live scoreboards, and your seating vantage point even when EXIF metadata has been stripped.
- **Live & Historical ESPN Game Data**: Pulls official scores, winner badges, inning/quarter/period linescores, team comparison bars, standout performers, full player box scores, scoring timelines, and game recaps.
- **Broadcast & Crowd Spotter**: Discovers real YouTube full-game broadcasts, live streams, condensed games, and official network/league streaming archives. Calculates an estimated broadcast timestamp from your photo's capture time vs. game start, offers quick jump controls (`-10m` to `+10m`), sport-specific broadcast camera spotting tips, and a persistent **"I Spotted Myself!"** timestamp log.
- **4 Real-EXIF Sample Stadium Photos**: Test the full end-to-end EXIF + GPS + ESPN + Broadcast pipeline in one click.

## Getting Started

```bash
npm install
npm run dev
```

- Web UI: `http://localhost:5173` (or next available Vite port)
- API Server: `http://localhost:3001`

### Production Build

```bash
npm run build
npm start
```
