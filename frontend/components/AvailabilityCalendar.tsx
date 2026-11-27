import { useState, useEffect } from "react";
import backend from "~backend/client";
import type { AvailabilitySlot } from "~backend/healthcare/availability";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAY_NAMES = ["Su","Mo","Tu","We","Th","Fr","Sa"];

interface Props {
  professionalId: string;
  onDaySelect: (date: Date) => void;
  selectedDate: Date | null;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export default function AvailabilityCalendar({ professionalId, onDaySelect, selectedDate }: Props) {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  useEffect(() => {
    setLoading(true);
    backend.healthcare.getAvailability({ id: professionalId })
      .then((resp) => setSlots(resp.slots))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [professionalId]);

  const availableDows = new Set(slots.map((s) => s.dayOfWeek));

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const isPrevDisabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDow = getFirstDayOfWeek(viewYear, viewMonth);

  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="w-5 h-5 animate-spin text-teal-400" />
      </div>
    );
  }

  if (slots.length === 0) return null;

  return (
    <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-3 mb-3">
      <div className="flex items-center justify-between mb-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={prevMonth}
          disabled={isPrevDisabled}
          className="p-1 text-gray-400 hover:text-white disabled:opacity-30"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-xs font-semibold text-gray-200">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={nextMonth}
          className="p-1 text-gray-400 hover:text-white"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs text-gray-600 font-medium py-0.5">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} />;
          }

          const date = new Date(viewYear, viewMonth, day);
          date.setHours(0, 0, 0, 0);
          const dow = date.getDay();
          const isPast = date < today;
          const hasSlots = availableDows.has(dow);
          const isSelected = selectedDate?.toDateString() === date.toDateString();
          const isToday = date.toDateString() === today.toDateString();

          return (
            <button
              key={day}
              disabled={isPast || !hasSlots}
              onClick={() => onDaySelect(date)}
              className={`relative flex flex-col items-center justify-center rounded-lg py-1.5 text-xs transition-all ${
                isSelected
                  ? "bg-teal-500 text-white font-semibold"
                  : isPast || !hasSlots
                  ? "text-gray-700 cursor-not-allowed"
                  : isToday
                  ? "border border-teal-500/40 text-teal-300 hover:bg-teal-500/20"
                  : "text-gray-300 hover:bg-gray-700/60 hover:text-white"
              }`}
            >
              {day}
              {!isPast && hasSlots && !isSelected && (
                <span className="w-1 h-1 rounded-full bg-teal-400 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 mt-3 pt-2 border-t border-gray-700/50">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-teal-400" />
          <span className="text-xs text-gray-500">Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-teal-500" />
          <span className="text-xs text-gray-500">Selected</span>
        </div>
      </div>
    </div>
  );
}
