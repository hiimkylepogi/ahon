"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Reveal } from "@/components/reveal";
import { applyFilters, emptyFilters, filtersToQuery, hasFilters, pesos, PRICES, type Filters } from "@/lib/filters";
import { PLACE_TYPES, type Place } from "@/lib/places";
import { PlaceCard } from "./place-card";

const PlaceMap = dynamic(() => import("./place-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-mist" />,
});

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export function Explorer({ places, initialFilters }: { places: Place[]; initialFilters: Filters }) {
  const [filters, setFilters] = useState(initialFilters);
  const [activeId, setActiveId] = useState<string | null>(null);
  const shown = useMemo(() => applyFilters(places, filters), [places, filters]);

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
      <Reveal delay={150} className="mt-8 flex flex-wrap items-center gap-2">
        <Chip on={!filters.types.length} onClick={() => setFilters({ ...filters, types: [] })}>
          Lahat <Count n={places.length} />
        </Chip>
        {PLACE_TYPES.map((t) => (
          <Chip key={t.id} on={filters.types.includes(t.id)} onClick={() => setFilters({ ...filters, types: toggle(filters.types, t.id) })}>
            {t.label} <Count n={countOf(t.id)} />
          </Chip>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-ink/10 sm:block" aria-hidden />
        {PRICES.map((p) => (
          <Chip
            key={p}
            on={filters.prices.includes(p)}
            onClick={() => setFilters({ ...filters, prices: toggle(filters.prices, p) })}
            label={`Presyo ${p.length} sa 3`}
          >
            {pesos(p)}
          </Chip>
        ))}
        <Chip on={filters.parking} onClick={() => setFilters({ ...filters, parking: !filters.parking })}>
          May parking
        </Chip>
        <Chip on={filters.kids} onClick={() => setFilters({ ...filters, kids: !filters.kids })}>
          Kid-friendly
        </Chip>
      </Reveal>

      <p className="mt-6 flex items-center gap-3 text-sm text-moss" aria-live="polite">
        {shown.length} lugar
        {hasFilters(filters) && (
          <button type="button" onClick={() => setFilters(emptyFilters)} className="underline underline-offset-4 hover:text-ink">
            I-reset ang filters
          </button>
        )}
      </p>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="order-2 lg:order-1">
          {shown.length ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {shown.map((p, i) => (
                <Reveal as="li" key={p.id} variant="zoom" delay={Math.min(i, 5) * 80}>
                  <PlaceCard place={p} number={i + 1} active={p.id === activeId} onHover={setActiveId} />
                </Reveal>
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl bg-white px-6 py-16 text-center">
              <p className="font-serif text-xl font-semibold">Walang tugma</p>
              <p className="mt-2 text-sm text-moss">Subukang tanggalin ang ilang filter.</p>
              <button
                type="button"
                onClick={() => setFilters(emptyFilters)}
                className="mt-6 rounded-full bg-ink px-5 py-2 text-sm font-medium text-white hover:bg-pine"
              >
                I-reset ang filters
              </button>
            </div>
          )}
        </div>

        <div className="order-1 h-72 overflow-hidden rounded-3xl ring-1 ring-ink/5 lg:sticky lg:top-5 lg:order-2 lg:h-[calc(100dvh-2.5rem)]">
          <PlaceMap places={shown} activeId={activeId} onHover={setActiveId} onSelect={select} />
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
