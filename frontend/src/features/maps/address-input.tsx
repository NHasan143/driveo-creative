"use client";

import { MapPin } from "lucide-react";
import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { CITY_CENTRES, CITY_REGIONS } from "./cities";
import { hasGoogleMaps, loadGoogleMaps } from "./google-maps";

interface Suggestion {
  id: string;
  main: string;
  secondary: string;
  text: string;
}

interface AddressInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value: string;
  onValueChange: (value: string) => void;
  locale: string;
  /** Booking city: suggestions near it come first. */
  city?: string;
  /** Read out with the suggestion list, e.g. "Suggested addresses". */
  suggestionsLabel: string;
}

const MIN_LENGTH = 3;
const DEBOUNCE_MS = 250;
const BIAS_RADIUS_METERS = 50_000;

/**
 * The same text input as before, plus address suggestions from Google Places as the
 * customer types (Places API (New)). Typing freely still works: a suggestion only
 * fills in the full address. Without a Maps key it is a plain input.
 */
export function AddressInput({
  value,
  onValueChange,
  locale,
  city,
  suggestionsLabel,
  className,
  id,
  ...inputProps
}: AddressInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listId = `${inputId}-suggestions`;
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const tokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  // Text that needs no suggestions: what was filled in at the start, or just picked from the list.
  const pickedRef = useRef<string | null>(value);
  const enabled = hasGoogleMaps();

  useEffect(() => {
    const input = value.trim();
    if (!enabled || input.length < MIN_LENGTH || pickedRef.current === value) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const maps = await loadGoogleMaps(locale);
        const { AutocompleteSuggestion, AutocompleteSessionToken } = await maps.importLibrary("places");
        tokenRef.current ??= new AutocompleteSessionToken();
        const centre = city ? CITY_CENTRES[city] : undefined;
        const { suggestions: found } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input,
          sessionToken: tokenRef.current,
          language: locale,
          ...(city && CITY_REGIONS[city] && { region: CITY_REGIONS[city] }),
          ...(centre && { locationBias: { center: centre, radius: BIAS_RADIUS_METERS } }),
        });
        if (cancelled) return;
        setSuggestions(
          found.flatMap((suggestion) => {
            const place = suggestion.placePrediction;
            if (!place) return [];
            return [
              {
                id: place.placeId,
                main: place.mainText?.text ?? place.text.text,
                secondary: place.secondaryText?.text ?? "",
                text: place.text.text,
              },
            ];
          }),
        );
        setActive(-1);
      } catch {
        if (!cancelled) setSuggestions([]); // Suggestions are a help; the input still works.
      }
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, enabled, locale, city]);

  function pick(suggestion: Suggestion) {
    const text = suggestion.text.slice(0, 300);
    pickedRef.current = text;
    tokenRef.current = null; // A pick ends the billing session.
    onValueChange(text);
    setOpen(false);
    setSuggestions([]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => (current + step + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      pick(suggestions[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  const expanded = open && suggestions.length > 0;

  return (
    <div className="relative">
      <input
        {...inputProps}
        id={inputId}
        className={className}
        value={value}
        autoComplete="off"
        role={enabled ? "combobox" : undefined}
        aria-autocomplete={enabled ? "list" : undefined}
        aria-expanded={enabled ? expanded : undefined}
        aria-controls={enabled ? listId : undefined}
        aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(event) => {
          pickedRef.current = null;
          onValueChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {enabled && (
        <ul
          id={listId}
          role="listbox"
          aria-label={suggestionsLabel}
          hidden={!expanded}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-xl border border-border bg-card py-1 text-card-foreground shadow-[0_16px_40px_rgba(0,0,0,0.12)]"
        >
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              // Keep focus in the input, so the list doesn't close before the pick.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(suggestion)}
              onMouseEnter={() => setActive(index)}
              className={cn(
                "flex cursor-pointer items-start gap-3 px-4 py-2.5 text-sm",
                index === active && "bg-muted",
              )}
            >
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0">
                <span className="block truncate font-medium">{suggestion.main}</span>
                {suggestion.secondary && (
                  <span className="block truncate text-xs text-muted-foreground">{suggestion.secondary}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
