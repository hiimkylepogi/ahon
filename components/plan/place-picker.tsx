"use client";

import { useState } from "react";
import { PLACE_TYPES, typeLabel, type Place, type PlaceType } from "@/lib/places";
import { formatWindow } from "@/lib/time";

/** Places not yet in the trip, with a type filter and an add button. */
export function PlacePicker({ places, onAdd }: { places: Place[]; onAdd: (id: string) => void }) {
  const [type, setType] = useState<PlaceType | null>(null);
  const shown = type ? places.filter((p) => p.type === type) : places;
  const types = PLACE_TYPES.filter((t) => places.some((p) => p.type === t.id));

  if (!places.length) return <p className="text-sm text-moss">Nasa trip mo na lahat ng lugar.</p>;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {[{ id: null, label: "Lahat" }, ...types].map((t) => (
          <button
            key={t.id ?? "all"}
            type="button"
            aria-pressed={type === t.id}
            onClick={() => setType(t.id)}
            className={`rounded-full px-3.5 py-1.5 text-sm transition ${
              type === t.id ? "bg-ink text-white" : "bg-white ring-1 ring-ink/10 hover:ring-ink/25"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ul className="mt-4 divide-y divide-ink/5 rounded-2xl bg-white ring-1 ring-ink/5">
        {shown.map((p) => {
          const busy = p.busy.weekend[0] ?? p.busy.weekday[0];
          return (
            <li key={p.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium leading-snug">{p.name}</p>
                <p className="text-xs text-moss">
                  {typeLabel(p.type)} · {p.area} · ~{p.stayMinutes} mins
                  {busy && <span className="text-busy"> · Siksikan {formatWindow(busy)}</span>}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onAdd(p.id)}
                aria-label={`Idagdag ang ${p.name}`}
                className="shrink-0 rounded-full bg-fog px-3.5 py-1.5 text-sm font-medium hover:bg-mist"
              >
                + Idagdag
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
