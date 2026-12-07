import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroBackground, HeroNextPreview, HeroSlides } from "@/components/hero-slides";
import { Reveal } from "@/components/reveal";
import { SampleTripsRail } from "@/components/sample-trips-rail";
import { Logo, SiteHeader } from "@/components/site-header";
import { TripStarter } from "@/components/trip-starter";
import { getDict, isLang, localePath, type Lang } from "@/lib/i18n";
import { heroSlides, homePhotoCredits } from "@/lib/photos";
import { PLACE_TYPES, places } from "@/lib/places";
import { sampleTrips } from "@/lib/sample-trips";

// Sample trips without their own photo borrow one from their first stop that has one,
// skipping photos an earlier card already uses so the rail doesn't repeat itself.
const placeById = new Map(places.map((p) => [p.id, p]));
// How many places each type has, for the hero's type list (same numbers as the Explore filter chips).
const typeCounts = Object.fromEntries(PLACE_TYPES.map((type) => [type, places.filter((p) => p.type === type).length]));
const usedPhotos = new Set(sampleTrips.map((t) => t.photo).filter(Boolean));
const tripsWithPhotos = sampleTrips.map((trip) => {
  if (trip.photo) return trip;
  const withPhoto = trip.stops.map((id) => placeById.get(id)).find((p) => p?.photo && !usedPhotos.has(p.photo));
  if (!withPhoto) return trip;
  usedPhotos.add(withPhoto.photo);
  return { ...trip, photo: withPhoto.photo, photoCredit: withPhoto.photoCredit };
});

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <main className="flex flex-col gap-6 p-3 sm:gap-10 sm:p-5">
      <Hero lang={lang} />
      <SampleTrips lang={lang} />
      <HowItWorks lang={lang} />
      <Footer lang={lang} />
    </main>
  );
}

function Hero({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <section className="relative isolate flex min-h-[640px] flex-col overflow-hidden rounded-3xl sm:min-h-[720px]">
      <HeroSlides slides={heroSlides.map((s) => ({ src: s.src, alt: s.alt[lang] }))}>
        <HeroBackground />
        {/* keeps white text readable over a bright sky */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/60 via-ink/25 to-transparent" />
        <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-ink/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-ink/50 to-transparent" />

        <SiteHeader lang={lang} light className="px-6 pt-6 sm:px-10" />

        <div className="flex flex-1 flex-col justify-center py-12 pr-12 pl-6 sm:px-10">
          <h1 className="animate-lift max-w-3xl font-serif text-5xl leading-[1.02] font-semibold text-white sm:text-7xl">
            {t.home.heroTitle}
          </h1>
          <p className="animate-lift mt-6 max-w-md text-lg text-white/90 [animation-delay:150ms]">{t.home.heroBody}</p>
        </div>

        <div className="flex items-end justify-between gap-6 px-6 pb-6 sm:px-10">
          <Reveal delay={300} className="hidden w-48 md:block">
            <ul className="space-y-1.5 text-sm text-white/90">
              {PLACE_TYPES.map((type) => (
                <li key={type}>
                  <Link href={localePath(lang, `/explore?type=${type}`)} className="group flex justify-between hover:text-white">
                    {t.types[type]} <span className="text-white/60 tabular-nums group-hover:text-white">{typeCounts[type]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          {heroSlides.length > 1 && (
            <Reveal variant="zoom" delay={450} className="ml-auto hidden w-64 sm:block">
              <HeroNextPreview className="h-36" />
            </Reveal>
          )}
        </div>

        <Reveal delay={600} className="px-3 pb-3 sm:px-5 sm:pb-5">
          <TripStarter lang={lang} />
        </Reveal>
      </HeroSlides>
    </section>
  );
}

function SampleTrips({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <section className="grid gap-10 rounded-3xl bg-white px-6 py-12 sm:px-10 lg:grid-cols-[18rem_1fr] lg:py-16">
      <div className="flex flex-col">
        <Reveal>
          <span className="block w-fit rounded-full border border-mist px-3 py-1 text-xs font-medium">{t.home.samplesPill}</span>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="mt-8 font-serif text-4xl leading-tight font-semibold">{t.home.samplesTitle}</h2>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-4 text-sm text-moss">{t.home.samplesBody}</p>
        </Reveal>
        <Link
          href={localePath(lang, "/explore")}
          className="mt-8 inline-flex w-fit items-center gap-3 rounded-2xl border border-ink/80 py-2 pr-2 pl-4 text-sm hover:bg-fog lg:mt-auto"
        >
          {t.home.seeAll}
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-ink text-white" aria-hidden>
            →
          </span>
        </Link>
      </div>
      <SampleTripsRail trips={tripsWithPhotos} />
    </section>
  );
}

// Example plan to show the timing helper. Illustrative only, not live data.
function HowItWorks({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <section className="grid gap-10 px-3 py-6 sm:px-5 lg:grid-cols-2 lg:items-center">
      <div>
        <Reveal>
          <span className="block w-fit rounded-full border border-ink/15 px-3 py-1 text-xs font-medium">{t.home.howPill}</span>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="mt-6 font-serif text-4xl leading-tight font-semibold">{t.home.howTitle}</h2>
        </Reveal>
        <ol className="mt-8 space-y-6">
          {t.home.steps.map(([title, body], i) => (
            <Reveal as="li" key={title} delay={200 + i * 120} className="flex gap-4">
              <span className="font-serif text-2xl text-moss">{i + 1}</span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-moss">{body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>

      <Reveal as="figure" variant="zoom" className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-8">
        <figcaption className="flex items-baseline justify-between">
          <span className="font-serif text-xl font-semibold">{t.home.demoTitle}</span>
          <span className="text-xs text-moss">{t.home.demoBadge}</span>
        </figcaption>
        <ol className="mt-6 border-l border-mist">
          {t.home.demoStops.map((s, i) => (
            <Reveal as="li" key={s.name} delay={250 + i * 140} className="relative pb-5 pl-6 last:pb-0">
              <span className={`absolute top-1.5 -left-[5px] h-2.5 w-2.5 rounded-full ${s.warn ? "bg-busy" : "bg-pine"}`} aria-hidden />
              <p className="text-xs text-moss tabular-nums">{s.time}</p>
              <p className="font-medium">{s.name}</p>
              {s.warn ? (
                <p className="mt-1.5 rounded-lg bg-busy/10 px-3 py-2 text-sm text-busy">{s.warn}</p>
              ) : (
                <p className="text-sm text-moss">{s.note}</p>
              )}
            </Reveal>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

function Footer({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <footer className="flex flex-col gap-3 border-t border-ink/10 px-3 py-8 text-sm text-moss sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <Logo lang={lang} />
      <div className="space-y-1 sm:text-right">
        <p>{t.home.footerLine}</p>
        <p className="text-xs">
          {t.home.footerCredit}{" "}
          <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2 hover:text-ink">
            OpenStreetMap contributors
          </a>
        </p>
        {/* The hero photos have no room for an on-photo credit, so they're credited here. */}
        {homePhotoCredits.length > 0 && (
          <p className="text-xs">
            {t.home.photosCredit}{" "}
            {homePhotoCredits.map((c, i) => (
              <span key={c.url}>
                {i > 0 && ", "}
                <a href={c.url} className="underline underline-offset-2 hover:text-ink">
                  {c.author}
                </a>{" "}
                ({c.license})
              </span>
            ))}
          </p>
        )}
      </div>
    </footer>
  );
}
