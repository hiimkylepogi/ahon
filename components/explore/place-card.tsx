import { Photo } from "@/components/photo";
import type { RidgeTone } from "@/components/ridge-art";
import { pesos } from "@/lib/filters";
import { typeLabel, type Place, type PlaceType } from "@/lib/places";
import { formatWindow } from "@/lib/time";

const TONE: Record<PlaceType, RidgeTone> = {
  viewpoint: "mist",
  attraction: "lake",
  food: "dawn",
  cafe: "pine",
  pasalubong: "dawn",
};

export function PlaceCard({
  place,
  number,
  active,
  onHover,
}: {
  place: Place;
  number: number;
  active: boolean;
  onHover: (id: string | null) => void;
}) {
  const { busy } = place;
  return (
    <article
      id={`place-${place.id}`}
      onMouseEnter={() => onHover(place.id)}
      onMouseLeave={() => onHover(null)}
      className={`group h-full scroll-mt-6 rounded-3xl bg-white p-3 ring-1 transition ${
        active ? "ring-2 ring-pine" : "ring-ink/5 hover:ring-ink/15"
      }`}
    >
      <div className="relative">
        <Photo src={place.photo} alt={place.name} tone={TONE[place.type]} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="h-44 rounded-2xl" />
        <span
          className={`absolute top-3 left-3 grid h-7 w-7 place-items-center rounded-full text-xs font-semibold transition ${
            active ? "bg-ember text-white" : "bg-white text-ink"
          }`}
          aria-label={`Pin ${number} sa mapa`}
        >
          {number}
        </span>
        <span className="absolute top-3 right-3 rounded-full bg-ink/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          {typeLabel(place.type)}
        </span>
      </div>

      <div className="px-2 pt-4 pb-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-lg leading-snug font-semibold">{place.name}</h3>
          <span className="shrink-0 text-sm text-moss" aria-label={`Presyo: ${place.price.length} sa 3`}>
            {pesos(place.price)}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-moss">
          {place.area} · Bukas {formatWindow(place.hours)} · ~{place.stayMinutes} mins
        </p>

        {busy.weekend.length || busy.weekday.length ? (
          <p className="mt-3 rounded-lg bg-busy/10 px-3 py-2 text-sm text-busy">
            Siksikan{" "}
            {[
              busy.weekend.length && `tuwing weekend ${busy.weekend.map(formatWindow).join(", ")}`,
              busy.weekday.length && `weekdays ${busy.weekday.map(formatWindow).join(", ")}`,
            ]
              .filter(Boolean)
              .join("; ")}
          </p>
        ) : (
          <p className="mt-3 rounded-lg bg-fog px-3 py-2 text-sm text-moss">Busy hours: wala pang data</p>
        )}

        <ul className="mt-3 flex flex-wrap gap-1.5 text-xs">
          {place.parking && <li className="rounded-full border border-mist px-2.5 py-1">May parking</li>}
          {place.kidFriendly && <li className="rounded-full border border-mist px-2.5 py-1">Kid-friendly</li>}
          {place.sample && (
            <li
              className="rounded-full border border-dashed border-ember/50 px-2.5 py-1 text-ember"
              title="Totoong lugar, pero hula pa ang oras, presyo at busy hours."
            >
              Sample data
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}
