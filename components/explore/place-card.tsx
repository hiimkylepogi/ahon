import { useI18n } from "@/components/i18n-provider";
import { Photo } from "@/components/photo";
import type { RidgeTone } from "@/components/ridge-art";
import { pesos } from "@/lib/filters";
import type { Place, PlaceType } from "@/lib/places";

const TONE: Record<PlaceType, RidgeTone> = {
  viewpoint: "mist",
  attraction: "lake",
  church: "mist",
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
  const { t } = useI18n();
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
        <Photo src={place.photo} credit={place.photoCredit} alt={place.name} tone={TONE[place.type]} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="h-44 rounded-2xl" />
        <span
          className={`absolute top-3 left-3 grid h-7 w-7 place-items-center rounded-full text-xs font-semibold transition ${
            active ? "bg-ember text-white" : "bg-white text-ink"
          }`}
          aria-label={t.card.pin(number)}
        >
          {number}
        </span>
        <span className="absolute top-3 right-3 rounded-full bg-ink/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          {t.types[place.type]}
        </span>
      </div>

      <div className="px-2 pt-4 pb-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-lg leading-snug font-semibold">{place.name}</h3>
          {place.price && (
            <span className="shrink-0 text-sm text-moss" aria-label={t.card.price(place.price.length)}>
              {pesos(place.price)}
            </span>
          )}
        </div>
        {(place.area || place.cuisine) && (
          <p className="mt-0.5 truncate text-sm text-moss">{[place.area, place.cuisine].filter(Boolean).join(" · ")}</p>
        )}
        <p className="mt-0.5 text-sm text-moss">
          {place.hours ? t.card.open(place.hours) : t.card.hoursUnknown} · {t.card.stay(place.stayMinutes)}
        </p>

        {busy.weekend.length || busy.weekday.length ? (
          <p className="mt-3 rounded-lg bg-busy/10 px-3 py-2 text-sm text-busy">
            {t.card.busy(busy.weekend, busy.weekday)}
          </p>
        ) : (
          <p className="mt-3 rounded-lg bg-fog px-3 py-2 text-sm text-moss">{t.card.noBusy}</p>
        )}

        <ul className="mt-3 flex flex-wrap gap-1.5 text-xs">
          {place.parking && <li className="rounded-full border border-mist px-2.5 py-1">{t.card.parking}</li>}
          {place.kidFriendly && <li className="rounded-full border border-mist px-2.5 py-1">{t.card.kids}</li>}
          {place.chain && <li className="rounded-full bg-fog px-2.5 py-1 text-moss">{t.card.chain}</li>}
        </ul>
      </div>
    </article>
  );
}
