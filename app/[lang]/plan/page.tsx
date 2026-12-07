import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlannerLoader } from "@/components/plan/planner-loader";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { getDict, isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/plan">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: t.meta.planTitle, description: t.meta.planDescription };
}

export default async function PlanPage({ params }: PageProps<"/[lang]/plan">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);

  return (
    <main className="flex flex-col p-3 sm:p-5">
      <SiteHeader lang={lang} className="px-3 pt-3 sm:px-5" />

      <section className="px-3 pt-12 sm:px-5 sm:pt-16">
        <Reveal>
          <span className="block w-fit rounded-full border border-ink/15 px-3 py-1 text-xs font-medium">{t.plan.pill}</span>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="mt-6 max-w-2xl font-serif text-4xl leading-tight font-semibold sm:text-5xl">{t.plan.title}</h1>
        </Reveal>
        <Reveal delay={120}>
          <p className="mt-4 max-w-xl text-moss">{t.plan.body}</p>
        </Reveal>

        <PlannerLoader />
      </section>
    </main>
  );
}
