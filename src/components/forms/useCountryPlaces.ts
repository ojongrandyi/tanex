import { useEffect, useState } from 'react';
import { getLoadedCountryPlaces, loadCountryPlaces, type CountryPlaces } from '../../data/countryPlaces';

/**
 * The towns and regions of a country, or null while they load or when the country has none
 * (forms then keep plain text fields). Loaded once per country and cached for the session.
 */
export function useCountryPlaces(country: string): CountryPlaces | null {
  const cc = (country || '').toUpperCase();
  const [, refresh] = useState(0);
  const data = getLoadedCountryPlaces(cc) || null;
  useEffect(() => {
    if (!cc || getLoadedCountryPlaces(cc)) return;
    let live = true;
    loadCountryPlaces(cc).then((d) => { if (live && d) refresh((n) => n + 1); });
    return () => { live = false; };
  }, [cc]);
  return data;
}
