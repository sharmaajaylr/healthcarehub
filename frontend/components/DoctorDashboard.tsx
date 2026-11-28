import { useState, useEffect } from "react";
import backend from "~backend/client";
import type { Professional } from "~backend/healthcare/types";
import type { AvailabilitySlot } from "~backend/healthcare/availability";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import BookingChat from "@/components/BookingChat";
import {
  TrendingUp, IndianRupee, Clock, CalendarDays, Users, CheckCircle2,
  Loader2, Pencil, ChevronRight, BarChart3, Wallet, CircleDollarSign,
  AlertCircle, Clock3, Plus, Trash2, Upload, ImageIcon, FileText, Save,
  Pill, Download, MessageSquare,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { AuthUser } from "@/lib/auth";
import { getAuthBackend } from "@/lib/authClient";
import { t, LangCode } from "@/lib/i18n";

interface Props {
  user: AuthUser;
  lang: LangCode;
}

interface EarningsSummary {
  earnings: {
    id: string; grossAmount: number; platformFee: number;
    doctorPayout: number; settled: boolean; createdAt: string;
  }[];
  totalGross: number;
  totalPlatformFee: number;
  totalDoctorPayout: number;
  settledPayout: number;
  pendingPayout: number;
}

interface Booking {
  id: string; patientName: string; consultationMode: string;
  requestedAt: string; status: string; contactEmail: string;
}

export default function DoctorDashboard({ user, lang }: Props) {
  const [activeTab, setActiveTab] = useState<"overview" | "bookings" | "availability" | "profile">("overview");
  const [professional, setProfessional] = useState<Professional | null>(null);
  const [earnings, setEarnings] = useState<EarningsSummary | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingEarnings, setLoadingEarnings] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const { toast } = useToast();

  const [editFee, setEditFee] = useState("");
  const [editAvail, setEditAvail] = useState("");
  const [editBio, setEditBio] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [newSlot, setNewSlot] = useState({ dayOfWeek: "1", startTime: "09:00", endTime: "17:00", slotDurationMins: "30" });

  const [notesOpenId, setNotesOpenId] = useState<string | null>(null);
  const [notesText, setNotesText] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);

  const [chatOpenId, setChatOpenId] = useState<string | null>(null);
  const [prescriptionOpenId, setPrescriptionOpenId] = useState<string | null>(null);
  const [prescriptionForm, setPrescriptionForm] = useState<Record<string, { medicineName: string; dosage: string; frequency: string; duration: string; instructions: string }>>({});
  const [savingPrescriptionId, setSavingPrescriptionId] = useState<string | null>(null);
  const [downloadingPdfId, setDownloadingPdfId] = useState<string | null>(null);

  useEffect(() => {
    backend.healthcare.getMyProfessionalProfile()
      .then((p) => {
        setProfessional(p);
        setEditFee(String(p.consultationFee));
        setEditAvail(p.availability);
        setEditBio(p.bio);
        setPreviewImageUrl(p.profileImageUrl || null);
      })
      .catch(() => setProfileError(true))
      .finally(() => setLoadingProfile(false));
  }, []);

  useEffect(() => {
    if (!professional) return;
    setLoadingEarnings(true);
    backend.platform.getEarnings({ professionalId: professional.id })
      .then(setEarnings)
      .catch(console.error)
      .finally(() => setLoadingEarnings(false));

    setLoadingBookings(true);
    getAuthBackend().bookings.listBookingsByProfessional({ id: professional.id })
      .then((resp) => setBookings(resp.bookings))
      .catch(console.error)
      .finally(() => setLoadingBookings(false));

    setLoadingAvailability(true);
    backend.healthcare.getAvailability({ id: professional.id })
      .then((resp) => setAvailabilitySlots(resp.slots))
      .catch(console.error)
      .finally(() => setLoadingAvailability(false));
  }, [professional]);

  const handleImageUpload = async (file: File) => {
    if (!professional) return;
    setUploadingImage(true);
    try {
      const authBe = getAuthBackend();
      const { uploadUrl, publicUrl } = await authBe.healthcare.getProfileImageUploadUrl({
        id: professional.id,
        contentType: file.type,
      });
      await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      const updated = await authBe.healthcare.updateProfessional({
        id: professional.id,
        profileImageUrl: publicUrl,
      });
      setProfessional(updated);
      setPreviewImageUrl(publicUrl);
      toast({ title: "Profile image updated!" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to upload image.", variant: "destructive" });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!professional) return;
    setSavingProfile(true);
    try {
      const fee = parseInt(editFee, 10);
      const updated = await backend.healthcare.updateProfessional({
        id: professional.id,
        consultationFee: isNaN(fee) ? professional.consultationFee : fee,
        availability: editAvail,
        bio: editBio,
      });
      setProfessional(updated);
      toast({ title: "Profile updated!" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    } finally {
      setSavingProfile(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
      </div>
    );
  }

  const handleSaveAvailability = async () => {
    if (!professional) return;
    setSavingAvailability(true);
    try {
        const resp = await getAuthBackend().healthcare.putAvailability({
        id: professional.id,
        slots: availabilitySlots.map((s) => ({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          slotDurationMins: s.slotDurationMins,
        })),
      });
      setAvailabilitySlots(resp.slots);
      toast({ title: "Availability saved!" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to save availability.", variant: "destructive" });
    } finally {
      setSavingAvailability(false);
    }
  };

  const handleAddSlot = () => {
    const dow = parseInt(newSlot.dayOfWeek, 10);
    const dur = parseInt(newSlot.slotDurationMins, 10);
    if (newSlot.startTime >= newSlot.endTime) {
      toast({ title: "Error", description: "Start time must be before end time.", variant: "destructive" });
      return;
    }
    setAvailabilitySlots((prev) => [
      ...prev,
      { id: `new-${Date.now()}`, professionalId: professional?.id ?? "", dayOfWeek: dow, startTime: newSlot.startTime, endTime: newSlot.endTime, slotDurationMins: dur },
    ]);
  };

  const handleRemoveSlot = (idx: number) => {
    setAvailabilitySlots((prev) => prev.filter((_, i) => i !== idx));
  };

  const getDefaultPrescriptionForm = () => ({ medicineName: "", dosage: "", frequency: "", duration: "", instructions: "" });

  const handleSavePrescription = async (bookingId: string) => {
    const form = prescriptionForm[bookingId];
    if (!form?.medicineName.trim() || !form?.dosage.trim() || !form?.frequency.trim() || !form?.duration.trim()) {
      toast({ title: "Error", description: "All fields except instructions are required.", variant: "destructive" });
      return;
    }
    setSavingPrescriptionId(bookingId);
    try {
      const authBe = getAuthBackend();
      await authBe.bookings.createPrescription({
        id: bookingId,
        medicineName: form.medicineName,
        dosage: form.dosage,
        frequency: form.frequency,
        duration: form.duration,
        instructions: form.instructions || undefined,
      });
      toast({ title: "Prescription saved!" });
      setPrescriptionOpenId(null);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to save prescription.", variant: "destructive" });
    } finally {
      setSavingPrescriptionId(null);
    }
  };

  const handleDownloadPrescriptionPdf = async (bookingId: string, patientName: string) => {
    setDownloadingPdfId(bookingId);
    try {
      const authBe = getAuthBackend();
      const p = await authBe.bookings.getPrescription({ id: bookingId });
      const html = `<!DOCTYPE html><html><head><title>Prescription</title><style>
        body{font-family:Georgia,serif;max-width:600px;margin:40px auto;color:#111}
        h1{font-size:22px;border-bottom:2px solid #111;padding-bottom:8px}
        .row{margin:6px 0;font-size:14px}
        .label{font-weight:bold;display:inline-block;width:120px}
        .rx{font-size:28px;font-style:italic;margin:16px 0 8px}
        .footer{font-size:11px;color:#666;border-top:1px solid #ccc;padding-top:8px;margin-top:24px}
        @media print{button{display:none}}
      </style></head><body>
        <h1>Medical Prescription</h1>
        <div class="row"><span class="label">Patient:</span> ${p.patientName}</div>
        <div class="row"><span class="label">Date:</span> ${new Date(p.createdAt).toLocaleDateString()}</div>
        <div class="rx">Rx</div>
        <div class="row"><span class="label">Medicine:</span> ${p.medicineName}</div>
        <div class="row"><span class="label">Dosage:</span> ${p.dosage}</div>
        <div class="row"><span class="label">Frequency:</span> ${p.frequency}</div>
        <div class="row"><span class="label">Duration:</span> ${p.duration}</div>
        ${p.instructions ? `<div class="row"><span class="label">Instructions:</span> ${p.instructions}</div>` : ""}
        <div class="footer">HealthCare Hub &ndash; This prescription is digitally generated.</div>
        <script>window.onload=()=>{window.print()}</script>
      </body></html>`;
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const win = window.open(url, "_blank");
      if (!win) {
        const a = document.createElement("a");
        a.href = url;
        a.download = `prescription-${patientName.replace(/\s+/g, "-").toLowerCase()}.html`;
        a.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to download prescription.", variant: "destructive" });
    } finally {
      setDownloadingPdfId(null);
    }
  };

  const handleSaveNote = async (bookingId: string) => {
    setSavingNoteId(bookingId);
    try {
      const authBe = getAuthBackend();
      await authBe.bookings.createNote({ id: bookingId, notes: notesText[bookingId] ?? "" });
      toast({ title: "Notes saved!" });
      setNotesOpenId(null);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to save notes.", variant: "destructive" });
    } finally {
      setSavingNoteId(null);
    }
  };

  const TABS = [
    { id: "overview", label: t("dashboard.earnings", lang), icon: BarChart3 },
    { id: "bookings", label: t("dashboard.bookings", lang), icon: CalendarDays },
    { id: "availability", label: "Availability", icon: Clock3 },
    { id: "profile", label: t("dashboard.editProfile", lang), icon: Pencil },
  ] as const;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">{t("dashboard.title", lang)}</h1>
        <p className="text-gray-400 mt-1">
          {t("dashboard.welcome", lang)}, <span className="text-teal-400 font-medium">{user.name}</span>
        </p>
      </div>

      {profileError && (
        <div className="mb-6 flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
          <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
          <p className="text-amber-300 text-sm">
            No professional profile linked to your account. Please contact support or add your profile to the directory.
          </p>
        </div>
      )}

      {professional && (
        <>
          <div className="flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center font-bold text-white text-lg">
              {professional.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
            </div>
            <div>
              <p className="text-white font-semibold">{professional.name}</p>
              <p className="text-teal-400 text-sm">{professional.specialty}</p>
            </div>
            <div className="ml-auto flex items-center gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4" /> {professional.reviewCount} reviews
              </span>
              <span className="flex items-center gap-1.5 text-yellow-400">
                ★ {professional.rating.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="flex gap-1 mb-6 bg-gray-900 border border-gray-800 p-1 rounded-xl">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as typeof activeTab)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === id
                    ? "bg-teal-500 text-white shadow"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              {loadingEarnings ? (
                <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-teal-400 animate-spin" /></div>
              ) : earnings ? (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <EarningCard
                      icon={<Wallet className="w-5 h-5 text-teal-400" />}
                      label={t("dashboard.totalEarned", lang)}
                      value={`₹${earnings.totalDoctorPayout.toLocaleString()}`}
                      sub={`Gross ₹${earnings.totalGross.toLocaleString()}`}
                      color="teal"
                    />
                    <EarningCard
                      icon={<Clock className="w-5 h-5 text-amber-400" />}
                      label={t("dashboard.pendingPayout", lang)}
                      value={`₹${earnings.pendingPayout.toLocaleString()}`}
                      color="amber"
                    />
                    <EarningCard
                      icon={<CheckCircle2 className="w-5 h-5 text-green-400" />}
                      label={t("dashboard.settled", lang)}
                      value={`₹${earnings.settledPayout.toLocaleString()}`}
                      color="green"
                    />
                    <EarningCard
                      icon={<CircleDollarSign className="w-5 h-5 text-purple-400" />}
                      label={t("dashboard.platformCut", lang)}
                      value={`₹${earnings.totalPlatformFee.toLocaleString()}`}
                      color="purple"
                    />
                  </div>

                  <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
                      <h3 className="font-semibold text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-teal-400" /> Fee Split Model
                      </h3>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="flex-1 bg-gray-800 rounded-full h-4 overflow-hidden">
                          <div className="h-full flex">
                            <div className="w-[70%] bg-teal-500 rounded-l-full" />
                            <div className="w-[30%] bg-gray-600 rounded-r-full" />
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-teal-500/10 border border-teal-500/20 rounded-xl p-4">
                          <p className="text-xs text-teal-400 mb-1">{t("dashboard.yourCut", lang)}</p>
                          <p className="text-3xl font-bold text-white">70%</p>
                          <p className="text-xs text-gray-400 mt-1">Direct to your account</p>
                        </div>
                        <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-4">
                          <p className="text-xs text-gray-400 mb-1">{t("dashboard.platformCut", lang)}</p>
                          <p className="text-3xl font-bold text-gray-300">30%</p>
                          <p className="text-xs text-gray-500 mt-1">Operations & support</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {earnings.earnings.length > 0 && (
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                      <div className="px-5 py-4 border-b border-gray-800">
                        <h3 className="font-semibold text-white">Recent Transactions</h3>
                      </div>
                      <div className="divide-y divide-gray-800">
                        {earnings.earnings.slice(0, 8).map((e) => (
                          <div key={e.id} className="flex items-center justify-between px-5 py-3.5">
                            <div>
                              <p className="text-sm text-white">Booking #{e.id.slice(-6)}</p>
                              <p className="text-xs text-gray-500">{new Date(e.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-teal-400">+₹{e.doctorPayout}</p>
                              <p className="text-xs text-gray-500">Gross ₹{e.grossAmount}</p>
                            </div>
                            <div className={`ml-4 text-xs px-2.5 py-1 rounded-full ${e.settled ? "bg-green-500/15 text-green-400" : "bg-amber-500/15 text-amber-400"}`}>
                              {e.settled ? "Settled" : "Pending"}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">No earnings data yet.</div>
              )}
            </div>
          )}

          {activeTab === "bookings" && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-800">
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-teal-400" /> {t("dashboard.bookings", lang)}
                </h3>
              </div>
              {loadingBookings ? (
                <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 text-teal-400 animate-spin" /></div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-16 text-gray-500">No bookings yet.</div>
              ) : (
                <div className="divide-y divide-gray-800">
                  {bookings.map((b) => (
                    <div key={b.id}>
                      <div className="flex items-center gap-4 px-5 py-4">
                        <div className="w-9 h-9 rounded-xl bg-teal-500/10 flex items-center justify-center flex-shrink-0">
                          {b.consultationMode === "online"
                            ? <span className="text-teal-400 text-xs font-bold">VID</span>
                            : <span className="text-purple-400 text-xs font-bold">CLN</span>
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{b.patientName}</p>
                          <p className="text-xs text-gray-500">{b.contactEmail}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400">{new Date(b.requestedAt).toLocaleString()}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            b.status === "confirmed" ? "bg-green-500/15 text-green-400"
                            : b.status === "cancelled" ? "bg-red-500/15 text-red-400"
                            : "bg-amber-500/15 text-amber-400"
                          }`}>
                            {b.status}
                          </span>
                        </div>
                        <button
                          onClick={() => setChatOpenId(chatOpenId === b.id ? null : b.id)}
                          className="ml-2 p-1.5 rounded-lg text-gray-500 hover:text-teal-400 hover:bg-teal-500/10 transition-colors"
                          title="Chat"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            const nextId = prescriptionOpenId === b.id ? null : b.id;
                            setPrescriptionOpenId(nextId);
                            if (nextId && !prescriptionForm[b.id]) {
                              setPrescriptionForm((prev) => ({ ...prev, [b.id]: getDefaultPrescriptionForm() }));
                            }
                          }}
                          className="ml-1 p-1.5 rounded-lg text-gray-500 hover:text-purple-400 hover:bg-purple-500/10 transition-colors"
                          title="Prescription"
                        >
                          <Pill className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownloadPrescriptionPdf(b.id, b.patientName)}
                          disabled={downloadingPdfId === b.id}
                          className="ml-1 p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-500/10 transition-colors disabled:opacity-40"
                          title="Download Prescription PDF"
                        >
                          {downloadingPdfId === b.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => {
                            setNotesOpenId(notesOpenId === b.id ? null : b.id);
                            if (!notesText[b.id]) setNotesText((prev) => ({ ...prev, [b.id]: "" }));
                          }}
                          className="ml-1 p-1.5 rounded-lg text-gray-500 hover:text-teal-400 hover:bg-teal-500/10 transition-colors"
                          title="Add Notes"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      </div>
                      {chatOpenId === b.id && (
                        <div className="mx-5 mb-4">
                          <BookingChat bookingId={b.id} currentUserId={user.id} currentUserRole={user.role} />
                        </div>
                      )}
                      {prescriptionOpenId === b.id && (
                        <div className="mx-5 mb-4 bg-purple-500/5 border border-purple-500/20 rounded-xl p-3 space-y-3">
                          <p className="text-xs text-purple-400 font-medium flex items-center gap-1.5">
                            <Pill className="w-3.5 h-3.5" /> Prescription
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-xs text-gray-400 mb-1 block">Medicine Name</label>
                              <Input
                                placeholder="e.g. Paracetamol"
                                value={prescriptionForm[b.id]?.medicineName ?? ""}
                                onChange={(e) => setPrescriptionForm((prev) => ({ ...prev, [b.id]: { ...prev[b.id], medicineName: e.target.value } }))}
                                className="bg-gray-900 border-gray-700 text-white text-xs h-8"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-gray-400 mb-1 block">Dosage</label>
                              <Input
                                placeholder="e.g. 500mg"
                                value={prescriptionForm[b.id]?.dosage ?? ""}
                                onChange={(e) => setPrescriptionForm((prev) => ({ ...prev, [b.id]: { ...prev[b.id], dosage: e.target.value } }))}
                                className="bg-gray-900 border-gray-700 text-white text-xs h-8"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-gray-400 mb-1 block">Frequency</label>
                              <Input
                                placeholder="e.g. Twice daily"
                                value={prescriptionForm[b.id]?.frequency ?? ""}
                                onChange={(e) => setPrescriptionForm((prev) => ({ ...prev, [b.id]: { ...prev[b.id], frequency: e.target.value } }))}
                                className="bg-gray-900 border-gray-700 text-white text-xs h-8"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-gray-400 mb-1 block">Duration</label>
                              <Input
                                placeholder="e.g. 7 days"
                                value={prescriptionForm[b.id]?.duration ?? ""}
                                onChange={(e) => setPrescriptionForm((prev) => ({ ...prev, [b.id]: { ...prev[b.id], duration: e.target.value } }))}
                                className="bg-gray-900 border-gray-700 text-white text-xs h-8"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-xs text-gray-400 mb-1 block">Instructions (optional)</label>
                            <Textarea
                              placeholder="Take after food, avoid alcohol..."
                              value={prescriptionForm[b.id]?.instructions ?? ""}
                              onChange={(e) => setPrescriptionForm((prev) => ({ ...prev, [b.id]: { ...prev[b.id], instructions: e.target.value } }))}
                              rows={2}
                              className="bg-gray-900 border-gray-700 text-white text-xs resize-none placeholder:text-gray-600"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSavePrescription(b.id)}
                              disabled={savingPrescriptionId === b.id}
                              className="bg-purple-600 hover:bg-purple-700 text-white h-7 text-xs flex items-center gap-1.5"
                            >
                              {savingPrescriptionId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                              Save Prescription
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setPrescriptionOpenId(null)}
                              className="h-7 text-xs text-gray-400 hover:text-white"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                      {notesOpenId === b.id && (
                        <div className="mx-5 mb-4 bg-gray-800/60 border border-teal-500/20 rounded-xl p-3 space-y-2">
                          <p className="text-xs text-teal-400 font-medium flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" /> Consultation Notes
                          </p>
                          <Textarea
                            placeholder="Record observations, diagnosis, follow-up instructions..."
                            value={notesText[b.id] ?? ""}
                            onChange={(e) => setNotesText((prev) => ({ ...prev, [b.id]: e.target.value }))}
                            rows={3}
                            className="bg-gray-900 border-gray-700 text-white text-sm resize-none placeholder:text-gray-600"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSaveNote(b.id)}
                              disabled={savingNoteId === b.id}
                              className="bg-teal-500 hover:bg-teal-600 text-white h-7 text-xs flex items-center gap-1.5"
                            >
                              {savingNoteId === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                              Save Notes
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setNotesOpenId(null)}
                              className="h-7 text-xs text-gray-400 hover:text-white"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "availability" && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Clock3 className="w-4 h-4 text-teal-400" /> Weekly Availability Schedule
              </h3>
              <p className="text-xs text-gray-500">Set your recurring weekly availability. Patients will book from these slots.</p>

              {loadingAvailability ? (
                <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 text-teal-400 animate-spin" /></div>
              ) : (
                <>
                  <div className="space-y-2">
                    {availabilitySlots.length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-4">No availability slots yet.</p>
                    )}
                    {availabilitySlots.map((slot, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5">
                        <span className="text-sm text-teal-400 font-medium w-10">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][slot.dayOfWeek]}</span>
                        <span className="text-sm text-white">{slot.startTime} – {slot.endTime}</span>
                        <span className="text-xs text-gray-500 ml-auto">{slot.slotDurationMins} min slots</span>
                        <button onClick={() => handleRemoveSlot(idx)} className="text-red-400 hover:text-red-300 transition-colors ml-2">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-4 space-y-3">
                    <p className="text-xs text-gray-400 font-medium">Add a time block</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Day</label>
                        <select
                          value={newSlot.dayOfWeek}
                          onChange={(e) => setNewSlot((s) => ({ ...s, dayOfWeek: e.target.value }))}
                          className="w-full bg-gray-900 border border-gray-700 text-white text-sm rounded-lg px-2 py-1.5"
                        >
                          {["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].map((d, i) => (
                            <option key={d} value={i}>{d}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Start</label>
                        <Input type="time" value={newSlot.startTime} onChange={(e) => setNewSlot((s) => ({ ...s, startTime: e.target.value }))} className="bg-gray-900 border-gray-700 text-white text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">End</label>
                        <Input type="time" value={newSlot.endTime} onChange={(e) => setNewSlot((s) => ({ ...s, endTime: e.target.value }))} className="bg-gray-900 border-gray-700 text-white text-sm" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Slot (mins)</label>
                        <Input type="number" min={15} step={15} value={newSlot.slotDurationMins} onChange={(e) => setNewSlot((s) => ({ ...s, slotDurationMins: e.target.value }))} className="bg-gray-900 border-gray-700 text-white text-sm" />
                      </div>
                    </div>
                    <Button onClick={handleAddSlot} size="sm" className="bg-gray-700 hover:bg-gray-600 text-white gap-1.5">
                      <Plus className="w-3.5 h-3.5" /> Add Block
                    </Button>
                  </div>

                  <Button
                    onClick={handleSaveAvailability}
                    disabled={savingAvailability}
                    className="bg-teal-500 hover:bg-teal-600 text-white flex items-center gap-2"
                  >
                    {savingAvailability && <Loader2 className="w-4 h-4 animate-spin" />}
                    {savingAvailability ? "Saving..." : "Save Availability"}
                  </Button>
                </>
              )}
            </div>
          )}

          {activeTab === "profile" && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-teal-400" /> {t("dashboard.editProfile", lang)}
              </h3>

              <div>
                <label className="text-xs text-gray-400 mb-2 block">Profile Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-800 border border-gray-700 flex items-center justify-center flex-shrink-0">
                    {previewImageUrl ? (
                      <img src={previewImageUrl} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-gray-600" />
                    )}
                  </div>
                  <div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file);
                        }}
                        disabled={uploadingImage}
                      />
                      <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm text-gray-300 transition-colors cursor-pointer">
                        {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        {uploadingImage ? "Uploading..." : "Upload Photo"}
                      </div>
                    </label>
                    <p className="text-xs text-gray-500 mt-1.5">JPG, PNG, or WebP · Max 5MB</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Consultation Fee (₹)</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <Input
                      type="number"
                      min={0}
                      value={editFee}
                      onChange={(e) => setEditFee(e.target.value)}
                      className="pl-9 bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                  {editFee && (
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="bg-teal-500/10 border border-teal-500/20 rounded-lg px-3 py-2 text-center">
                        <p className="text-xs text-teal-400">You earn</p>
                        <p className="text-sm font-bold text-white">₹{Math.round(parseFloat(editFee || "0") * 0.7)}</p>
                      </div>
                      <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-center">
                        <p className="text-xs text-gray-500">Platform</p>
                        <p className="text-sm font-bold text-gray-300">₹{Math.round(parseFloat(editFee || "0") * 0.3)}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Availability Status</label>
                  <Select value={editAvail} onValueChange={setEditAvail}>
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="available" className="text-green-300">Available</SelectItem>
                      <SelectItem value="busy" className="text-amber-300">Busy</SelectItem>
                      <SelectItem value="unavailable" className="text-red-300">Unavailable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Bio / About</label>
                <Textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={4}
                  className="bg-gray-800 border-gray-700 text-white resize-none"
                />
              </div>

              <Button
                onClick={handleSaveProfile}
                disabled={savingProfile}
                className="bg-teal-500 hover:bg-teal-600 text-white flex items-center gap-2"
              >
                {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                {savingProfile ? "Saving..." : t("common.save", lang)}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EarningCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode; label: string; value: string; sub?: string;
  color: "teal" | "amber" | "green" | "purple";
}) {
  const colors = {
    teal: "border-teal-500/20 bg-teal-500/5",
    amber: "border-amber-500/20 bg-amber-500/5",
    green: "border-green-500/20 bg-green-500/5",
    purple: "border-purple-500/20 bg-purple-500/5",
  };
  return (
    <div className={`border ${colors[color]} bg-gray-900 rounded-2xl p-4`}>
      <div className="flex items-center gap-2 mb-3">{icon}<span className="text-xs text-gray-400">{label}</span></div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}
