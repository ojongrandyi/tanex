// Worldwide towns and regions for the address forms and the geocoder. One file per country in
// Public/data/places/<ISO>.json, built by scripts/build-places.mjs from GeoNames (CC BY 4.0, towns
// with 5,000+ people) and fetched only when that country is chosen. Cameroon uses its own curated
// list (cameroonPlaces.ts). DOM-free apart from the optional fetch in loadCountryPlaces().
import { CAMEROON_PLACES, CAMEROON_REGIONS } from './cameroonPlaces.js';

export interface PlaceRegion {
  /** What the form stores: the state code for the U.S. ("TX"), the region name elsewhere. */
  value: string;
  /** What the menu shows. */
  label: string;
  /** Plain region name ("Texas"). */
  name: string;
  /** GeoNames admin code, used to match typed text ("FCT", "05"). */
  code: string;
  /** The region's largest town, used as a flagged fallback point. */
  lat?: number;
  lng?: number;
}

export interface CountryPlace {
  name: string;
  ascii: string;
  /** Region value (see PlaceRegion.value); '' when GeoNames lists none. */
  region: string;
  lat: number;
  lng: number;
  timezone?: string;
}

export interface CountryPlaces {
  code: string;
  /** Largest town of the country: the flagged fallback when nothing finer is known. */
  center: { lat: number; lng: number };
  regions: PlaceRegion[];
  places: CountryPlace[];
}

export const fold = (s: string): string => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

/** Turns one generated country file into a CountryPlaces. Pure, so tests can feed it from disk. */
export function parseCountryPlaces(code: string, raw: any): CountryPlaces {
  const cc = code.toUpperCase();
  const regions: PlaceRegion[] = (raw.r || []).map((r: any[]) => ({
    value: cc === 'US' ? r[0] : r[1],
    label: cc === 'US' ? `${r[0]} — ${r[1]}` : r[1],
    name: r[1],
    code: r[0],
    lat: r[2],
    lng: r[3]
  }));
  const zones: string[] = raw.z || [];
  const places: CountryPlace[] = (raw.p || []).map((p: any[]) => ({
    name: p[0],
    ascii: p[1] || p[0],
    region: p[2] >= 0 ? regions[p[2]].value : '',
    lat: p[3],
    lng: p[4],
    timezone: zones[p[5]]
  }));
  return { code: cc, center: { lat: raw.c[0], lng: raw.c[1] }, regions, places };
}

const CAMEROON_TZ = 'Africa/Douala';
function cameroon(): CountryPlaces {
  const places = CAMEROON_PLACES.map((p) => ({ name: p.name, ascii: p.ascii, region: p.region as string, lat: p.lat, lng: p.lng, timezone: CAMEROON_TZ }));
  const regions: PlaceRegion[] = CAMEROON_REGIONS.map((r) => {
    const top = CAMEROON_PLACES.find((p) => p.region === r);
    return { value: r, label: r, name: r, code: r, lat: top?.lat, lng: top?.lng };
  });
  return { code: 'CM', center: { lat: CAMEROON_PLACES[0].lat, lng: CAMEROON_PLACES[0].lng }, regions, places };
}

const cache = new Map<string, CountryPlaces | null>();
const pending = new Map<string, Promise<CountryPlaces | null>>();
cache.set('CM', cameroon());

/** The country's data when it has already been loaded (always true for CM), else undefined. */
export function getLoadedCountryPlaces(code: string | null | undefined): CountryPlaces | undefined {
  return cache.get((code || '').toUpperCase()) || undefined;
}

/** Adds data to the cache without fetching (tests and prefetching). */
export function primeCountryPlaces(data: CountryPlaces): void {
  cache.set(data.code, data);
}

/**
 * Loads a country's towns and regions once (cached). Resolves null when the country has no data
 * or the file can't be fetched (offline, server-side), so callers fall back to what they had.
 * A failed fetch is not cached, so the next call retries.
 */
export function loadCountryPlaces(code: string | null | undefined): Promise<CountryPlaces | null> {
  const cc = (code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return Promise.resolve(null);
  if (cache.has(cc)) return Promise.resolve(cache.get(cc) || null);
  if (typeof fetch !== 'function' || typeof window === 'undefined') return Promise.resolve(null);
  let job = pending.get(cc);
  if (!job) {
    job = fetch(`/data/places/${cc}.json`)
      .then(async (resp) => {
        if (resp.status === 404) { cache.set(cc, null); return null; } // country has no 5,000+ town
        if (!resp.ok) return null;
        const data = parseCountryPlaces(cc, await resp.json());
        cache.set(cc, data);
        return data;
      })
      .catch(() => null)
      .finally(() => { pending.delete(cc); });
    pending.set(cc, job);
  }
  return job;
}

/** The region a typed or stored value refers to: by value, label, GeoNames code or name, ignoring accents and case. */
export function findRegion(data: CountryPlaces, text: string | null | undefined): PlaceRegion | undefined {
  const q = fold(text || '');
  if (!q) return undefined;
  return data.regions.find((r) => fold(r.value) === q || fold(r.label) === q || fold(r.name) === q || fold(r.code) === q)
    || data.regions.find((r) => fold(r.value).replace(/ (state|province|region|department|prefecture|county)$/, '') === q.replace(/ (state|province|region|department|prefecture|county)$/, ''));
}

/**
 * Towns matching the typed text, accent-insensitive: names that start with it first, then names that
 * contain it; towns of the chosen region ahead of the rest of the country; largest first within each
 * group. Empty text lists the region's (or the country's) largest towns.
 */
export function searchPlaces(data: CountryPlaces, query: string, region?: string, limit = 8): CountryPlace[] {
  const q = fold(query);
  const regionValue = region ? findRegion(data, region)?.value : undefined;
  const groups: CountryPlace[][] = [[], [], [], []]; // in-region starts, in-region contains, other starts, other contains
  for (const p of data.places) {
    const inRegion = regionValue !== undefined && p.region === regionValue;
    let kind: number;
    if (!q) kind = inRegion ? 0 : regionValue === undefined ? 0 : -1;
    else {
      const n = fold(p.ascii);
      const m = fold(p.name);
      if (n.startsWith(q) || m.startsWith(q)) kind = 0;
      else if (n.includes(q) || m.includes(q)) kind = 1;
      else kind = -1;
      if (kind >= 0 && !inRegion) kind += 2;
    }
    if (kind >= 0) groups[kind].push(p);
    if (groups[0].length >= limit && !q) break;
  }
  return groups.flat().slice(0, limit);
}

/** The listed town with exactly this name (accents and case ignored), preferring the chosen region. */
export function findPlace(data: CountryPlaces, city: string, region?: string): CountryPlace | undefined {
  const key = fold(city);
  if (!key) return undefined;
  const regionValue = region ? findRegion(data, region)?.value : undefined;
  let any: CountryPlace | undefined;
  for (const p of data.places) {
    if (fold(p.name) !== key && fold(p.ascii) !== key) continue;
    if (regionValue === undefined || p.region === regionValue) return p;
    any = any || p;
  }
  // A region that was typed but names a different region than the only match is still the same town
  // when the caller gave no usable region; with a usable region that differs, treat it as unlisted.
  return regionValue === undefined ? any : undefined;
}
