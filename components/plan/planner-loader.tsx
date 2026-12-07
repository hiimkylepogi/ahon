"use client";

import dynamic from "next/dynamic";

// The planner reads localStorage and the URL on its first render, so it only renders in the browser.
const Planner = dynamic(() => import("./planner"), {
  ssr: false,
  loading: () => (
    <div className="mt-8 grid animate-pulse gap-6 lg:grid-cols-2" aria-hidden>
      <div className="space-y-4">
        <div className="h-14 w-80 rounded-2xl bg-mist" />
        <div className="h-24 rounded-2xl bg-mist" />
        <div className="h-24 rounded-2xl bg-mist" />
      </div>
      <div className="h-64 rounded-3xl bg-mist lg:h-[calc(100dvh-2.5rem)]" />
    </div>
  ),
});

export function PlannerLoader() {
  return <Planner />;
}
