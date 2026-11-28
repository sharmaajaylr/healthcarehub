import { useState, useEffect, useCallback } from "react";
import backend from "~backend/client";
import type { AvailabilitySlot } from "~backend/healthcare/availability";
import type { TimeSlot } from "~backend/healthcare/slots";
import { Loader2, ChevronLeft, ChevronRight, CalendarDays, RefreshCw, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface Props {
  professionalId: string;
  onSelect: (isoDateTime: string) => void;
  selected: string;
  initialDate?: Date | null;
  contactEmail?: string;
  contactPhone?: string;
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

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AvailabilityPicker({ professionalId, onSelect, selected, initialDate, contactEmail, contactPhone }: Props) {
  const [scheduleSlots, setScheduleSlots] = useState<AvailabilitySlot[]>([]);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(initialDate ?? null);

  const fetchSchedule = () => {
    setLoadingSchedule(true);
    backend.healthcare.getAvailability({ id: professionalId })
      .then((resp) => setScheduleSlots(resp.slots))
      .catch(console.error)
      .finally(() => setLoadingSchedule(false));
  };

  const fetchSlotsForDate = useCallback(async (date: Date) => {
    setLoadingSlots(true);
    setAvailableSlots([]);
    try {
      const dateKey = formatDateKey(date);
      const resp = await backend.healthcare.getProfessionalSlots({ id: professionalId, date: dateKey });
      setAvailableSlots(resp.slots);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSlots(false);
    }
  }, [professionalId]);

  useEffect(() => {
    fetchSchedule();
  }, [professionalId]);

  useEffect(() => {
    if (!initialDate) return;
    setSelectedDate(initialDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const diffMs = initialDate.getTime() - startOfWeek.getTime();
    const diffWeeks = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
    setWeekOffset(Math.max(0, diffWeeks));
  }, [initialDate]);

  useEffect(() => {
    if (selectedDate) {
      fetchSlotsForDate(selectedDate);
    }
  }, [selectedDate, fetchSlotsForDate]);

  const weekDates = getWeekDates(weekOffset);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const availableDows = new Set(scheduleSlots.map((s) => s.dayOfWeek));

  if (loadingSchedule) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="w-5 h-5 animate-spin text-teal-400" />
      </div>
    );
  }

  if (scheduleSlots.length === 0) {
    return (
      <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-4 text-center space-y-3">
        <p className="text-gray-400 text-sm font-medium">No availability schedule set</p>
        <p className="text-gray-500 text-xs leading-relaxed">
          This provider hasn't published their schedule yet. Contact them directly to arrange an appointment.
        </p>
        {(contactEmail || contactPhone) && (
          <div className="flex flex-col gap-1.5 items-center">
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-1.5 text-teal-400 hover:text-teal-300 text-xs transition-colors"
              >
                <Mail className="w-3.5 h-3.5" /> {contactEmail}
              </a>
            )}
            {contactPhone && (
              <a
                href={`tel:${contactPhone}`}
                className="inline-flex items-center gap-1.5 text-teal-400 hover:text-teal-300 text-xs transition-colors"
              >
                <Phone className="w-3.5 h-3.5" /> {contactPhone}
              </a>
            )}
          </div>
        )}
        <Button
          size="sm"
          variant="ghost"
          onClick={fetchSchedule}
          className="text-gray-400 hover:text-white gap-1.5 mx-auto text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { setWeekOffset((w) => w - 1); setSelectedDate(null); setAvailableSlots([]); }}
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
          onClick={() => { setWeekOffset((w) => w + 1); setSelectedDate(null); setAvailableSlots([]); }}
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
          {loadingSlots ? (
            <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 text-teal-400 animate-spin" /></div>
          ) : availableSlots.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-2">No available slots on this day.</p>
          ) : availableSlots.filter((s) => s.available).length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-2">All slots are booked for this day.</p>
          ) : (
            <div className="grid grid-cols-4 gap-1.5">
              {availableSlots.filter((s) => s.available).map((slot) => {
                const isSelected = selected === slot.isoDateTime;
                return (
                  <button
                    key={slot.time}
                    onClick={() => onSelect(slot.isoDateTime)}
                    className={`py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      isSelected
                        ? "bg-teal-500 border-teal-400 text-white"
                        : "border-gray-700 text-gray-300 hover:border-teal-500/50 hover:text-teal-300"
                    }`}
                  >
                    {slot.time}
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
