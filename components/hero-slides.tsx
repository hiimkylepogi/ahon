"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useI18n } from "./i18n-provider";
import { Photo } from "./photo";

// The home hero's photo slideshow, in three parts that share the current slide:
//   <HeroSlides>         holds the state and the timer (wrap the whole hero in it)
//   <HeroBackground>     the photos crossfading behind the hero, plus indicators on the right edge
//   <HeroNextPreview>    a small card showing the next photo; clicking it goes there
// Pauses while the indicators or the preview are hovered; stays put for reduced motion.

const INTERVAL = 7000; // ms each photo stays

type Slide = { src: string; alt: string };
type SlidesState = { slides: Slide[]; index: number; go: (i: number) => void; pause: (p: boolean) => void };

const SlidesContext = createContext<SlidesState | null>(null);

function useSlides() {
  const s = useContext(SlidesContext);
  if (!s) throw new Error("Hero slide parts must be inside <HeroSlides>");
  return s;
}

export function HeroSlides({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, slides.length]);

  return <SlidesContext value={{ slides, index, go: setIndex, pause: setPaused }}>{children}</SlidesContext>;
}

export function HeroBackground() {
  const { slides, index, go, pause } = useSlides();
  const { t } = useI18n();
  return (
    <>
      {slides.map((s, i) => (
        <Photo
          key={s.src}
          src={s.src}
          alt={i === index ? s.alt : ""}
          tone="mist"
          sizes="100vw"
          priority={i === 0}
          className={`absolute! inset-0 -z-10 transition-opacity duration-[1500ms] ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}

      {slides.length > 1 && (
        <div
          className="absolute top-1/2 right-3 z-10 flex -translate-y-1/2 flex-col gap-2 sm:right-5"
          onMouseEnter={() => pause(true)}
          onMouseLeave={() => pause(false)}
        >
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-label={t.home.slideLabel(i + 1, slides.length)}
              aria-current={i === index}
              onClick={() => go(i)}
              className={`w-1.5 rounded-full transition-all duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                i === index ? "h-8 bg-white" : "h-3 bg-white/45 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </>
  );
}

/** The next photo, small. Renders nothing when there's only one photo. */
export function HeroNextPreview({ className = "" }: { className?: string }) {
  const { slides, index, go, pause } = useSlides();
  const { t } = useI18n();
  if (slides.length < 2) return null;
  const next = (index + 1) % slides.length;

  return (
    <button
      type="button"
      onClick={() => go(next)}
      onMouseEnter={() => pause(true)}
      onMouseLeave={() => pause(false)}
      aria-label={t.home.nextPhoto(slides[next].alt)}
      className={`group relative block w-full overflow-hidden rounded-2xl ring-1 ring-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${className}`}
    >
      {slides.map((s, i) => (
        <Photo
          key={s.src}
          src={s.src}
          alt=""
          sizes="256px"
          className={`absolute! inset-0 transition duration-[1500ms] group-hover:scale-105 ${i === next ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <span className="absolute bottom-2 left-2 rounded-full bg-ink/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
        {t.home.nextLabel} →
      </span>
    </button>
  );
}
