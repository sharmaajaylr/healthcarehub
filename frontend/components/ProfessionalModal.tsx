import type { Professional } from "~backend/healthcare/types";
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
} from "lucide-react";
import { useState } from "react";
import { getInitials, getAvatarColor } from "@/lib/professionalUtils";
import backend from "~backend/client";
import { useToast } from "@/components/ui/use-toast";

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

export default function ProfessionalModal({ professional: p, onClose, onDelete, onUpdated }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [selectedMode, setSelectedMode] = useState<"online" | "in-clinic">(
    p.consultationModes.includes("online") ? "online" : "in-clinic"
  );
  const [booked, setBooked] = useState(false);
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
  const { toast } = useToast();

  const isFeatured = p.isFeatured;
  const initials = getInitials(p.name);
  const avatarColor = getAvatarColor(p.name);

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-600"}`}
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
                  <Input
                    value={editForm.name}
                    onChange={(e) => handleEditField("name", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Title *</label>
                  <Input
                    value={editForm.title}
                    onChange={(e) => handleEditField("title", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Specialty *</label>
                  <Input
                    value={editForm.specialty}
                    onChange={(e) => handleEditField("specialty", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Email *</label>
                  <Input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => handleEditField("email", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Phone</label>
                  <Input
                    value={editForm.phone}
                    onChange={(e) => handleEditField("phone", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Location</label>
                  <Input
                    value={editForm.location}
                    onChange={(e) => handleEditField("location", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Years of Experience</label>
                  <Input
                    type="number"
                    min={0}
                    value={editForm.yearsOfExperience}
                    onChange={(e) => handleEditField("yearsOfExperience", e.target.value)}
                    className="bg-gray-900 border-gray-700 text-white text-sm"
                  />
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
                <Input
                  value={editForm.tags}
                  onChange={(e) => handleEditField("tags", e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white text-sm"
                  placeholder="e.g. Cardiology, Heart Health"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Bio</label>
                <Textarea
                  value={editForm.bio}
                  onChange={(e) => handleEditField("bio", e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white text-sm resize-none"
                  rows={3}
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-teal-500 hover:bg-teal-600 text-white font-semibold flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setEditing(false)}
                  disabled={saving}
                  className="text-gray-400 hover:text-white"
                >
                  Cancel
                </Button>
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

            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-xs mb-0.5">Consultation Fee</p>
                {p.consultationFee === 0 ? (
                  <p className="text-green-400 font-bold text-lg">Free</p>
                ) : (
                  <div className="flex items-center gap-0.5">
                    <IndianRupee className="w-4 h-4 text-white" />
                    <span className="text-white font-bold text-lg">{p.consultationFee}</span>
                  </div>
                )}
              </div>
              {booked ? (
                <div className="flex items-center gap-2 text-green-400 text-sm font-semibold">
                  <CheckCircle2 className="w-5 h-5 fill-green-400 text-gray-900" />
                  Appointment Requested!
                </div>
              ) : (
                <Button
                  onClick={() => setBooked(true)}
                  disabled={p.availability === "unavailable"}
                  className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-6 disabled:opacity-50"
                >
                  Book Appointment
                </Button>
              )}
            </div>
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

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-800">
            <div className="flex items-center gap-2">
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
