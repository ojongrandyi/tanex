import React, { useEffect, useMemo } from 'react';
import { findRegion } from '../../data/countryPlaces';
import { useCountryPlaces } from './useCountryPlaces';

interface RegionSelectProps {
  /** ISO 3166-1 alpha-2 of the chosen country. */
  country: string;
  value: string;
  onChange: (region: string) => void;
  id?: string;
  className?: string;
  /** Text shown for "no region chosen". */
  emptyLabel?: string;
  /** Used only while the country has no region list: the plain text field. */
  listId?: string;
  maxLength?: number;
  upperCase?: boolean;
}

// Region menu for the chosen country. Where the country has region data it is a menu, so a region can
// never be mistyped or belong to another country; the typed value is matched to the menu and a value
// that does not belong to the country is cleared. Other countries keep a plain text field.
export const RegionSelect: React.FC<RegionSelectProps> = ({
  country, value, onChange, id, className = '', emptyLabel = '—', listId, maxLength = 60, upperCase
}) => {
  const data = useCountryPlaces(country);
  const regions = useMemo(
    () => (data ? [...data.regions].sort((a, b) => a.label.localeCompare(b.label, 'en')) : []),
    [data]
  );
  const menu = regions.length > 0;
  const match = data && value ? findRegion(data, value) : undefined;

  useEffect(() => {
    if (!menu || !value) return;
    if (!match) onChange('');
    else if (match.value !== value) onChange(match.value);
  }, [menu, value, match, onChange]);

  if (!menu) {
    return (
      <input
        id={id}
        type="text"
        list={listId}
        className={className}
        value={value}
        onChange={(e) => onChange(upperCase ? e.target.value.toUpperCase() : e.target.value)}
        maxLength={maxLength}
      />
    );
  }
  return (
    <select id={id} className={className} value={match ? match.value : ''} onChange={(e) => onChange(e.target.value)}>
      <option value="">{emptyLabel}</option>
      {regions.map((r) => <option key={r.code} value={r.value}>{r.label}</option>)}
    </select>
  );
};
