import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAddress, resolveLocation } from '../src/services/geocodingService';
import { CAMEROON_PLACES } from '../src/data/cameroonPlaces';

test('cameroon: towns resolve offline and exactly', () => {
  assert.ok(CAMEROON_PLACES.length > 100);
  for (const city of ['Douala', 'douala ', 'Buea', 'Limbe', 'Kumba', 'Bamenda', 'Yaoundé', 'Yaounde', 'Bafoussam']) {
    const geo = resolveAddress({ city, countryCode: 'CM' });
    assert.ok(geo && geo.isExactCoordinate, city);
    assert.equal(geo!.countryCode, 'CM');
    assert.equal(geo!.timezone, 'Africa/Douala');
  }
  assert.equal(resolveAddress({ city: 'Douala', countryCode: 'cm' })?.city, 'Douala');
  assert.equal(resolveLocation('Kumba, Cameroon')?.countryCode, 'CM');
  assert.equal(resolveLocation('Buea, CM')?.state, 'CM');
});

test('cameroon: other countries are not affected', () => {
  assert.equal(resolveAddress({ city: 'Douala', countryCode: 'NG' })?.isExactCoordinate === true, false);
  assert.equal(resolveAddress({ city: 'Lagos', countryCode: 'NG' }) === null, true);
});

test('cameroon: type-ahead search is accent-insensitive, prefix first, never empty for blank text', async () => {
  const { searchCameroonPlaces } = await import('../src/data/cameroonPlaces');
  assert.equal(searchCameroonPlaces('bue')[0].name, 'Buea');
  assert.equal(searchCameroonPlaces('yaounde')[0].name, 'Yaoundé');
  assert.equal(searchCameroonPlaces('')[0].name, 'Douala');
  assert.equal(searchCameroonPlaces('zzzzqq').length, 0);
  assert.ok(searchCameroonPlaces('ba', 5).length <= 5);
});
