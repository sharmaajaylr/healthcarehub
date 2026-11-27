import { useState, useEffect, useCallback } from "react";
import backend from "~backend/client";
import type { Professional } from "~backend/healthcare/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { getAuthBackend } from "@/lib/authClient";
import { AuthUser } from "@/lib/auth";
import { LangCode } from "@/lib/i18n";
import {
  ArrowLeft, Loader2, CalendarDays, Heart, HeartOff, X,
  Clock, CheckCircle2, XCircle, Calendar,
} from "lucide-react";

interface Props {
  user: AuthUser;
  onBack: () => void;
  lang: LangCode;
}

interface Booking {
  id: string;
  professionalId: string;
  patientName: string;
  contactEmail: string;
  consultationMode: string;
  requestedAt: string;
  status: string;
  createdAt: string;
}

type ProfileTab = "bookings" | "favourites";

function statusIcon(status: string) {
  if (status === "confirmed") return <CheckCircle2 className="w-4 h-4 text-green-400" />;
  if (status === "cancelled") return <XCircle className="w-4 h-4 text-red-400" />;
  return <Clock className="w-4 h-4 text-amber-400" />;
}

function statusColor(status: string) {
  if (status === "confirmed") return "text-green-400 bg-green-500/10 border-green-500/20";
  if (status === "cancelled") return "text-red-400 bg-red-500/10 border-red-500/20";
  return "text-amber-400 bg-amber-500/10 border-amber-500/20";
}

export default function PatientProfile({ user, onBack, lang }: Props) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [favourites, setFavourites] = useState<Professional[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadingFavourites, setLoadingFavourites] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [removingFavId, setRemovingFavId] = useState<string | null>(null);
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const { toast } = useToast();

  const authBe = getAuthBackend();

  const fetchBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const resp = await authBe.patients.getMyBookings();
      setBookings(resp.bookings);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load bookings.", variant: "destructive" });
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const fetchFavourites = useCallback(async () => {
    setLoadingFavourites(true);
    try {
      const resp = await authBe.patients.getFavourites();
      setFavourites(resp.professionals);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load favourites.", variant: "destructive" });
    } finally {
      setLoadingFavourites(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "bookings") fetchBookings();
    if (activeTab === "favourites") fetchFavourites();
  }, [activeTab]);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      const updated = await authBe.patients.cancelMyBooking({ id: bookingId });
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? { ...b, status: updated.status } : b)));
      toast({ title: "Booking cancelled." });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to cancel booking.", variant: "destructive" });
    } finally {
      setCancellingId(null);
    }
  };

  const handleReschedule = async (bookingId: string) => {
    if (!rescheduleDate) {
      toast({ title: "Please select a date and time.", variant: "destructive" });
      return;
    }
    setReschedulingId(bookingId);
    try {
      const updated = await authBe.patients.rescheduleMyBooking({ id: bookingId, requestedAt: new Date(rescheduleDate).toISOString() });
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? { ...b, requestedAt: updated.requestedAt } : b)));
      setRescheduleTarget(null);
      setRescheduleDate("");
      toast({ title: "Booking rescheduled!" });
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error", description: err?.message ?? "Failed to reschedule booking.", variant: "destructive" });
    } finally {
      setReschedulingId(null);
    }
  };

  const handleRemoveFavourite = async (professionalId: string) => {
    setRemovingFavId(professionalId);
    try {
      await authBe.patients.removeFavourite({ professionalId });
      setFavourites((prev) => prev.filter((p) => p.id !== professionalId));
      toast({ title: "Removed from favourites." });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to remove favourite.", variant: "destructive" });
    } finally {
      setRemovingFavId(null);
    }
  };

  const upcoming = bookings.filter((b) => b.status !== "cancelled" && new Date(b.requestedAt) > new Date());
  const past = bookings.filter((b) => b.status === "cancelled" || new Date(b.requestedAt) <= new Date());

  const TABS: { id: ProfileTab; label: string; icon: React.ElementType }[] = [
    { id: "bookings", label: "My Bookings", icon: CalendarDays },
    { id: "favourites", label: "Favourite Doctors", icon: Heart },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-gray-400 hover:text-white gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
      </div>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-600 flex items-center justify-center font-bold text-white text-xl">
          {user.name[0]}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{user.name}</h1>
          <p className="text-gray-400 text-sm">{user.email}</p>
          <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-400">{user.role}</span>
        </div>
      </div>

      <div className="flex gap-1 mb-6 bg-gray-900 border border-gray-800 p-1 rounded-xl">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === id ? "bg-teal-500 text-white shadow" : "text-gray-400 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {activeTab === "bookings" && (
        <div className="space-y-6">
          {loadingBookings ? (
            <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-teal-400 animate-spin" /></div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No bookings yet.</div>
          ) : (
            <>
              {upcoming.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Upcoming</h3>
                  <div className="space-y-3">
                    {upcoming.map((b) => (
                      <BookingCard
                        key={b.id}
                        booking={b}
                        onCancel={handleCancel}
                        cancellingId={cancellingId}
                        onReschedule={(id) => { setRescheduleTarget(id || null); setRescheduleDate(""); }}
                        rescheduleTarget={rescheduleTarget}
                        rescheduleDate={rescheduleDate}
                        onRescheduleDateChange={setRescheduleDate}
                        onRescheduleConfirm={handleReschedule}
                        reschedulingId={reschedulingId}
                      />
                    ))}
                  </div>
                </div>
              )}
              {past.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Past / Cancelled</h3>
                  <div className="space-y-3">
                    {past.map((b) => (
                      <BookingCard
                        key={b.id}
                        booking={b}
                        onCancel={handleCancel}
                        cancellingId={cancellingId}
                        onReschedule={() => {}}
                        rescheduleTarget={null}
                        rescheduleDate=""
                        onRescheduleDateChange={() => {}}
                        onRescheduleConfirm={() => {}}
                        reschedulingId={null}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === "favourites" && (
        <div>
          {loadingFavourites ? (
            <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-teal-400 animate-spin" /></div>
          ) : favourites.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No favourite doctors yet. Click the heart icon on a doctor's profile to save them.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {favourites.map((p) => (
                <div key={p.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center font-bold text-white flex-shrink-0">
                    {p.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm truncate">{p.name}</p>
                    <p className="text-teal-400 text-xs">{p.specialty}</p>
                    <p className="text-gray-500 text-xs">{p.location}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveFavourite(p.id)}
                    disabled={removingFavId === p.id}
                    className="text-red-400 hover:text-red-300 transition-colors flex-shrink-0"
                  >
                    {removingFavId === p.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <HeartOff className="w-4 h-4" />}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BookingCard({ booking: b, onCancel, cancellingId, onReschedule, rescheduleTarget, rescheduleDate, onRescheduleDateChange, onRescheduleConfirm, reschedulingId }: {
  booking: Booking;
  onCancel: (id: string) => void;
  cancellingId: string | null;
  onReschedule: (id: string) => void;
  rescheduleTarget: string | null;
  rescheduleDate: string;
  onRescheduleDateChange: (val: string) => void;
  onRescheduleConfirm: (id: string) => void;
  reschedulingId: string | null;
}) {
  const isRescheduling = rescheduleTarget === b.id;
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          {b.status === "confirmed" ? <CheckCircle2 className="w-5 h-5 text-green-400" /> :
           b.status === "cancelled" ? <XCircle className="w-5 h-5 text-red-400" /> :
           <Clock className="w-5 h-5 text-amber-400" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
              b.status === "confirmed" ? "text-green-400 bg-green-500/10 border-green-500/20" :
              b.status === "cancelled" ? "text-red-400 bg-red-500/10 border-red-500/20" :
              "text-amber-400 bg-amber-500/10 border-amber-500/20"
            }`}>{b.status}</span>
            <span className="text-xs text-gray-500">{b.consultationMode}</span>
          </div>
          <p className="text-white font-medium text-sm">{b.patientName}</p>
          <p className="text-gray-400 text-xs mt-0.5">{new Date(b.requestedAt).toLocaleString()}</p>
        </div>
        {b.status === "pending" && (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Button
              size="sm"
              onClick={() => onReschedule(b.id)}
              disabled={cancellingId === b.id || reschedulingId === b.id}
              className="h-7 text-xs bg-blue-600/80 hover:bg-blue-600 text-white gap-1"
            >
              <Calendar className="w-3 h-3" />
              Reschedule
            </Button>
            <Button
              size="sm"
              onClick={() => onCancel(b.id)}
              disabled={cancellingId === b.id || reschedulingId === b.id}
              className="h-7 text-xs bg-red-600/80 hover:bg-red-600 text-white gap-1"
            >
              {cancellingId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <X className="w-3 h-3" />}
              Cancel
            </Button>
          </div>
        )}
      </div>
      {isRescheduling && (
        <div className="mt-3 pt-3 border-t border-gray-800 flex items-center gap-2">
          <Input
            type="datetime-local"
            value={rescheduleDate}
            onChange={(e) => onRescheduleDateChange(e.target.value)}
            min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
            className="bg-gray-800 border-gray-700 text-white text-xs h-8 flex-1"
          />
          <Button
            size="sm"
            onClick={() => onRescheduleConfirm(b.id)}
            disabled={reschedulingId === b.id}
            className="h-8 text-xs bg-teal-600 hover:bg-teal-700 text-white gap-1"
          >
            {reschedulingId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
            Confirm
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => { onRescheduleDateChange(""); onReschedule(""); }}
            className="h-8 text-xs text-gray-400"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}
    </div>
  );
}
