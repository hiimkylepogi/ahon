// The hero's trip-starter bar. A plain GET form, so it works without JavaScript;
// the planner page reads ?from=&day=&with= to set up the trip. from=here asks for the visitor's
// location on the planner (only when they pick it, so nobody gets a surprise prompt).
import { getDict, localePath, type Lang } from "@/lib/i18n";
import { ORIGIN_IDS } from "@/lib/origins";
import { TRIP_DAYS } from "@/lib/schedule";

export function TripStarter({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const fields = [
    { name: "from", label: t.starter.from, options: ORIGIN_IDS.map((o) => [o, t.origins[o]]), initial: "manila" },
    { name: "day", label: t.starter.day, options: TRIP_DAYS.map((d) => [d, t.days[d]]) },
    { name: "with", label: t.starter.with, options: Object.entries(t.starter.withOptions) },
  ];

  return (
    <form
      action={localePath(lang, "/plan")}
      method="get"
      className="grid overflow-hidden rounded-2xl bg-ink/45 text-white backdrop-blur-md sm:grid-cols-[1fr_1fr_1fr_auto]"
    >
      {fields.map((f) => (
        <label key={f.name} className="relative block border-b border-white/15 px-5 py-3 sm:border-r sm:border-b-0">
          <span className="block text-xs text-white/70">{f.label}</span>
          <select
            name={f.name}
            defaultValue={f.initial}
            className="mt-0.5 w-full cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium outline-none focus-visible:underline [&>option]:text-ink"
          >
            {f.options.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className="pointer-events-none absolute right-5 bottom-3.5 h-3.5 w-3.5 fill-none stroke-current opacity-70"
          >
            <path d="M4 6l4 4 4-4" strokeWidth="1.5" />
          </svg>
        </label>
      ))}
      <div className="p-2">
        <button
          type="submit"
          className="h-full min-h-12 w-full rounded-xl bg-white px-6 text-sm font-semibold text-ink transition hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {t.starter.submit}
        </button>
      </div>
    </form>
  );
}
