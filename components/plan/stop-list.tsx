"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useI18n } from "@/components/i18n-provider";
import type { Dict } from "@/lib/i18n";
import {
  formatDuration,
  formatMinutes,
  STAY_MAX,
  STAY_MIN,
  STAY_STEP,
  legTime,
  type Leg,
  type ScheduledStop,
  type Warning,
} from "@/lib/schedule";

export function StopList({
  schedule,
  activeId,
  onHover,
  onReorder,
  onRemove,
  onStay,
}: {
  schedule: ScheduledStop[];
  activeId: string | null;
  onHover: (id: string | null) => void;
  onReorder: (ids: string[]) => void;
  onRemove: (id: string) => void;
  onStay: (id: string, minutes: number | null) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = schedule.map((s) => s.place.id);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol className="space-y-2">
          {schedule.map((s, i) => (
            <SortableStop
              key={s.place.id}
              stop={s}
              number={i + 1}
              active={s.place.id === activeId}
              onHover={onHover}
              onRemove={onRemove}
              onStay={onStay}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function SortableStop({
  stop,
  number,
  active,
  onHover,
  onRemove,
  onStay,
}: {
  stop: ScheduledStop;
  number: number;
  active: boolean;
  onHover: (id: string | null) => void;
  onRemove: (id: string) => void;
  onStay: (id: string, minutes: number | null) => void;
}) {
  const { t } = useI18n();
  const { place, stay, customStay, arrive, leave, legBefore, warnings } = stop;
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: place.id });

  return (
    <li
      ref={setNodeRef}
      id={`stop-${place.id}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`scroll-mt-6 ${isDragging ? "relative z-10" : ""}`}
      onMouseEnter={() => onHover(place.id)}
      onMouseLeave={() => onHover(null)}
    >
      {legBefore && !isDragging && <LegLine leg={legBefore} />}

      <div className="flex gap-3">
        <div className="w-[4.5rem] shrink-0 pt-3 text-right tabular-nums">
          <p className="text-sm font-semibold">{formatMinutes(arrive)}</p>
          <p className="text-xs text-moss">{t.plan.until(formatMinutes(leave))}</p>
        </div>

        <div
          className={`flex min-w-0 flex-1 items-start gap-3 rounded-2xl bg-white p-3 ring-1 transition ${
            isDragging ? "shadow-lg ring-pine" : active ? "ring-2 ring-pine" : "ring-ink/5"
          }`}
        >
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={t.plan.move(place.name)}
            className="mt-0.5 grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-moss hover:bg-fog active:cursor-grabbing"
          >
            <svg aria-hidden viewBox="0 0 10 16" className="h-4 w-2.5 fill-current">
              {[3, 8, 13].flatMap((y) => [<circle key={`a${y}`} cx="2.5" cy={y} r="1.3" />, <circle key={`b${y}`} cx="7.5" cy={y} r="1.3" />])}
            </svg>
          </button>

          <span
            className={`mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ${
              active ? "bg-ember" : "bg-pine"
            }`}
          >
            {number}
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-medium leading-snug">{place.name}</p>
            <p className="text-xs text-moss">{t.types[place.type]}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="text-moss">{t.plan.stayLabel}</span>
              <div className="inline-flex items-center rounded-full bg-fog" role="group" aria-label={t.plan.stayGroup(place.name)}>
                <StepButton label={t.plan.stayLess(place.name)} disabled={stay <= STAY_MIN} onClick={() => onStay(place.id, stay - STAY_STEP)}>
                  −
                </StepButton>
                <span className="min-w-14 text-center font-medium tabular-nums" aria-live="polite">
                  {formatDuration(stay)}
                </span>
                <StepButton label={t.plan.stayMore(place.name)} disabled={stay >= STAY_MAX} onClick={() => onStay(place.id, stay + STAY_STEP)}>
                  +
                </StepButton>
              </div>
              <span className="text-moss">{t.plan.leaveAt(formatMinutes(leave))}</span>
              {customStay && (
                <button
                  type="button"
                  onClick={() => onStay(place.id, null)}
                  className="text-moss underline underline-offset-2 hover:text-ink"
                >
                  {t.plan.stayReset(formatDuration(place.stayMinutes))}
                </button>
              )}
            </div>
            {warnings.map((w) => (
              <p
                key={warningText(t, w)}
                className={`mt-2 rounded-lg px-3 py-1.5 text-xs ${w.kind === "busy" ? "bg-busy/10 text-busy" : "bg-ink/5 text-ink"}`}
              >
                {warningText(t, w)}
              </p>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onRemove(place.id)}
            aria-label={t.plan.remove(place.name)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-moss hover:bg-fog hover:text-ink"
          >
            <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current">
              <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </li>
  );
}

/** The drive between two rows of the timeline: "13 mins drive · 6.7 km", plus any chokepoint traffic on it. */
export function LegLine({ leg }: { leg: Leg }) {
  const { t } = useI18n();
  const traffic = leg.traffic ?? [];
  return (
    <div className="py-1 pl-[5.25rem] text-xs">
      <p className="flex items-center gap-2 text-moss">
        <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 fill-none stroke-current">
          <path d="M2.5 10.5V8l1.5-3.5h8L13.5 8v2.5M2.5 10.5h11M4.5 12.5v-2M11.5 12.5v-2" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
        {t.plan.leg(formatDuration(legTime(leg)), leg.km.toFixed(1))}
        {leg.estimated && <span className="opacity-70">{t.plan.estimated}</span>}
      </p>
      {traffic.length > 0 && (
        <p className="mt-0.5 ml-[1.375rem] text-busy">
          {t.plan.trafficLabel} {traffic.map((d) => t.plan.trafficAt(d.name, formatDuration(d.minutes))).join(" · ")}{" "}
          <span className="opacity-70">({t.plan.trafficNote})</span>
        </p>
      )}
    </div>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-full text-base leading-none text-ink hover:bg-mist disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}

function warningText(t: Dict, w: Warning): string {
  return w.kind === "busy" ? t.warning.busy(w.window, w.weekend) : t.warning[w.reason](w.at);
}
