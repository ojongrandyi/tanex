import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { searchPlaces, type CountryPlace } from '../../data/countryPlaces';
import { useCountryPlaces } from './useCountryPlaces';
import './FormControls.css';

interface PlaceInputProps {
  /** ISO 3166-1 alpha-2 of the chosen country. Suggestions exist where the country has town data; others get a plain input. */
  country: string;
  /** The region chosen in the form: its towns are suggested first. */
  region?: string;
  value: string;
  onChange: (city: string) => void;
  /** Called when a suggestion is picked, so the form can also fill the region. */
  onPick?: (place: CountryPlace) => void;
  id?: string;
  className?: string;
  placeholder?: string;
  /** Placeholder used instead once suggestions are available for the country. */
  pickPlaceholder?: string;
  required?: boolean;
  /** Shown when nothing matches; the typed text is still accepted. */
  emptyText?: string;
  /** Accessible name for the suggestion list. */
  listLabel?: string;
}

// City field with type-ahead for every country that has town data (ARIA combobox, same behaviour as CountrySelect):
// suggestions never block free text, so a village that is not listed still works and is placed by
// the live geocoder.
export const PlaceInput: React.FC<PlaceInputProps> = ({
  country, region, value, onChange, onPick, id, className = '', placeholder, pickPlaceholder, required, emptyText = 'No match: your text will be used as typed', listLabel = 'Towns'
}) => {
  const autoId = useId();
  const inputId = id || `place-${autoId}`;
  const listId = `${inputId}-list`;
  const data = useCountryPlaces(country);
  const enabled = !!data && data.places.length > 0;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const matches = useMemo(() => (data && enabled && open ? searchPlaces(data, value, region, 8) : []), [data, enabled, open, value, region]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (p: CountryPlace) => {
    onChange(p.name);
    // A town GeoNames lists without a region keeps the region the user already chose.
    onPick?.({ ...p, region: p.region || region || '' });
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!enabled) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((i) => Math.min(matches.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter' && open && matches[active]) { e.preventDefault(); choose(matches[active]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div className="tx-country-select">
      <input
        id={inputId}
        type="text"
        role={enabled ? 'combobox' : undefined}
        aria-expanded={enabled ? open : undefined}
        aria-controls={enabled ? listId : undefined}
        aria-autocomplete={enabled ? 'list' : undefined}
        aria-activedescendant={enabled && open && matches[active] ? `${listId}-${active}` : undefined}
        autoComplete="off"
        className={className}
        placeholder={enabled && pickPlaceholder ? pickPlaceholder : placeholder}
        required={required}
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => { setOpen(true); setActive(0); }}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
      />
      {enabled && open && (
        <ul id={listId} role="listbox" aria-label={listLabel} ref={listRef} className="tx-country-list">
          {matches.length === 0 && <li className="tx-country-empty">{emptyText}</li>}
          {matches.map((p, i) => (
            <li
              key={`${p.name}-${p.region}`}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={i === active}
              className={`tx-country-option ${i === active ? 'active' : ''}`}
              onMouseDown={(e) => { e.preventDefault(); choose(p); }}
              onMouseEnter={() => setActive(i)}
            >
              <span>{p.name}</span>
              <small>{p.region}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
