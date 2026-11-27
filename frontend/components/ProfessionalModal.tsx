import type { Professional } from "~backend/healthcare/types";
import type { Booking } from "~backend/bookings/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin, Phone, Mail, Clock, Globe, Star, CheckCircle2, Trash2,
  Video, Building2, IndianRupee, CalendarDays, ThumbsUp, Pencil, X, Loader2,
  MessageSquare, Send, History, Search, Heart, HeartOff,
} from "lucide-react";
import AvailabilityPicker from "./AvailabilityPicker";
import AvailabilityCalendar from "./AvailabilityCalendar";
import { getToken, getSavedUser } from "@/lib/auth";
import { useState, useEffect, useCallback } from "react";
import { getInitials, getAvatarColor } from "@/lib/professionalUtils";
import backend from "~backend/client";
import { getAuthBackend } from "@/lib/authClient";
import { useToast } from "@/components/ui/use-toast";
import type { Review } from "~backend/healthcare/reviewTypes";

interface Props {
  professional: Professional;
  onClose: () => void;
  onDelete: (id: string) => void;
  onUpdated: (p: Professional) => void;
}

interface EditForm {
  name: string;
  title: string;
  specialty: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  yearsOfExperience: string;
  availability: string;
  tags: string;
}

interface BookingForm {
  patientName: string;
  contactEmail: string;
  requestedAt: string;
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case "confirmed": return "bg-green-500/15 text-green-400 border border-green-500/25";
    case "cancelled": return "bg-red-500/15 text-red-400 border border-red-500/25";
    default: return "bg-amber-500/15 text-amber-400 border border-amber-500/25";
  }
}

export default function ProfessionalModal({ professional: p, onClose, onDelete, onUpdated }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [selectedMode, setSelectedMode] = useState<"online" | "in-clinic">(
    p.consultationModes.includes("online") ? "online" : "in-clinic"
  );
  const [bookingForm, setBookingForm] = useState<BookingForm>({ patientName: "", contactEmail: "", requestedAt: "" });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);
  const [bookingResult, setBookingResult] = useState<{ grossAmount: number; discountedAmount: number; discountPct: number } | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState<EditForm>({
    name: p.name,
    title: p.title,
    specialty: p.specialty,
    bio: p.bio,
    location: p.location,
    email: p.email,
    phone: p.phone,
    yearsOfExperience: String(p.yearsOfExperience),
    availability: p.availability,
    tags: p.tags.join(", "),
  });

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ reviewerName: "", rating: "5", comment: "" });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [couponValidating, setCouponValidating] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState<number | null>(null);
  const [couponMsg, setCouponMsg] = useState("");

  const [isFavourite, setIsFavourite] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);
  const currentUser = getSavedUser();

  const [calendarSelectedDate, setCalendarSelectedDate] = useState<Date | null>(null);

  const [historyEmail, setHistoryEmail] = useState("");
  const [historyBookings, setHistoryBookings] = useState<Booking[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historySearched, setHistorySearched] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  const { toast } = useToast();

  const isFeatured = p.isFeatured;
  const initials = getInitials(p.name);
  const avatarColor = getAvatarColor(p.name);

  useEffect(() => {
    if (!currentUser) return;
    const token = getToken();
    if (!token) return;
    backend.with({ requestInit: { headers: { Authorization: `Bearer ${token}` } } }).patients.getFavourites()
      .then((resp) => {
        setIsFavourite(resp.professionals.some((prof) => prof.id === p.id));
      })
      .catch(console.error);
  }, [p.id, currentUser?.id]);

  const handleToggleFavourite = async () => {
    if (!currentUser) {
      toast({ title: "Please log in", description: "Sign in to save favourite doctors.", variant: "destructive" });
      return;
    }
    const token = getToken();
    if (!token) return;
    setTogglingFav(true);
    try {
      const authBe = backend.with({ requestInit: { headers: { Authorization: `Bearer ${token}` } } });
      if (isFavourite) {
        await authBe.patients.removeFavourite({ professionalId: p.id });
        setIsFavourite(false);
        toast({ title: "Removed from favourites." });
      } else {
        await authBe.patients.addFavourite({ professionalId: p.id });
        setIsFavourite(true);
        toast({ title: "Added to favourites!" });
      }
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to update favourites.", variant: "destructive" });
    } finally {
      setTogglingFav(false);
    }
  };

  const fetchReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const resp = await backend.healthcare.listReviews({ id: p.id });
      setReviews(resp.reviews);
    } catch (err) {
      console.error(err);
    } finally {
      setReviewsLoading(false);
    }
  }, [p.id]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const renderStars = (rating: number, size = "w-4 h-4") => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`${size} ${i < Math.floor(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-600"}`}
      />
    ));
  };

  const handleEditField = (field: keyof EditForm, value: string) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const yoe = parseInt(editForm.yearsOfExperience, 10);
      const updated = await backend.healthcare.updateProfessional({
        id: p.id,
        name: editForm.name,
        title: editForm.title,
        specialty: editForm.specialty,
        bio: editForm.bio,
        location: editForm.location,
        email: editForm.email,
        phone: editForm.phone,
        yearsOfExperience: isNaN(yoe) ? p.yearsOfExperience : yoe,
        availability: editForm.availability,
        tags: editForm.tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      onUpdated(updated);
      setEditing(false);
      toast({ title: "Saved", description: "Professional details updated successfully." });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Failed to save changes.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleBookAppointment = async () => {
    if (!bookingForm.patientName.trim()) {
      toast({ title: "Error", description: "Please enter your name.", variant: "destructive" });
      return;
    }
    if (!bookingForm.contactEmail.trim()) {
      toast({ title: "Error", description: "Please enter your email.", variant: "destructive" });
      return;
    }
    if (!bookingForm.requestedAt) {
      toast({ title: "Error", description: "Please select a preferred date and time.", variant: "destructive" });
      return;
    }
    setBookingSubmitting(true);
    try {
      const result = await backend.bookings.createBooking({
        professionalId: p.id,
        patientName: bookingForm.patientName.trim(),
        contactEmail: bookingForm.contactEmail.trim(),
        consultationMode: selectedMode,
        requestedAt: new Date(bookingForm.requestedAt).toISOString(),
        couponCode: couponDiscount && couponCode ? couponCode.trim() : undefined,
      });
      setBookingResult({ grossAmount: result.grossAmount, discountedAmount: result.discountedAmount, discountPct: result.discountPct });
      setBooked(true);
      toast({ title: "Appointment Requested!", description: "Your booking request has been submitted." });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Failed to submit booking.";
      const isSlotTaken = msg.toLowerCase().includes("slot is already taken") || msg.toLowerCase().includes("failedprecondition");
      toast({ title: isSlotTaken ? "Slot Unavailable" : "Error", description: isSlotTaken ? "This slot is already taken. Please choose a different time." : msg, variant: "destructive" });
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewForm.reviewerName.trim()) {
      toast({ title: "Error", description: "Please enter your name.", variant: "destructive" });
      return;
    }
    setReviewSubmitting(true);
    try {
      await backend.healthcare.createReview({
        id: p.id,
        reviewerName: reviewForm.reviewerName.trim(),
        rating: parseInt(reviewForm.rating, 10),
        comment: reviewForm.comment.trim(),
      });
      setReviewForm({ reviewerName: "", rating: "5", comment: "" });
      toast({ title: "Review Submitted", description: "Thank you for your feedback!" });
      fetchReviews();
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Failed to submit review.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponValidating(true);
    setCouponMsg("");
    setCouponDiscount(null);
    try {
      const resp = await backend.platform.validateCoupon({ code: couponCode.trim() });
      if (resp.valid) {
        setCouponDiscount(resp.discountPct);
        setCouponMsg(`${resp.discountPct}% discount applied!`);
      } else {
        setCouponMsg(resp.message ?? "Invalid coupon");
      }
    } catch (err) {
      console.error(err);
      setCouponMsg("Failed to validate coupon");
    } finally {
      setCouponValidating(false);
    }
  };

  const handleLookupHistory = async () => {
    if (!historyEmail.trim()) {
      toast({ title: "Error", description: "Please enter your email.", variant: "destructive" });
      return;
    }
    setHistoryLoading(true);
    try {
      const resp = await backend.bookings.listBookings({ contactEmail: historyEmail.trim() });
      const filtered = resp.bookings.filter((b) => b.professionalId === p.id);
      setHistoryBookings(filtered);
      setHistorySearched(true);
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Failed to load bookings.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId: string, status: "confirmed" | "cancelled") => {
    setUpdatingStatus(bookingId);
    try {
      const updated = await getAuthBackend().bookings.updateBookingStatus({ id: bookingId, status });
      setHistoryBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      toast({ title: "Status Updated", description: `Booking marked as ${status}.` });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Failed to update status.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const availabilityBadgeClass =
    p.availability === "available"
      ? "bg-green-500/15 text-green-400 border border-green-500/25"
      : p.availability === "unavailable"
      ? "bg-red-500/15 text-red-400 border border-red-500/25"
      : "bg-amber-500/15 text-amber-400 border border-amber-500/25";

  const availabilityDotClass =
    p.availability === "available"
      ? "bg-green-400"
      : p.availability === "unavailable"
      ? "bg-red-400"
      : "bg-amber-400";

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border border-gray-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        {/* Header */}
        <div className={`relative p-6 pb-4 ${isFeatured ? "bg-gradient-to-br from-teal-950/60 to-gray-900" : "bg-gray-900"}`}>
          <DialogHeader>
            <div className="flex items-start gap-5">
              <div className="relative flex-shrink-0">
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${avatarColor} flex items-center justify-center shadow-xl`}>
                  <span className="text-white font-bold text-2xl">{initials}</span>
                </div>
                {isFeatured && (
                  <div className="absolute -bottom-1 -right-1 bg-teal-500 rounded-full p-0.5 shadow border border-gray-900">
                    <CheckCircle2 className="w-4 h-4 text-white fill-white" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-2 mb-2">
                  {isFeatured && (
                    <Badge className="bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs">
                      ✦ Featured Ambassador
                    </Badge>
                  )}
                  <Badge className={`text-xs ${availabilityBadgeClass}`}>
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 inline-block ${availabilityDotClass}`} />
                    {p.availability}
                  </Badge>
                </div>
                <DialogTitle className="text-2xl font-bold text-white">{p.name}</DialogTitle>
                <p className="text-teal-400 font-medium text-sm mt-0.5">{p.title}</p>
                <p className="text-gray-400 text-xs mt-1">{p.specialty} · {p.yearsOfExperience} years experience</p>

                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-0.5">{renderStars(p.rating)}</div>
                  <span className="text-yellow-300 text-sm font-bold">{p.rating.toFixed(1)}</span>
                  <span className="text-gray-500 text-xs">({p.reviewCount} reviews)</span>
                  <span className="flex items-center gap-1 text-green-400 text-xs ml-2">
                    <ThumbsUp className="w-3 h-3" /> 98% recommended
                  </span>
                </div>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="px-6 pb-6 space-y-5">
          {/* Edit form */}
          {editing ? (
            <div className="bg-gray-800/60 border border-teal-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-semibold text-teal-300 flex items-center gap-2">
                  <Pencil className="w-4 h-4" /> Edit Details
                </h4>
                <button onClick={() => setEditing(false)} className="text-gray-500 hover:text-gray-300 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Name *</label>
                  <Input value={editForm.name} onChange={(e) => handleEditField("name", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Title *</label>
                  <Input value={editForm.title} onChange={(e) => handleEditField("title", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Specialty *</label>
                  <Input value={editForm.specialty} onChange={(e) => handleEditField("specialty", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Email *</label>
                  <Input type="email" value={editForm.email} onChange={(e) => handleEditField("email", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Phone</label>
                  <Input value={editForm.phone} onChange={(e) => handleEditField("phone", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Location</label>
                  <Input value={editForm.location} onChange={(e) => handleEditField("location", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Years of Experience</label>
                  <Input type="number" min={0} value={editForm.yearsOfExperience} onChange={(e) => handleEditField("yearsOfExperience", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Availability</label>
                  <Select value={editForm.availability} onValueChange={(v) => handleEditField("availability", v)}>
                    <SelectTrigger className="bg-gray-900 border-gray-700 text-white text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="available" className="text-gray-200 focus:bg-teal-500/20">Available</SelectItem>
                      <SelectItem value="busy" className="text-gray-200 focus:bg-teal-500/20">Busy</SelectItem>
                      <SelectItem value="unavailable" className="text-gray-200 focus:bg-teal-500/20">Unavailable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Tags (comma-separated)</label>
                <Input value={editForm.tags} onChange={(e) => handleEditField("tags", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm" placeholder="e.g. Cardiology, Heart Health" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Bio</label>
                <Textarea value={editForm.bio} onChange={(e) => handleEditField("bio", e.target.value)} className="bg-gray-900 border-gray-700 text-white text-sm resize-none" rows={3} />
              </div>
              <div className="flex gap-2 pt-1">
                <Button onClick={handleSave} disabled={saving} className="bg-teal-500 hover:bg-teal-600 text-white font-semibold flex items-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button variant="ghost" onClick={() => setEditing(false)} disabled={saving} className="text-gray-400 hover:text-white">Cancel</Button>
              </div>
            </div>
          ) : null}

          {/* Consultation booking panel */}
          <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-4">
            <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-teal-400" />
              Book a Consultation
            </h4>

            <div className="flex gap-2 mb-4">
              {p.consultationModes.includes("online") && (
                <button
                  onClick={() => setSelectedMode("online")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                    selectedMode === "online"
                      ? "bg-blue-500/20 border-blue-500/40 text-blue-300"
                      : "border-gray-700 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  <Video className="w-4 h-4" /> Online Video
                </button>
              )}
              {p.consultationModes.includes("in-clinic") && (
                <button
                  onClick={() => setSelectedMode("in-clinic")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                    selectedMode === "in-clinic"
                      ? "bg-purple-500/20 border-purple-500/40 text-purple-300"
                      : "border-gray-700 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  <Building2 className="w-4 h-4" /> In-Clinic
                </button>
              )}
            </div>

            {!booked ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Your Name *</label>
                    <Input
                      placeholder="Full name"
                      value={bookingForm.patientName}
                      onChange={(e) => setBookingForm((f) => ({ ...f, patientName: e.target.value }))}
                      className="bg-gray-900 border-gray-700 text-white text-sm placeholder:text-gray-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Contact Email *</label>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={bookingForm.contactEmail}
                      onChange={(e) => setBookingForm((f) => ({ ...f, contactEmail: e.target.value }))}
                      className="bg-gray-900 border-gray-700 text-white text-sm placeholder:text-gray-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Select Date & Time *</label>
                  <AvailabilityCalendar
                    professionalId={p.id}
                    selectedDate={calendarSelectedDate}
                    onDaySelect={(date) => {
                      setCalendarSelectedDate(date);
                      setBookingForm((f) => ({ ...f, requestedAt: "" }));
                    }}
                  />
                  <AvailabilityPicker
                    professionalId={p.id}
                    selected={bookingForm.requestedAt}
                    onSelect={(iso) => setBookingForm((f) => ({ ...f, requestedAt: iso }))}
                    initialDate={calendarSelectedDate}
                    contactEmail={p.email}
                    contactPhone={p.phone}
                  />
                  {bookingForm.requestedAt && (
                    <p className="text-xs text-teal-400 mt-1.5">
                      Selected: {new Date(bookingForm.requestedAt).toLocaleString()}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Coupon Code</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponDiscount(null); setCouponMsg(""); }}
                      className="bg-gray-900 border-gray-700 text-white text-sm placeholder:text-gray-600 flex-1 uppercase"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleValidateCoupon}
                      disabled={couponValidating || !couponCode.trim()}
                      className="bg-gray-700 hover:bg-gray-600 text-white text-xs flex items-center gap-1.5"
                    >
                      {couponValidating ? <Loader2 className="w-3 h-3 animate-spin" /> : "Apply"}
                    </Button>
                  </div>
                  {couponMsg && (
                    <p className={`text-xs mt-1 ${couponDiscount ? "text-green-400" : "text-red-400"}`}>{couponMsg}</p>
                  )}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <p className="text-gray-400 text-xs mb-0.5">Consultation Fee</p>
                    {p.consultationFee === 0 ? (
                      <p className="text-green-400 font-bold text-lg">Free</p>
                    ) : couponDiscount ? (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5 line-through text-gray-500">
                          <IndianRupee className="w-3 h-3" />
                          <span className="text-sm">{p.consultationFee}</span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <IndianRupee className="w-4 h-4 text-white" />
                          <span className="text-white font-bold text-lg">{Math.round(p.consultationFee * (1 - couponDiscount / 100))}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-0.5">
                        <IndianRupee className="w-4 h-4 text-white" />
                        <span className="text-white font-bold text-lg">{p.consultationFee}</span>
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={handleBookAppointment}
                    disabled={p.availability === "unavailable" || bookingSubmitting}
                    className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-6 disabled:opacity-50 flex items-center gap-2"
                  >
                    {bookingSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Book Appointment
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-4">
                <CheckCircle2 className="w-10 h-10 text-green-400 fill-green-400/20" />
                <p className="text-green-400 font-semibold">Appointment Requested!</p>
                <p className="text-gray-400 text-xs text-center">We'll confirm your booking at {bookingForm.contactEmail}.</p>
                {bookingResult && bookingResult.grossAmount > 0 && (
                  <div className="mt-2 bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 text-center">
                    {bookingResult.discountPct > 0 ? (
                      <>
                        <p className="text-xs text-gray-400">Amount charged</p>
                        <div className="flex items-center justify-center gap-2 mt-1">
                          <span className="text-sm line-through text-gray-500 flex items-center gap-0.5">
                            <IndianRupee className="w-3 h-3" />{bookingResult.grossAmount}
                          </span>
                          <span className="text-green-400 font-bold text-lg flex items-center gap-0.5">
                            <IndianRupee className="w-4 h-4" />{bookingResult.discountedAmount}
                          </span>
                          <span className="text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-1.5 py-0.5 rounded-full">{bookingResult.discountPct}% off</span>
                        </div>
                      </>
                    ) : (
                      <p className="text-white font-bold flex items-center justify-center gap-0.5">
                        <IndianRupee className="w-4 h-4" />{bookingResult.grossAmount}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Booking History */}
          <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-4">
            <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <History className="w-4 h-4 text-purple-400" />
              My Booking History
            </h4>
            <div className="flex gap-2 mb-3">
              <Input
                type="email"
                placeholder="Enter your email to view bookings"
                value={historyEmail}
                onChange={(e) => setHistoryEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLookupHistory()}
                className="bg-gray-900 border-gray-700 text-white text-sm placeholder:text-gray-600 flex-1"
              />
              <Button
                onClick={handleLookupHistory}
                disabled={historyLoading}
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-1.5"
              >
                {historyLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                Look Up
              </Button>
            </div>
            {historySearched && (
              historyBookings.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-3">No bookings found for this email with this provider.</p>
              ) : (
                <div className="space-y-2">
                  {historyBookings.map((b) => (
                    <div key={b.id} className="bg-gray-900/60 border border-gray-700/50 rounded-xl p-3">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <p className="text-white text-sm font-medium">{b.patientName}</p>
                          <p className="text-gray-400 text-xs mt-0.5">
                            {new Date(b.requestedAt).toLocaleString()} · {b.consultationMode}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadgeClass(b.status)}`}>
                          {b.status}
                        </span>
                      </div>
                      {b.status === "pending" && (
                        <div className="flex gap-2 mt-2">
                          <Button
                            size="sm"
                            onClick={() => handleUpdateStatus(b.id, "confirmed")}
                            disabled={updatingStatus === b.id}
                            className="h-6 text-xs bg-green-600 hover:bg-green-700 text-white"
                          >
                            {updatingStatus === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Confirm"}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleUpdateStatus(b.id, "cancelled")}
                            disabled={updatingStatus === b.id}
                            className="h-6 text-xs bg-red-600 hover:bg-red-700 text-white"
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          {/* Bio */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-2">About</h4>
            <p className="text-gray-300 text-sm leading-relaxed">{p.bio}</p>
          </div>

          {/* Tags */}
          {p.tags.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-2">Specializations</h4>
              <div className="flex flex-wrap gap-2">
                {p.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-gray-800 border border-gray-700 text-gray-300 px-3 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3">Contact & Details</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoRow icon={<Mail className="w-4 h-4 text-teal-400" />} label="Email" value={p.email} />
              <InfoRow icon={<Phone className="w-4 h-4 text-teal-400" />} label="Phone" value={p.phone} />
              <InfoRow icon={<MapPin className="w-4 h-4 text-teal-400" />} label="Location" value={p.location} />
              <InfoRow icon={<Clock className="w-4 h-4 text-teal-400" />} label="Experience" value={`${p.yearsOfExperience} years`} />
              <InfoRow icon={<Globe className="w-4 h-4 text-teal-400" />} label="Languages" value={p.languages.join(", ")} />
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5" /> Reviews
            </h4>

            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-4 mb-4 space-y-3">
              <p className="text-xs text-gray-400 font-medium">Leave a Review</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Your Name *</label>
                  <Input
                    placeholder="Name"
                    value={reviewForm.reviewerName}
                    onChange={(e) => setReviewForm((f) => ({ ...f, reviewerName: e.target.value }))}
                    className="bg-gray-900 border-gray-700 text-white text-sm placeholder:text-gray-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Rating *</label>
                  <Select value={reviewForm.rating} onValueChange={(v) => setReviewForm((f) => ({ ...f, rating: v }))}>
                    <SelectTrigger className="bg-gray-900 border-gray-700 text-white text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      {[5, 4, 3, 2, 1].map((n) => (
                        <SelectItem key={n} value={String(n)} className="text-gray-200 focus:bg-teal-500/20">
                          {"★".repeat(n)} ({n})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Comment</label>
                <Textarea
                  placeholder="Share your experience..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  className="bg-gray-900 border-gray-700 text-white text-sm resize-none placeholder:text-gray-600"
                  rows={2}
                />
              </div>
              <Button
                onClick={handleSubmitReview}
                disabled={reviewSubmitting}
                size="sm"
                className="bg-teal-500 hover:bg-teal-600 text-white flex items-center gap-2"
              >
                {reviewSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Submit Review
              </Button>
            </div>

            {reviewsLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-16 bg-gray-800 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No reviews yet. Be the first to review!</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div key={r.id} className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{r.reviewerName}</span>
                        {r.isVerified && (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-400 border border-teal-500/25">
                            <CheckCircle2 className="w-3 h-3" /> Verified Patient
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">{renderStars(r.rating, "w-3 h-3")}</div>
                    </div>
                    {r.comment && <p className="text-gray-400 text-xs leading-relaxed">{r.comment}</p>}
                    <p className="text-gray-600 text-xs mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-800">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleToggleFavourite}
                disabled={togglingFav}
                className={`gap-2 ${isFavourite ? "text-red-400 hover:text-red-300 hover:bg-red-500/10" : "text-gray-400 hover:text-pink-300 hover:bg-pink-500/10"}`}
              >
                {togglingFav ? <Loader2 className="w-4 h-4 animate-spin" /> : isFavourite ? <HeartOff className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
                {isFavourite ? "Unfavourite" : "Favourite"}
              </Button>
              {!editing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditForm({
                      name: p.name,
                      title: p.title,
                      specialty: p.specialty,
                      bio: p.bio,
                      location: p.location,
                      email: p.email,
                      phone: p.phone,
                      yearsOfExperience: String(p.yearsOfExperience),
                      availability: p.availability,
                      tags: p.tags.join(", "),
                    });
                    setEditing(true);
                  }}
                  className="text-teal-400 hover:text-teal-300 hover:bg-teal-500/10 gap-2"
                >
                  <Pencil className="w-4 h-4" /> Edit
                </Button>
              )}
              {!confirmDelete ? (
                <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-2">
                  <Trash2 className="w-4 h-4" /> Remove
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-red-400 text-sm">Are you sure?</span>
                  <Button size="sm" variant="destructive" onClick={() => onDelete(p.id)} className="h-7 text-xs">Delete</Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)} className="h-7 text-xs text-gray-400">Cancel</Button>
                </div>
              )}
            </div>
            <Button size="sm" onClick={onClose} variant="outline" className="border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5 bg-gray-800/50 border border-gray-700/50 rounded-xl p-3">
      <div className="mt-0.5 flex-shrink-0">{icon}</div>
      <div className="min-w-0">
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-gray-200 text-sm font-medium truncate">{value}</div>
      </div>
    </div>
  );
}
