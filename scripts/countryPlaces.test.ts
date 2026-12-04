import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findPlace, findRegion, parseCountryPlaces, primeCountryPlaces, searchPlaces, getLoadedCountryPlaces } from '../src/data/countryPlaces';
import { resolveAddress, resolveAddressPrecise } from '../src/services/geocodingService';

const dir = join(process.cwd(), 'Public', 'data', 'places');
const load = (cc: string) => parseCountryPlaces(cc, JSON.parse(readFileSync(join(dir, `${cc}.json`), 'utf8')));

test('places: every generated country file parses and is well formed', () => {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length > 200);
  for (const f of files) {
    const d = load(f.slice(0, 2));
    assert.ok(d.places.length > 0, f);
    assert.ok(Number.isFinite(d.center.lat) && Number.isFinite(d.center.lng), f);
    for (const p of d.places) {
      assert.ok(p.name && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180, `${f} ${p.name}`);
      if (p.region) assert.ok(d.regions.some((r) => r.value === p.region), `${f} ${p.name} region`);
    }
  }
});

test('places: Abuja resolves in the FCT, offline and exactly', () => {
  const ng = load('NG');
  primeCountryPlaces(ng);
  const abuja = findPlace(ng, 'abuja', 'FCT');
  assert.equal(abuja?.name, 'Abuja');
  assert.equal(abuja?.region, 'FCT');
  const geo = resolveAddress({ city: 'Abuja', region: 'FCT', countryCode: 'NG' });
  assert.ok(geo?.isExactCoordinate);
  assert.equal(geo?.countryCode, 'NG');
  assert.equal(geo?.timezone, 'Africa/Lagos');
  assert.equal(geo?.country, 'Nigeria');
});

test('places: a town found without a region is still placed, and the region menu is filled from the town', () => {
  const ng = load('NG');
  const lagos = searchPlaces(ng, 'lag', undefined, 5);
  assert.equal(lagos[0].name, 'Lagos');
  assert.ok(lagos[0].region);
  assert.equal(findRegion(ng, lagos[0].region)?.value, lagos[0].region);
});

test('places: region narrows suggestions but never hides the rest of the country', () => {
  const us = load('US');
  const inTx = searchPlaces(us, 'a', 'TX', 8);
  assert.ok(inTx.slice(0, 3).every((p) => p.region === 'TX'));
  assert.ok(findRegion(us, 'tx'));
  assert.equal(findRegion(us, 'Texas')?.value, 'TX');
  assert.equal(searchPlaces(us, '', 'TX', 3).every((p) => p.region === 'TX'), true);
});

test('places: accents, case and region-name suffixes match', () => {
  const fr = load('FR');
  assert.equal(findPlace(fr, 'MARSEILLE')?.name, 'Marseille');
  const ng = load('NG');
  assert.equal(findRegion(ng, 'rivers')?.value, 'Rivers State');
});

test('places: the Cameroon list is served through the same interface', () => {
  const cm = getLoadedCountryPlaces('CM')!;
  assert.ok(cm.regions.length === 10);
  assert.equal(findPlace(cm, 'Douala')?.region, 'Littoral');
});

test('places: a town nobody can place gets a flagged regional point instead of an error', async () => {
  primeCountryPlaces(load('GH'));
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => { throw new Error('offline'); }) as typeof fetch;
  try {
    const geo = await resolveAddressPrecise({ city: 'Nowheretownia', region: 'Ashanti', countryCode: 'GH' }, 'Ghana');
    assert.ok(geo, 'must not be null');
    assert.equal(geo!.countryCode, 'GH');
    assert.equal(geo!.isExactCoordinate, false);
    assert.equal(geo!.city, 'Nowheretownia');
  } finally { globalThis.fetch = realFetch; }
});
