"use client";

import { useI18n } from "@/components/i18n-provider";
import { PLACE_TYPES, type Place, type PlaceType } from "@/lib/places";

/** Places not yet in the trip: search, type filter and add buttons. Filter state lives in the planner,
 *  so the map can show the same places as dots. */
export function PlacePicker({
  shown,
  total,
  type,
  query,
  onType,
  onQuery,
  onAdd,
}: {
  shown: Place[]; // already filtered and capped
  total: number; // how many match before the cap
  type: PlaceType | null;
  query: string;
  onType: (t: PlaceType | null) => void;
  onQuery: (q: string) => void;
  onAdd: (id: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div>
      <label className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 ring-1 ring-ink/10 focus-within:ring-pine">
        <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0 fill-none stroke-current text-moss">
          <circle cx="7" cy="7" r="4.5" strokeWidth="1.5" />
          <path d="M10.5 10.5L14 14" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="sr-only">{t.plan.searchLabel}</span>
        <input
          type="search"
          name="q"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={t.plan.searchPlaceholder}
          className="w-full bg-transparent text-sm outline-none placeholder:text-moss/70"
        />
      </label>

      <div className="mt-3 flex flex-wrap gap-2">
        {[null, ...PLACE_TYPES].map((id) => (
          <button
            key={id ?? "all"}
            type="button"
            aria-pressed={type === id}
            onClick={() => onType(id)}
            className={`rounded-full px-3.5 py-1.5 text-sm transition ${
              type === id ? "bg-ink text-white" : "bg-white ring-1 ring-ink/10 hover:ring-ink/25"
            }`}
          >
            {id ? t.types[id] : t.explore.all}
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="mt-4 divide-y divide-ink/5 rounded-2xl bg-white ring-1 ring-ink/5">
          {shown.map((p) => {
            const busy = p.busy.weekend[0] ?? p.busy.weekday[0];
            return (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium leading-snug">{p.name}</p>
                  <p className="truncate text-xs text-moss">
                    {[t.types[p.type], p.area, t.card.stay(p.stayMinutes)].filter(Boolean).join(" · ")}
                    {busy && <span className="text-busy"> · {t.plan.busyShort(busy)}</span>}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAdd(p.id)}
                  aria-label={t.plan.addLabel(p.name)}
                  className="shrink-0 rounded-full bg-fog px-3.5 py-1.5 text-sm font-medium hover:bg-mist"
                >
                  {t.plan.add}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-moss">{t.plan.noMatch}</p>
      )}
      {total > shown.length && (
        <p className="mt-3 text-xs text-moss">{t.plan.capped(shown.length, total)}</p>
      )}
    </div>
  );
}
