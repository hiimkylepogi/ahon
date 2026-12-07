import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Explorer } from "@/components/explore/explorer";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { atms } from "@/lib/atms";
import { filtersToQuery, parseFilters } from "@/lib/filters";
import { getDict, isLang } from "@/lib/i18n";
import { places } from "@/lib/places";

export async function generateMetadata({ params }: PageProps<"/[lang]/explore">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: t.meta.exploreTitle, description: t.meta.exploreDescription };
}

export default async function ExplorePage({ params, searchParams }: PageProps<"/[lang]/explore">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);

  return (
    <main className="flex flex-col p-3 sm:p-5">
      <SiteHeader lang={lang} className="px-3 pt-3 sm:px-5" />

      <section className="px-3 pt-12 sm:px-5 sm:pt-16">
        <Reveal>
          <span className="block w-fit rounded-full border border-ink/15 px-3 py-1 text-xs font-medium">{t.explore.pill}</span>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="mt-6 max-w-2xl font-serif text-4xl leading-tight font-semibold sm:text-5xl">{t.explore.title}</h1>
        </Reveal>
        <Reveal delay={120}>
          <p className="mt-4 max-w-xl text-moss">{t.explore.body}</p>
        </Reveal>
        <p className="mt-6 max-w-xl rounded-xl bg-white px-4 py-3 text-sm text-moss ring-1 ring-ink/5">
          {t.explore.sourceBefore}{" "}
          <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2 hover:text-ink">
            OpenStreetMap
          </a>
          {t.explore.sourceAfter}
        </p>

        {/* Only the filtered part reads the URL, so the header above can be prerendered. */}
        <Suspense fallback={<ExplorerSkeleton />}>
          <FilteredExplorer searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

async function FilteredExplorer({ searchParams }: Pick<PageProps<"/[lang]/explore">, "searchParams">) {
  const initialFilters = parseFilters(await searchParams);
  // Next keeps a page you've left alive, so the Explorer would keep its old filters when a link
  // (e.g. "Food" on the home page) brings you back with new ones. A new key starts it fresh.
  return <Explorer key={filtersToQuery(initialFilters)} places={places} atms={atms} initialFilters={initialFilters} />;
}

function ExplorerSkeleton() {
  return (
    <div className="mt-8 animate-pulse" aria-hidden>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-10 w-24 rounded-full bg-mist" />
        ))}
      </div>
      <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <div className="h-96 rounded-3xl bg-mist" />
          <div className="h-96 rounded-3xl bg-mist" />
        </div>
        <div className="h-72 rounded-3xl bg-mist lg:h-[calc(100dvh-2.5rem)]" />
      </div>
    </div>
  );
}
