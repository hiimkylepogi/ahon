import type { Place, PlaceType } from "./places";

// Kyle's local knowledge, layered on top of the OpenStreetMap data by place id.
// Find ids in docs/places-candidates.md. Re-fetching OSM never touches this file.
//
// What to add (the things OSM doesn't know):
//   busy: { weekday: [{ from: "11:00", to: "13:00" }], weekend: [...] }   <- the important one
//   hours, price ("$" | "$$" | "$$$"), parking, kidFriendly, stayMinutes, notes, photo
// Also:
//   hidden: true      remove a duplicate, closed or irrelevant place
//   type: "attraction" (etc.)  fix a wrong category, or bring in a place OSM files under hotels

export type LocalInfo = Partial<Omit<Place, "id" | "coords" | "osmId">> & { type?: PlaceType; hidden?: boolean };

export const localInfo: Record<string, LocalInfo> = {
  // From docs/PLAN.md: packed at lunch on weekends.
  "mahogany-market": { busy: { weekday: [], weekend: [{ from: "11:00", to: "13:00" }] } },

  // Duplicate of "people-s-park-in-the-sky".
  "peoples-park": { hidden: true },

  // Tagged as a guest house in OSM, but people visit it as a museum.
  "puzzle-mansion-museum-bread-and-breakfast": { type: "attraction", name: "Puzzle Mansion" },

  // --- Simbahan ---
  // Marian shrines that OSM tags as attractions.
  "shrine-of-our-lady-mother-of-fair-love": { type: "church" },
  "our-lady-of-manaoag-tierra-madre": { type: "church", name: "Our Lady of Manaoag Tierra Madre" },

  // Private houses of religious orders (convents, seminaries, formation houses): not visitor stops.
  "augustinian-sisters": { hidden: true },
  "carmelite-missionaries": { hidden: true },
  "fmi-ministries": { hidden: true },
  "fmi-world-mission": { hidden: true },
  "franciscan-immaculatine-sisters": { hidden: true },
  "john-mary-vianney-galilee-center": { hidden: true },
  "rosary-hill-dominican-sisters": { hidden: true },
  "saint-augustine-major-seminary": { hidden: true },
  "san-pablo-theological-house": { hidden: true },
  "sister-handmaids-of-charity": { hidden: true },
  "sister-oblates-of-the-holy-spirit": { hidden: true },
  "st-bridget-s-convent": { hidden: true },
  "st-mary-s-pre-novitiate": { hidden: true },
  "svd-postulancy": { hidden: true },

  // Retreat houses and spirituality centers: booked retreats, not drop-in day-trip stops.
  "betania-retreat-house": { hidden: true },
  "bethlehem-retreat-house": { hidden: true },
  "canossa-house-of-spirituality-1939": { hidden: true },
  "canossa-house-of-spirituality-6882": { hidden: true },
  "canossa-house-of-spirituality-7702": { hidden: true },
  "fmm-retreat-house": { hidden: true },
  "marello-retreat-house": { hidden: true },
  "saint-scholastica-s-center-of-spirituality": { hidden: true },
  "tagaste-retreat-house-9364": { hidden: true },
  "tagaste-retreat-house-9365": { hidden: true },
};
