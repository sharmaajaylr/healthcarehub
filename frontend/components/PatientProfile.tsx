import { useState, useEffect, useCallback, useRef } from "react";
import backend from "~backend/client";
import type { Professional } from "~backend/healthcare/types";
import type { HealthRecord } from "~backend/patients/records";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { getAuthBackend } from "@/lib/authClient";
import { AuthUser } from "@/lib/auth";
import { LangCode } from "@/lib/i18n";
import BookingChat from "@/components/BookingChat";
import {
  ArrowLeft, Loader2, CalendarDays, Heart, HeartOff, X,
  Clock, CheckCircle2, XCircle, Calendar, FileText, Upload,
  Download, RefreshCw, AlertCircle, Video, MessageSquare,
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
  meetingUrl: string | null;
}

type ProfileTab = "bookings" | "favourites" | "records";

function statusIcon(status: string) {
  if (status === "confirmed") return <CheckCircle2 className="w-4 h-4 text-green-400" />;
  if (status === "cancelled") return <XCircle className="w-4 h-4 text-red-400" />;
  return <Clock className="w-4 h-4 text-amber-400" />;
}

const RECORD_TYPES = [
  { value: "lab_report", label: "Lab Report" },
  { value: "prescription", label: "Prescription" },
  { value: "imaging", label: "Imaging" },
  { value: "discharge_summary", label: "Discharge Summary" },
  { value: "other", label: "Other" },
];

export default function PatientProfile({ user, onBack, lang }: Props) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [favourites, setFavourites] = useState<Professional[]>([]);
  const [records, setRecords] = useState<HealthRecord[]>([]);

  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadingFavourites, setLoadingFavourites] = useState(false);
  const [hasLoadedFavourites, setHasLoadedFavourites] = useState(false);
  const [favouritesError, setFavouritesError] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [hasLoadedRecords, setHasLoadedRecords] = useState(false);
  const [recordsError, setRecordsError] = useState(false);

  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [removingFavId, setRemovingFavId] = useState<string | null>(null);
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");

  const [uploadingRecord, setUploadingRecord] = useState(false);
  const [uploadForm, setUploadForm] = useState({ recordType: "lab_report", bookingId: "" });
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    setFavouritesError(false);
    try {
      const resp = await authBe.patients.getFavourites();
      setFavourites(resp.professionals);
      setHasLoadedFavourites(true);
    } catch (err) {
      console.error(err);
      setFavouritesError(true);
      setHasLoadedFavourites(true);
      toast({ title: "Error", description: "Failed to load favourites.", variant: "destructive" });
    } finally {
      setLoadingFavourites(false);
    }
  }, []);

  const fetchRecords = useCallback(async () => {
    setLoadingRecords(true);
    setRecordsError(false);
    try {
      const resp = await authBe.patients.listMyHealthRecords();
      setRecords(resp.records);
      setHasLoadedRecords(true);
    } catch (err) {
      console.error(err);
      setRecordsError(true);
      setHasLoadedRecords(true);
      toast({ title: "Error", description: "Failed to load health records.", variant: "destructive" });
    } finally {
      setLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "bookings") fetchBookings();
    if (activeTab === "favourites" && !hasLoadedFavourites) fetchFavourites();
    if (activeTab === "records" && !hasLoadedRecords) fetchRecords();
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingRecord(true);
    try {
      const fileData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(",")[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      await authBe.patients.uploadHealthRecord({
        fileName: file.name,
        recordType: uploadForm.recordType,
        bookingId: uploadForm.bookingId.trim() || undefined,
        fileData,
        contentType: file.type,
      });

      toast({ title: "Record uploaded successfully!" });
      setUploadForm({ recordType: "lab_report", bookingId: "" });
      if (fileInputRef.current) fileInputRef.current.value = "";
      await fetchRecords();
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error", description: err?.message ?? "Failed to upload record.", variant: "destructive" });
    } finally {
      setUploadingRecord(false);
    }
  };

  const upcoming = bookings.filter((b) => b.status !== "cancelled" && new Date(b.requestedAt) > new Date());
  const past = bookings.filter((b) => b.status === "cancelled" || new Date(b.requestedAt) <= new Date());

  const TABS: { id: ProfileTab; label: string; icon: React.ElementType }[] = [
    { id: "bookings", label: "My Bookings", icon: CalendarDays },
    { id: "favourites", label: "Favourite Doctors", icon: Heart },
    { id: "records", label: "Health Records", icon: FileText },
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
                        userId={user.id}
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
                        userId={user.id}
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
          ) : favouritesError ? (
            <div className="flex flex-col items-center py-16 gap-4">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-gray-400">Failed to load favourite doctors.</p>
              <Button
                size="sm"
                onClick={() => { setHasLoadedFavourites(false); fetchFavourites(); }}
                className="gap-2 bg-teal-600 hover:bg-teal-700 text-white"
              >
                <RefreshCw className="w-4 h-4" /> Retry
              </Button>
            </div>
          ) : hasLoadedFavourites && favourites.length === 0 ? (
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

      {activeTab === "records" && (
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Upload className="w-4 h-4 text-teal-400" /> Upload Health Record
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Record Type</label>
                <select
                  value={uploadForm.recordType}
                  onChange={(e) => setUploadForm((f) => ({ ...f, recordType: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2"
                >
                  {RECORD_TYPES.map((rt) => (
                    <option key={rt.value} value={rt.value}>{rt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Booking ID (optional)</label>
                <Input
                  placeholder="Link to a booking..."
                  value={uploadForm.bookingId}
                  onChange={(e) => setUploadForm((f) => ({ ...f, bookingId: e.target.value }))}
                  className="bg-gray-800 border-gray-700 text-white text-sm placeholder:text-gray-600"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                disabled={uploadingRecord}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingRecord}
                className="bg-teal-600 hover:bg-teal-700 text-white gap-2"
              >
                {uploadingRecord ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {uploadingRecord ? "Uploading..." : "Choose File & Upload"}
              </Button>
              <p className="text-xs text-gray-500">PDF, JPEG, PNG, DOC supported</p>
            </div>
          </div>

          {loadingRecords ? (
            <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-teal-400 animate-spin" /></div>
          ) : recordsError ? (
            <div className="flex flex-col items-center py-12 gap-4">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-gray-400">Failed to load health records.</p>
              <Button
                size="sm"
                onClick={() => { setHasLoadedRecords(false); fetchRecords(); }}
                className="gap-2 bg-teal-600 hover:bg-teal-700 text-white"
              >
                <RefreshCw className="w-4 h-4" /> Retry
              </Button>
            </div>
          ) : hasLoadedRecords && records.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No health records uploaded yet.</div>
          ) : (
            <div className="space-y-3">
              {records.map((r) => (
                <div key={r.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">{r.fileName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
                        {RECORD_TYPES.find((rt) => rt.value === r.recordType)?.label ?? r.recordType}
                      </span>
                      {r.bookingId && (
                        <span className="text-xs text-gray-500">Booking: {r.bookingId.slice(0, 8)}...</span>
                      )}
                    </div>
                    <p className="text-gray-600 text-xs mt-0.5">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  <a
                    href={r.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-400 hover:text-teal-300 transition-colors flex-shrink-0"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BookingCard({ booking: b, onCancel, cancellingId, onReschedule, rescheduleTarget, rescheduleDate, onRescheduleDateChange, onRescheduleConfirm, reschedulingId, userId }: {
  booking: Booking;
  onCancel: (id: string) => void;
  cancellingId: string | null;
  onReschedule: (id: string) => void;
  rescheduleTarget: string | null;
  rescheduleDate: string;
  onRescheduleDateChange: (val: string) => void;
  onRescheduleConfirm: (id: string) => void;
  reschedulingId: string | null;
  userId: string;
}) {
  const [chatOpen, setChatOpen] = useState(false);
  const isRescheduling = rescheduleTarget === b.id;
  const showMeetingLink = b.status === "confirmed" && b.consultationMode === "online" && b.meetingUrl;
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
          {showMeetingLink && (
            <a
              href={b.meetingUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg bg-teal-500/15 border border-teal-500/30 text-teal-400 hover:bg-teal-500/25 transition-colors text-xs font-medium"
            >
              <Video className="w-3.5 h-3.5" /> Join Video Consultation
            </a>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => setChatOpen((o) => !o)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-teal-400 hover:bg-teal-500/10 transition-colors"
            title="Chat"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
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
      {chatOpen && (
        <div className="mt-3 pt-3 border-t border-gray-800">
          <BookingChat bookingId={b.id} currentUserId={userId} currentUserRole="patient" />
        </div>
      )}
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
