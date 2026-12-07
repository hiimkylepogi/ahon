"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SampleTrip } from "@/lib/sample-trips";
import { useI18n } from "./i18n-provider";
import { Photo } from "./photo";
import { Reveal } from "./reveal";

// Staggered heights give the rail its rhythm (tall, short, medium…).
const SHAPES = [
  { img: "h-64", offset: "sm:mt-0" },
  { img: "h-48", offset: "sm:mt-24" },
  { img: "h-56", offset: "sm:mt-12" },
  { img: "h-52", offset: "sm:mt-20" },
];

export function SampleTripsRail({ trips }: { trips: SampleTrip[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const { t, href } = useI18n();
  // Which ways the rail can still scroll. Both false = every card fits, so no arrows.
  const [can, setCan] = useState({ prev: false, next: false });

  const measure = () => {
    const el = rail.current;
    if (!el) return;
    const prev = el.scrollLeft > 4;
    const next = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setCan((c) => (c.prev === prev && c.next === next ? c : { prev, next }));
  };

  // Re-check when the rail changes size (window resize, fonts loading); it also runs once on start.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scroll = (dir: 1 | -1) =>
    rail.current?.scrollBy({ left: dir * (rail.current.clientWidth * 0.6), behavior: "smooth" });

  return (
    <div className="min-w-0">
      <ul ref={rail} onScroll={measure} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2">
        {trips.map((trip, i) => (
          <Reveal as="li" key={trip.id} variant="zoom" delay={150 + i * 120} className={`w-56 shrink-0 snap-start sm:w-60 ${SHAPES[i % SHAPES.length].offset}`}>
            <Link href={href(`/plan?trip=${trip.id}`)} className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine">
              <Photo
                src={trip.photo}
                credit={trip.photoCredit}
                creditAsText
                alt={t.trips[trip.id].title}
                tone={trip.tone}
                sizes="240px"
                className={`${SHAPES[i % SHAPES.length].img} rounded-2xl transition duration-500 group-hover:scale-[1.02]`}
              />
              <h3 className="mt-3 font-serif text-lg font-semibold leading-snug">{t.trips[trip.id].title}</h3>
              <p className="mt-1 text-sm text-moss">
                {t.rail.meta(trip.stops.length, trip.hours, t.trips[trip.id].tag)}
              </p>
              <p className="mt-3 inline-flex items-center gap-2 text-xs text-moss">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-pine font-serif text-[11px] text-white">A</span>
                {t.rail.localPick}
              </p>
            </Link>
          </Reveal>
        ))}
      </ul>

      {(can.prev || can.next) && (
        <div className="mt-6 flex justify-end gap-2">
          <RailButton label={t.rail.prev} onClick={() => scroll(-1)} disabled={!can.prev} flip />
          <RailButton label={t.rail.next} onClick={() => scroll(1)} disabled={!can.next} solid />
        </div>
      )}
    </div>
  );
}

function RailButton({
  label,
  onClick,
  disabled,
  flip,
  solid,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  flip?: boolean;
  solid?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`grid h-11 w-11 place-items-center rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine disabled:cursor-default disabled:opacity-30 ${
        solid ? "bg-ink text-white enabled:hover:bg-pine" : "bg-mist text-ink enabled:hover:bg-white"
      }`}
    >
      <svg aria-hidden viewBox="0 0 16 16" className={`h-4 w-4 fill-none stroke-current ${flip ? "rotate-180" : ""}`}>
        <path d="M3 8h10M9 4l4 4-4 4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
