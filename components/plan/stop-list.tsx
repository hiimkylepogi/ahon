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
import { typeLabel } from "@/lib/places";
import { formatDuration, formatMinutes, type ScheduledStop } from "@/lib/schedule";

export function StopList({
  schedule,
  activeId,
  onHover,
  onReorder,
  onRemove,
}: {
  schedule: ScheduledStop[];
  activeId: string | null;
  onHover: (id: string | null) => void;
  onReorder: (ids: string[]) => void;
  onRemove: (id: string) => void;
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
}: {
  stop: ScheduledStop;
  number: number;
  active: boolean;
  onHover: (id: string | null) => void;
  onRemove: (id: string) => void;
}) {
  const { place, arrive, leave, legBefore, warnings } = stop;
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
      {legBefore && !isDragging && (
        <p className="flex items-center gap-2 py-1 pl-[5.25rem] text-xs text-moss">
          <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current">
            <path d="M2.5 10.5V8l1.5-3.5h8L13.5 8v2.5M2.5 10.5h11M4.5 12.5v-2M11.5 12.5v-2" strokeWidth="1.3" strokeLinejoin="round" />
          </svg>
          {formatDuration(legBefore.minutes)} byahe · {legBefore.km.toFixed(1)} km
          {legBefore.estimated && <span className="opacity-70">(tantya)</span>}
        </p>
      )}

      <div className="flex gap-3">
        <div className="w-[4.5rem] shrink-0 pt-3 text-right tabular-nums">
          <p className="text-sm font-semibold">{formatMinutes(arrive)}</p>
          <p className="text-xs text-moss">hanggang {formatMinutes(leave)}</p>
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
            aria-label={`Ilipat ang ${place.name}`}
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
            <p className="text-xs text-moss">
              {typeLabel(place.type)} · ~{place.stayMinutes} mins
            </p>
            {warnings.map((w) => (
              <p
                key={w.text}
                className={`mt-2 rounded-lg px-3 py-1.5 text-xs ${w.kind === "busy" ? "bg-busy/10 text-busy" : "bg-ink/5 text-ink"}`}
              >
                {w.text}
              </p>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onRemove(place.id)}
            aria-label={`Tanggalin ang ${place.name}`}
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
