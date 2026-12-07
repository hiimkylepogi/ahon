import type { Metadata } from "next";
import { Suspense } from "react";
import { Explorer } from "@/components/explore/explorer";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { parseFilters } from "@/lib/filters";
import { places } from "@/lib/places";

export const metadata: Metadata = {
  title: "Explore — Ahon",
  description: "Cafes, viewpoints, kainan at pasyalan sa Tagaytay, with busy hours para alam mo kung kailan pupunta.",
};

export default function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const hasSamples = places.some((p) => p.sample);

  return (
    <main className="flex flex-col p-3 sm:p-5">
      <SiteHeader className="px-3 pt-3 sm:px-5" />

      <section className="px-3 pt-12 sm:px-5 sm:pt-16">
        <Reveal>
          <span className="block w-fit rounded-full border border-ink/15 px-3 py-1 text-xs font-medium">Explore</span>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="mt-6 max-w-2xl font-serif text-4xl leading-tight font-semibold sm:text-5xl">
            Saan tayo sa Tagaytay?
          </h1>
        </Reveal>
        <Reveal delay={120}>
          <p className="mt-4 max-w-xl text-moss">
            Bawat lugar may busy hours, para alam mo kung kailan pupunta at kailan iiwasan.
          </p>
        </Reveal>
        {hasSamples && (
          <p className="mt-6 max-w-xl rounded-xl border border-dashed border-ember/50 px-4 py-3 text-sm text-ember">
            Sample data muna ito: totoong mga lugar, pero hula pa ang oras, presyo at busy hours.
          </p>
        )}

        {/* Only the filtered part reads the URL, so the header above can be prerendered. */}
        <Suspense fallback={<ExplorerSkeleton />}>
          <FilteredExplorer searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

async function FilteredExplorer({ searchParams }: Pick<PageProps<"/explore">, "searchParams">) {
  return <Explorer places={places} initialFilters={parseFilters(await searchParams)} />;
}

function ExplorerSkeleton() {
  return (
    <div className="mt-8 animate-pulse" aria-hidden>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-10 w-24 rounded-full bg-mist" />
        ))}
      </div>
      <div className="mt-14 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-96 rounded-3xl bg-mist" />
          <div className="h-96 rounded-3xl bg-mist" />
        </div>
        <div className="h-72 rounded-3xl bg-mist lg:h-[calc(100dvh-2.5rem)]" />
      </div>
    </div>
  );
}
