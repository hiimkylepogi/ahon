"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useI18n } from "@/components/i18n-provider";
import { Reveal } from "@/components/reveal";
import type { Atm } from "@/lib/atms";
import { applyFilters, emptyFilters, filtersToQuery, hasFilters, pesos, PRICES, type Filters } from "@/lib/filters";
import { hasBusyData, PLACE_TYPES, type Place } from "@/lib/places";
import { PlaceCard } from "./place-card";

const PlaceMap = dynamic(() => import("./place-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-mist" />,
});

const PAGE = 24;

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export function Explorer({ places, atms, initialFilters }: { places: Place[]; atms: Atm[]; initialFilters: Filters }) {
  const { t } = useI18n();
  const [filters, setFilters] = useState(initialFilters);
  const [limit, setLimit] = useState(PAGE);
  const [showAtms, setShowAtms] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Places with busy hours first (they're the ones Ahon can actually plan around), then ones with a photo.
  const matches = useMemo(
    () =>
      applyFilters(places, filters).sort(
        (a, b) => Number(hasBusyData(b)) - Number(hasBusyData(a)) || Number(!!b.photo) - Number(!!a.photo),
      ),
    [places, filters],
  );
  const shown = matches.slice(0, limit);

  // Only offer filters for things the data actually has.
  const has = useMemo(
    () => ({
      price: places.some((p) => p.price),
      parking: places.some((p) => p.parking),
      kids: places.some((p) => p.kidFriendly),
    }),
    [places],
  );

  const change = (next: Filters) => {
    setFilters(next);
    setLimit(PAGE);
  };

  // Keep the URL in step with the filters, so the view can be shared or bookmarked.
  useEffect(() => {
    const q = filtersToQuery(filters);
    window.history.replaceState(null, "", q ? `?${q}` : window.location.pathname);
  }, [filters]);

  const select = (id: string) => {
    setActiveId(id);
    document.getElementById(`place-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const countOf = (type: Place["type"]) => places.filter((p) => p.type === type).length;

  return (
    <>
      <Reveal delay={150} className="mt-8 space-y-3">
        <label className="flex max-w-md items-center gap-2 rounded-full bg-white px-4 py-2.5 ring-1 ring-ink/10 focus-within:ring-pine">
          <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0 fill-none stroke-current text-moss">
            <circle cx="7" cy="7" r="4.5" strokeWidth="1.5" />
            <path d="M10.5 10.5L14 14" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="sr-only">{t.explore.search}</span>
          <input
            type="search"
            name="q"
            value={filters.q}
            onChange={(e) => change({ ...filters, q: e.target.value })}
            placeholder={t.explore.searchPlaceholder}
            className="w-full bg-transparent text-sm outline-none placeholder:text-moss/70"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <Chip on={!filters.types.length} onClick={() => change({ ...filters, types: [] })}>
            {t.explore.all} <Count n={places.length} />
          </Chip>
          {PLACE_TYPES.map((type) => (
            <Chip key={type} on={filters.types.includes(type)} onClick={() => change({ ...filters, types: toggle(filters.types, type) })}>
              {t.types[type]} <Count n={countOf(type)} />
            </Chip>
          ))}
          <span className="mx-1 hidden h-6 w-px bg-ink/10 sm:block" aria-hidden />
          <Chip on={filters.noChains} onClick={() => change({ ...filters, noChains: !filters.noChains })}>
            {t.explore.noChains}
          </Chip>
          {has.price &&
            PRICES.map((p) => (
              <Chip
                key={p}
                on={filters.prices.includes(p)}
                onClick={() => change({ ...filters, prices: toggle(filters.prices, p) })}
                label={t.explore.priceLabel(p.length)}
              >
                {pesos(p)}
              </Chip>
            ))}
          {has.parking && (
            <Chip on={filters.parking} onClick={() => change({ ...filters, parking: !filters.parking })}>
              {t.explore.parking}
            </Chip>
          )}
          {has.kids && (
            <Chip on={filters.kids} onClick={() => change({ ...filters, kids: !filters.kids })}>
              {t.explore.kids}
            </Chip>
          )}
        </div>
      </Reveal>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-moss">
        <p aria-live="polite">{t.explore.count(matches.length)}</p>
        {hasFilters(filters) && (
          <button type="button" onClick={() => change(emptyFilters)} className="underline underline-offset-4 hover:text-ink">
            {t.explore.reset}
          </button>
        )}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" name="atms" checked={showAtms} onChange={(e) => setShowAtms(e.target.checked)} className="accent-pine" />
          {t.explore.showAtms}
        </label>
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="order-2 lg:order-1">
          {shown.length ? (
            <>
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                {shown.map((p, i) => (
                  <Reveal as="li" key={p.id} variant="zoom" delay={(i % PAGE < 6 ? i % PAGE : 0) * 80}>
                    <PlaceCard place={p} number={i + 1} active={p.id === activeId} onHover={setActiveId} />
                  </Reveal>
                ))}
              </ul>
              {matches.length > shown.length && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setLimit((l) => l + PAGE)}
                    className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white hover:bg-pine"
                  >
                    {t.explore.more(matches.length - shown.length)}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl bg-white px-6 py-16 text-center">
              <p className="font-serif text-xl font-semibold">{t.explore.emptyTitle}</p>
              <p className="mt-2 text-sm text-moss">{t.explore.emptyBody}</p>
              <button
                type="button"
                onClick={() => change(emptyFilters)}
                className="mt-6 rounded-full bg-ink px-5 py-2 text-sm font-medium text-white hover:bg-pine"
              >
                {t.explore.reset}
              </button>
            </div>
          )}
        </div>

        <div className="order-1 h-72 overflow-hidden rounded-3xl ring-1 ring-ink/5 lg:sticky lg:top-5 lg:order-2 lg:h-[calc(100dvh-2.5rem)]">
          {/* Map shows the cards on screen (numbers match), so it stays readable with hundreds of places. */}
          <PlaceMap places={shown} atms={showAtms ? atms : []} activeId={activeId} onHover={setActiveId} onSelect={select} />
        </div>
      </div>
    </>
  );
}

function Chip({ on, onClick, label, children }: { on: boolean; onClick: () => void; label?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine ${
        on ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/10 hover:ring-ink/25"
      }`}
    >
      {children}
    </button>
  );
}

const Count = ({ n }: { n: number }) => <span className="text-xs opacity-60">{n}</span>;
