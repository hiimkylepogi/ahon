import type { TimeWindow } from "./places";

/** "13:30" -> "1:30PM", "11:00" -> "11AM". */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 && h < 24 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, "0")}${suffix}` : `${h12}${suffix}`;
}

export const formatWindow = (w: TimeWindow) => `${formatTime(w.from)}–${formatTime(w.to)}`;
