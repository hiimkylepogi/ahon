// The hero's trip-starter bar. A plain GET form, so it works without JavaScript;
// the planner page reads ?from=&day=&with= to set up the trip.

const FIELDS = [
  { name: "from", label: "Alis from", options: ["Manila", "Laguna", "Cavite", "Batangas"] },
  { name: "day", label: "Kailan", options: ["Sabado", "Linggo", "Weekday"] },
  { name: "with", label: "Kasama", options: ["Barkada", "Pamilya", "Date", "Solo"] },
] as const;

export function TripStarter() {
  return (
    <form
      action="/plan"
      method="get"
      className="grid overflow-hidden rounded-2xl bg-ink/45 text-white backdrop-blur-md sm:grid-cols-[1fr_1fr_1fr_auto]"
    >
      {FIELDS.map((f) => (
        <label key={f.name} className="relative block border-b border-white/15 px-5 py-3 sm:border-r sm:border-b-0">
          <span className="block text-xs text-white/70">{f.label}</span>
          <select
            name={f.name}
            className="mt-0.5 w-full cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium outline-none focus-visible:underline [&>option]:text-ink"
          >
            {f.options.map((o) => (
              <option key={o} value={o.toLowerCase()}>
                {o}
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
          Simulan ang trip
        </button>
      </div>
    </form>
  );
}
