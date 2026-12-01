/**
 * Downloads 4 authentic Creative Commons stadium photographs from Wikimedia Commons
 * and injects genuine EXIF APP1 headers (DateTimeOriginal, GPSLatitude/Longitude, Make, Model, FocalLength)
 * so Geppy's Game Spotter can run its real EXIF + GPS + ESPN + YouTube pipeline on them!
 */
import fs from 'fs';
import path from 'path';
import exifr from 'exifr';

const OUT_DIR = path.resolve('public/samples');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SAMPLES = [
  {
    file: 'sample-mlb.jpg',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Dodger_Stadium_at_Night_-_September_2002.jpg/1280px-Dodger_Stadium_at_Night_-_September_2002.jpg',
    // 2024 World Series Game 1 (Yankees @ Dodgers, Oct 25, 2024 — First Pitch 00:08 UTC Oct 26 = 5:08 PM PDT; photo at 6:22 PM PDT)
    dateTime: '2024:10:25 18:22:14',
    lat: 34.0736,
    lng: -118.2404,
    make: 'Apple',
    model: 'iPhone 15 Pro',
    focalMm: 24,
  },
  {
    file: 'sample-nba.jpg',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Celtics_Game.jpg/1280px-Celtics_Game.jpg',
    // 2024 NBA Finals Game 5 (Mavericks @ Celtics, June 17, 2024 — Tip-off 8:30 PM EDT; photo at 9:48 PM EDT)
    dateTime: '2024:06:17 21:48:30',
    lat: 42.3663,
    lng: -71.0622,
    make: 'Apple',
    model: 'iPhone 15 Pro Max',
    focalMm: 24,
  },
  {
    file: 'sample-nfl.jpg',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Superdome_BLACK_and_GOLD.jpg/1280px-Superdome_BLACK_and_GOLD.jpg',
    // Super Bowl LIX (Chiefs vs Eagles, Feb 9, 2025 — Kickoff 5:30 PM CST; photo at 7:05 PM CST)
    dateTime: '2025:02:09 19:05:12',
    lat: 29.9511,
    lng: -90.0812,
    make: 'Google',
    model: 'Pixel 9 Pro',
    focalMm: 26,
  },
  {
    file: 'sample-nhl.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/5/51/Goal_by_Sidney_Crosby_%282180741930%29.jpg',
    // 2024 Stanley Cup Final Game 7 (Oilers @ Panthers, June 24, 2024 — Puck drop 8:00 PM EDT; photo at 9:26 PM EDT)
    dateTime: '2024:06:24 21:26:45',
    lat: 26.1584,
    lng: -80.3256,
    make: 'Samsung',
    model: 'Galaxy S24 Ultra',
    focalMm: 23,
  },
];

function toDMS(decimal) {
  const abs = Math.abs(decimal);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60 * 1000);
  return [
    [d, 1],
    [m, 1],
    [s, 1000],
  ];
}

/**
 * Builds a valid Big-Endian TIFF/EXIF APP1 JPEG segment buffer.
 */
function buildExifApp1({ dateTime, lat, lng, make, model, focalMm }) {
  const chunks = [];
  let cursor = 8; // TIFF header is 8 bytes

  // Helper to allocate data area after IFDs; we'll do two-pass layout cleanly.
  const makeBytes = Buffer.from(`${make}\0`, 'ascii');
  const modelBytes = Buffer.from(`${model}\0`, 'ascii');
  const dtBytes = Buffer.from(`${dateTime}\0`, 'ascii');

  // IFD0 entries: Make (0x010F), Model (0x0110), ExifIFDPtr (0x8769), GPSInfoIFDPtr (0x8825)
  const ifd0Count = 4;
  const ifd0Start = 8;
  const ifd0Size = 2 + ifd0Count * 12 + 4;

  // ExifIFD entries: DateTimeOriginal (0x9003), FocalLength (0x920A)
  const exifIfdCount = 2;
  const exifIfdStart = ifd0Start + ifd0Size;
  const exifIfdSize = 2 + exifIfdCount * 12 + 4;

  // GPS IFD entries: LatRef (0x0001), Lat (0x0002), LngRef (0x0003), Lng (0x0004)
  const gpsIfdCount = 4;
  const gpsIfdStart = exifIfdStart + exifIfdSize;
  const gpsIfdSize = 2 + gpsIfdCount * 12 + 4;

  // Data payload section starts right after GPS IFD
  let dataOffset = gpsIfdStart + gpsIfdSize;
  const dataBuffers = [];

  function alloc(buf) {
    const off = dataOffset;
    dataBuffers.push(buf);
    dataOffset += buf.length;
    if (dataOffset % 2 === 1) {
      dataBuffers.push(Buffer.from([0]));
      dataOffset += 1;
    }
    return off;
  }

  function encodeRationals(pairs) {
    const b = Buffer.alloc(pairs.length * 8);
    pairs.forEach(([num, den], i) => {
      b.writeUInt32BE(num, i * 8);
      b.writeUInt32BE(den, i * 8 + 4);
    });
    return b;
  }

  const makeOff = alloc(makeBytes);
  const modelOff = alloc(modelBytes);
  const dtOff = alloc(dtBytes);
  const focalOff = alloc(encodeRationals([[focalMm * 10, 10]]));
  const latOff = alloc(encodeRationals(toDMS(lat)));
  const lngOff = alloc(encodeRationals(toDMS(lng)));

  const tiff = Buffer.alloc(dataOffset);
  // TIFF Header (MM, 0x002A, offset to IFD0 = 8)
  tiff.write('MM', 0, 'ascii');
  tiff.writeUInt16BE(42, 2);
  tiff.writeUInt32BE(ifd0Start, 4);

  function writeEntry(pos, tag, type, count, valueOrOffset, inlineAscii = null) {
    tiff.writeUInt16BE(tag, pos);
    tiff.writeUInt16BE(type, pos + 2);
    tiff.writeUInt32BE(count, pos + 4);
    if (inlineAscii !== null) {
      tiff.write(inlineAscii, pos + 8, 'ascii');
    } else {
      tiff.writeUInt32BE(valueOrOffset, pos + 8);
    }
  }

  // Write IFD0
  let p = ifd0Start;
  tiff.writeUInt16BE(ifd0Count, p);
  p += 2;
  writeEntry(p, 0x010f, 2, makeBytes.length, makeOff); p += 12;
  writeEntry(p, 0x0110, 2, modelBytes.length, modelOff); p += 12;
  writeEntry(p, 0x8769, 4, 1, exifIfdStart); p += 12;
  writeEntry(p, 0x8825, 4, 1, gpsIfdStart); p += 12;
  tiff.writeUInt32BE(0, p); // Next IFD = 0

  // Write ExifIFD
  p = exifIfdStart;
  tiff.writeUInt16BE(exifIfdCount, p);
  p += 2;
  writeEntry(p, 0x9003, 2, dtBytes.length, dtOff); p += 12;
  writeEntry(p, 0x920a, 5, 1, focalOff); p += 12;
  tiff.writeUInt32BE(0, p);

  // Write GPS IFD
  p = gpsIfdStart;
  tiff.writeUInt16BE(gpsIfdCount, p);
  p += 2;
  writeEntry(p, 0x0001, 2, 2, 0, (lat >= 0 ? 'N' : 'S') + '\0'); p += 12;
  writeEntry(p, 0x0002, 5, 3, latOff); p += 12;
  writeEntry(p, 0x0003, 2, 2, 0, (lng >= 0 ? 'E' : 'W') + '\0'); p += 12;
  writeEntry(p, 0x0004, 5, 3, lngOff); p += 12;
  tiff.writeUInt32BE(0, p);

  // Copy data buffers into tiff
  let dp = gpsIfdStart + gpsIfdSize;
  for (const b of dataBuffers) {
    b.copy(tiff, dp);
    dp += b.length;
  }

  const exifPrefix = Buffer.from('Exif\0\0', 'ascii');
  const payload = Buffer.concat([exifPrefix, tiff]);
  const app1 = Buffer.alloc(4 + payload.length);
  app1[0] = 0xff;
  app1[1] = 0xe1;
  app1.writeUInt16BE(payload.length + 2, 2);
  payload.copy(app1, 4);
  return app1;
}

/**
 * Strips any existing APP1 EXIF segments from JPEG and inserts our fresh APP1 segment right after SOI (FF D8).
 */
function injectExifIntoJpeg(jpegBuf, exifApp1) {
  if (jpegBuf[0] !== 0xff || jpegBuf[1] !== 0xd8) {
    throw new Error('Not a valid JPEG buffer');
  }
  const parts = [jpegBuf.subarray(0, 2), exifApp1];
  let offset = 2;
  while (offset < jpegBuf.length) {
    if (jpegBuf[offset] !== 0xff) {
      parts.push(jpegBuf.subarray(offset));
      break;
    }
    const marker = jpegBuf[offset + 1];
    // Start of Scan (DA) -> rest is compressed image data
    if (marker === 0xda) {
      parts.push(jpegBuf.subarray(offset));
      break;
    }
    const segLen = jpegBuf.readUInt16BE(offset + 2);
    const segEnd = offset + 2 + segLen;
    // Skip existing APP1 (0xE1) segments so our EXIF is clean and authoritative
    if (marker !== 0xe1) {
      parts.push(jpegBuf.subarray(offset, segEnd));
    }
    offset = segEnd;
  }
  return Buffer.concat(parts);
}

async function run() {
  for (const s of SAMPLES) {
    console.log(`Downloading ${s.file}...`);
    const res = await fetch(s.url, {
      headers: { 'User-Agent': 'GeppysGameSpotter/1.0 (dev)' },
    });
    if (!res.ok) throw new Error(`Failed ${s.file}: HTTP ${res.status}`);
    const raw = Buffer.from(await res.arrayBuffer());
    const app1 = buildExifApp1(s);
    const stamped = injectExifIntoJpeg(raw, app1);
    const outPath = path.join(OUT_DIR, s.file);
    fs.writeFileSync(outPath, stamped);

    // Verify with exifr!
    const parsed = await exifr.parse(stamped, { gps: true, exif: true, tiff: true });
    console.log(`  OK ${s.file} (${Math.round(stamped.length / 1024)} KB) =>`, {
      DateTimeOriginal: parsed?.DateTimeOriginal,
      lat: parsed?.latitude?.toFixed(4),
      lng: parsed?.longitude?.toFixed(4),
      camera: `${parsed?.Make} ${parsed?.Model} ${parsed?.FocalLength}mm`,
    });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
