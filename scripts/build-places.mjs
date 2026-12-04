// Builds the worldwide town/region data used by the address forms (Public/data/places/<ISO>.json).
// Source: GeoNames (https://www.geonames.org), CC BY 4.0: cities5000.txt (every populated place with
// 5,000+ people) and admin1CodesASCII.txt (region names). Cameroon is skipped on purpose: it has its own
// curated list (src/data/cameroonPlaces.ts) that also covers every administrative seat.
//
// Usage: node scripts/build-places.mjs <folder holding cities5000.txt and admin1CodesASCII.txt>
// The raw GeoNames files are not kept in the repo; only the generated per-country files are.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) { console.error('Usage: node scripts/build-places.mjs <geonames folder>'); process.exit(1); }
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'Public', 'data', 'places');
const SKIP_COUNTRIES = new Set(['CM']);
const SKIP_FEATURES = new Set(['PPLW', 'PPLH', 'PPLQ']); // destroyed, historical, abandoned

const admin1 = new Map(); // "NG.11" -> "FCT"
for (const line of readFileSync(join(src, 'admin1CodesASCII.txt'), 'utf8').split('\n')) {
  const [key, , ascii] = line.split('\t');
  if (key && ascii) admin1.set(key, ascii.trim());
}

/** @type {Map<string, {regions: Map<string,{name:string, best?:any}>, rows:any[], zones:string[]}>} */
const byCountry = new Map();
const r4 = (n) => Math.round(parseFloat(n) * 1e4) / 1e4;

for (const line of readFileSync(join(src, 'cities5000.txt'), 'utf8').split('\n')) {
  if (!line) continue;
  const f = line.split('\t');
  const cc = f[8];
  if (!cc || SKIP_COUNTRIES.has(cc) || SKIP_FEATURES.has(f[7])) continue;
  let c = byCountry.get(cc);
  if (!c) byCountry.set(cc, (c = { regions: new Map(), rows: [], zones: [] }));
  c.rows.push({ name: f[1], ascii: f[2], code: f[10], lat: r4(f[4]), lng: r4(f[5]), pop: parseInt(f[14], 10) || 0, tz: f[17] });
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

let total = 0;
for (const [cc, c] of [...byCountry].sort()) {
  c.rows.sort((a, b) => b.pop - a.pop || a.name.localeCompare(b.name));
  // Every region GeoNames lists for the country, so the region menu is complete even where a region
  // has no 5,000+ town. The US stores the state code ("TX"); elsewhere the region name is the value.
  const regions = [];
  const regionIdx = new Map();
  for (const [key, name] of admin1) {
    if (!key.startsWith(`${cc}.`)) continue;
    const code = key.slice(cc.length + 1);
    regionIdx.set(code, regions.length);
    regions.push([code, name]);
  }
  const zones = [];
  const places = c.rows.map((p) => {
    let ri = regionIdx.get(p.code);
    if (ri === undefined) ri = -1;
    let zi = zones.indexOf(p.tz);
    if (zi < 0) { zones.push(p.tz); zi = zones.length - 1; }
    // The largest town of a region doubles as its fallback point (rows are sorted by population).
    if (ri >= 0 && regions[ri].length === 2) regions[ri].push(p.lat, p.lng);
    return [p.name, p.ascii === p.name ? '' : p.ascii, ri, p.lat, p.lng, zi];
  });
  const top = c.rows[0];
  const payload = { c: [top.lat, top.lng], r: regions, z: zones, p: places };
  writeFileSync(join(out, `${cc}.json`), JSON.stringify(payload));
  total += places.length;
}

const files = readdirSync(out);
const bytes = files.reduce((n, f) => n + statSync(join(out, f)).size, 0);
console.log(`${files.length} countries, ${total} places, ${(bytes / 1024 / 1024).toFixed(2)} MB`);
