import { useState, useEffect } from "react";
import backend from "~backend/client";
import type { AvailabilitySlot } from "~backend/healthcare/availability";
import { Loader2, ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface Props {
  professionalId: string;
  onSelect: (isoDateTime: string) => void;
  selected: string;
}

function generateSlots(slots: AvailabilitySlot[], date: Date): string[] {
  const dow = date.getDay();
  const daySlots = slots.filter((s) => s.dayOfWeek === dow);
  const times: string[] = [];
  for (const s of daySlots) {
    const [sh, sm] = s.startTime.split(":").map(Number);
    const [eh, em] = s.endTime.split(":").map(Number);
    const startMins = sh * 60 + sm;
    const endMins = eh * 60 + em;
    const dur = s.slotDurationMins;
    for (let m = startMins; m + dur <= endMins; m += dur) {
      const h = Math.floor(m / 60).toString().padStart(2, "0");
      const min = (m % 60).toString().padStart(2, "0");
      times.push(`${h}:${min}`);
    }
  }
  return times;
}

function formatIso(date: Date, time: string): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(date);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

function getWeekDates(weekOffset: number): Date[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + weekOffset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });
}

export default function AvailabilityPicker({ professionalId, onSelect, selected }: Props) {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    setLoading(true);
    backend.healthcare.getAvailability({ id: professionalId })
      .then((resp) => setSlots(resp.slots))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [professionalId]);

  const weekDates = getWeekDates(weekOffset);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const availableDows = new Set(slots.map((s) => s.dayOfWeek));
  const dateSlots = selectedDate ? generateSlots(slots, selectedDate) : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="w-5 h-5 animate-spin text-teal-400" />
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500 text-sm">
        No availability schedule set for this provider. Contact them directly.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { setWeekOffset((w) => w - 1); setSelectedDate(null); }}
          disabled={weekOffset === 0}
          className="text-gray-400 hover:text-white p-1 disabled:opacity-30"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-xs text-gray-400">
          {weekDates[0].toLocaleDateString("en-IN", { month: "short", day: "numeric" })} –{" "}
          {weekDates[6].toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { setWeekOffset((w) => w + 1); setSelectedDate(null); }}
          className="text-gray-400 hover:text-white p-1"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekDates.map((date) => {
          const dow = date.getDay();
          const isPast = date < today;
          const hasSlots = availableDows.has(dow);
          const isSelected = selectedDate?.toDateString() === date.toDateString();
          return (
            <button
              key={date.toISOString()}
              disabled={isPast || !hasSlots}
              onClick={() => { setSelectedDate(date); onSelect(""); }}
              className={`flex flex-col items-center py-2 px-1 rounded-xl text-xs transition-all border ${
                isSelected
                  ? "bg-teal-500 border-teal-400 text-white"
                  : isPast || !hasSlots
                  ? "border-transparent text-gray-700 cursor-not-allowed"
                  : "border-gray-700 text-gray-300 hover:border-teal-500/50 hover:text-teal-300"
              }`}
            >
              <span className="font-medium">{DAY_NAMES[dow]}</span>
              <span className="mt-0.5">{date.getDate()}</span>
              {!isPast && hasSlots && !isSelected && (
                <span className="w-1 h-1 rounded-full bg-teal-400 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div>
          <p className="text-xs text-gray-400 mb-2 flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5" />
            {DAY_FULL[selectedDate.getDay()]}, {selectedDate.toLocaleDateString("en-IN", { month: "long", day: "numeric" })}
          </p>
          {dateSlots.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-2">No slots on this day.</p>
          ) : (
            <div className="grid grid-cols-4 gap-1.5">
              {dateSlots.map((time) => {
                const iso = formatIso(selectedDate, time);
                const isSelected = selected === iso;
                const isPast = new Date(iso) <= new Date();
                return (
                  <button
                    key={time}
                    disabled={isPast}
                    onClick={() => onSelect(iso)}
                    className={`py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      isSelected
                        ? "bg-teal-500 border-teal-400 text-white"
                        : isPast
                        ? "border-transparent text-gray-700 cursor-not-allowed"
                        : "border-gray-700 text-gray-300 hover:border-teal-500/50 hover:text-teal-300"
                    }`}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
