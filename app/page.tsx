import Link from "next/link";
import { Photo } from "@/components/photo";
import { Reveal } from "@/components/reveal";
import { SampleTripsRail } from "@/components/sample-trips-rail";
import { TripStarter } from "@/components/trip-starter";
import { photos } from "@/lib/photos";
import { sampleTrips } from "@/lib/sample-trips";

const PLACE_TYPES = ["Cafes", "Viewpoints", "Kainan", "Pasyalan", "Pasalubong"];

export default function Home() {
  return (
    <main className="flex flex-col gap-6 p-3 sm:gap-10 sm:p-5">
      <Hero />
      <SampleTrips />
      <HowItWorks />
      <Footer />
    </main>
  );
}

function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2 text-sm font-semibold tracking-wide ${light ? "text-white" : "text-ink"}`}>
      <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 fill-current">
        <path d="M1 17 L8 6 L11 10 L13.5 7 L19 17 Z" />
      </svg>
      AHON
    </Link>
  );
}

function Hero() {
  return (
    <section className="relative isolate flex min-h-[640px] flex-col overflow-hidden rounded-3xl sm:min-h-[720px]">
      <Photo
        src={photos.hero}
        alt="Taal Lake mula sa Tagaytay ridge"
        tone="mist"
        sizes="100vw"
        priority
        className="absolute! inset-0 -z-10"
      />
      {/* keeps white text readable over a bright sky */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/60 via-ink/25 to-transparent" />
      <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-ink/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-ink/50 to-transparent" />

      <header className="flex items-center justify-between px-6 pt-6 sm:px-10">
        <Logo light />
        <nav className="flex items-center gap-6 text-sm text-white/85">
          <Link href="/explore" className="hidden hover:text-white sm:inline">Explore</Link>
          <Link href="/about" className="hidden hover:text-white sm:inline">Bakit Ahon</Link>
          <Link href="/plan" className="rounded-full bg-white/15 px-4 py-2 font-medium text-white backdrop-blur hover:bg-white/25">
            Mag-plan
          </Link>
        </nav>
      </header>

      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-10">
        <h1 className="animate-lift max-w-3xl font-serif text-5xl leading-[1.02] font-semibold text-white sm:text-7xl">
          Ahon na sa Tagaytay, minus the traffic.
        </h1>
        <p className="animate-lift mt-6 max-w-md text-lg text-white/90 [animation-delay:150ms]">
          Piliin ang spots mo. Kami na bahala sa order, sa busy hours, at kung kailan ka dapat umalis.
        </p>
      </div>

      <div className="flex items-end justify-between gap-6 px-6 pb-6 sm:px-10">
        <Reveal delay={300} className="hidden w-48 md:block">
        <ul className="space-y-1.5 text-sm text-white/90">
          {PLACE_TYPES.map((t) => (
            <li key={t}>
              <Link href={`/explore?type=${t.toLowerCase()}`} className="flex justify-between hover:text-white">
                {t} <span aria-hidden className="text-white/50">→</span>
              </Link>
            </li>
          ))}
        </ul>
        </Reveal>
        <Reveal as="figure" variant="zoom" delay={450} className="ml-auto hidden w-64 overflow-hidden rounded-2xl ring-1 ring-white/30 sm:block">
          <Photo src={photos.heroInset} alt="Hamog sa ibabaw ng Taal" tone="lake" sizes="256px" className="h-36" />
        </Reveal>
      </div>

      <Reveal delay={600} className="px-3 pb-3 sm:px-5 sm:pb-5">
        <TripStarter />
      </Reveal>
    </section>
  );
}

function SampleTrips() {
  return (
    <section className="grid gap-10 rounded-3xl bg-white px-6 py-12 sm:px-10 lg:grid-cols-[18rem_1fr] lg:py-16">
      <div className="flex flex-col">
        <Reveal>
          <span className="block w-fit rounded-full border border-mist px-3 py-1 text-xs font-medium">Sample trips</span>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="mt-8 font-serif text-4xl leading-tight font-semibold">Ready-made na, i-tweak mo na lang</h2>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-4 text-sm text-moss">
            Mga trip na naka-order na para iwas peak hours. Buksan, tanggalin ang ayaw mo, idagdag ang gusto mo.
          </p>
        </Reveal>
        <Link
          href="/explore"
          className="mt-8 inline-flex w-fit items-center gap-3 rounded-2xl border border-ink/80 py-2 pr-2 pl-4 text-sm hover:bg-fog lg:mt-auto"
        >
          Tingnan lahat ng spots
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-ink text-white" aria-hidden>→</span>
        </Link>
      </div>
      <SampleTripsRail trips={sampleTrips} />
    </section>
  );
}

// Example plan to show the timing helper. Illustrative only, not live data.
const DEMO_STOPS = [
  { time: "5:30 AM", name: "Alis sa Manila", note: "Bago mag-traffic paakyat" },
  { time: "8:00 AM", name: "Breakfast sa ridge", note: "Tanaw ang Taal" },
  { time: "9:30 AM", name: "Mahogany Market", warn: "Siksikan 11AM–1PM tuwing weekend, kaya inagahan namin." },
  { time: "11:00 AM", name: "Picnic Grove", note: "Kid-friendly, may parking" },
  { time: "3:00 PM", name: "Uwi na", note: "Para hindi abutan ng Sunday exodus" },
];

function HowItWorks() {
  return (
    <section className="grid gap-10 px-3 py-6 sm:px-5 lg:grid-cols-2 lg:items-center">
      <div>
        <Reveal>
          <span className="block w-fit rounded-full border border-ink/15 px-3 py-1 text-xs font-medium">Paano gumagana</span>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="mt-6 font-serif text-4xl leading-tight font-semibold">Hindi lang kung saan. Kung kailan.</h2>
        </Reveal>
        <ol className="mt-8 space-y-6">
          {[
            ["Piliin ang spots", "Cafes, viewpoints, kainan, pasalubong. I-filter by budget, parking, o kid-friendly."],
            ["Kami ang mag-aayos", "Ino-order namin ang stops para iwas busy hours at hindi pabalik-balik."],
            ["Alam mo kung kailan aalis", "May “umalis bago” at “umuwi bago” na oras, base sa traffic na alam ng mga taga-rito."],
          ].map(([title, body], i) => (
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
          <span className="font-serif text-xl font-semibold">Sabado, barkada trip</span>
          <span className="text-xs text-moss">Halimbawa</span>
        </figcaption>
        <ol className="mt-6 border-l border-mist">
          {DEMO_STOPS.map((s, i) => (
            <Reveal as="li" key={s.name} delay={250 + i * 140} className="relative pb-5 pl-6 last:pb-0">
              <span
                className={`absolute top-1.5 -left-[5px] h-2.5 w-2.5 rounded-full ${s.warn ? "bg-busy" : "bg-pine"}`}
                aria-hidden
              />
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

function Footer() {
  return (
    <footer className="flex flex-col gap-3 border-t border-ink/10 px-3 py-8 text-sm text-moss sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <Logo />
      <p>Gawa ng isang lokal na kabisado ang traffic paakyat.</p>
    </footer>
  );
}
