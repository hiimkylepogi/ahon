import type { Metadata } from "next";
import { PlannerLoader } from "@/components/plan/planner-loader";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { places } from "@/lib/places";

export const metadata: Metadata = {
  title: "Planner — Ahon",
  description: "Buuin ang Tagaytay day trip mo: piliin ang stops, ayusin ang order, at tingnan ang oras at ruta.",
};

export default function PlanPage() {
  const hasSamples = places.some((p) => p.sample);

  return (
    <main className="flex flex-col p-3 sm:p-5">
      <SiteHeader className="px-3 pt-3 sm:px-5" />

      <section className="px-3 pt-12 sm:px-5 sm:pt-16">
        <Reveal>
          <span className="block w-fit rounded-full border border-ink/15 px-3 py-1 text-xs font-medium">Planner</span>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="mt-6 max-w-2xl font-serif text-4xl leading-tight font-semibold sm:text-5xl">Ang trip mo</h1>
        </Reveal>
        <Reveal delay={120}>
          <p className="mt-4 max-w-xl text-moss">
            Idagdag ang mga gusto mong puntahan, i-drag para ayusin ang order. Kami ang bahala sa oras at ruta.
          </p>
        </Reveal>
        {hasSamples && (
          <p className="mt-6 max-w-xl rounded-xl border border-dashed border-ember/50 px-4 py-3 text-sm text-ember">
            Sample data muna ito: totoong mga lugar, pero hula pa ang oras, presyo at busy hours.
          </p>
        )}

        <PlannerLoader />
      </section>
    </main>
  );
}
