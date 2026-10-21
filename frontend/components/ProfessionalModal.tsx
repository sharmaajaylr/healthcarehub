import type { Professional } from "~backend/healthcare/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Globe,
  Star,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { useState } from "react";

interface Props {
  professional: Professional;
  onClose: () => void;
  onDelete: (id: string) => void;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter((p) => p.length > 0)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function getAvatarColor(name: string) {
  const colors = [
    "from-teal-500 to-teal-700",
    "from-blue-500 to-blue-700",
    "from-purple-500 to-purple-700",
    "from-rose-500 to-rose-700",
    "from-amber-500 to-amber-700",
    "from-indigo-500 to-indigo-700",
    "from-emerald-500 to-emerald-700",
    "from-cyan-500 to-cyan-700",
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

export default function ProfessionalModal({ professional: p, onClose, onDelete }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isFeatured = p.id === "dr-sonu-raina-001";
  const initials = getInitials(p.name);
  const avatarColor = getAvatarColor(p.name);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border border-gray-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        {/* Header gradient */}
        <div className={`relative p-6 pb-4 ${isFeatured ? "bg-gradient-to-br from-teal-950/60 to-gray-900" : "bg-gray-900"}`}>
          <DialogHeader>
            <div className="flex items-start gap-5">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div
                  className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${avatarColor} flex items-center justify-center shadow-xl`}
                >
                  <span className="text-white font-bold text-2xl">{initials}</span>
                </div>
                {isFeatured && (
                  <div className="absolute -bottom-1 -right-1 bg-teal-500 rounded-full p-0.5 shadow border border-gray-900">
                    <CheckCircle2 className="w-4 h-4 text-white fill-white" />
                  </div>
                )}
              </div>

              {/* Title block */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-2 mb-2">
                  {isFeatured && (
                    <Badge className="bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs">
                      ✦ Featured Ambassador
                    </Badge>
                  )}
                  <Badge
                    className={`text-xs ${
                      p.availability === "available"
                        ? "bg-green-500/15 text-green-400 border border-green-500/25"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/25"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 inline-block ${p.availability === "available" ? "bg-green-400" : "bg-amber-400"}`} />
                    {p.availability}
                  </Badge>
                </div>
                <DialogTitle className="text-2xl font-bold text-white">{p.name}</DialogTitle>
                <p className="text-teal-400 font-medium text-sm mt-0.5">{p.title}</p>
                <p className="text-gray-400 text-xs mt-1">
                  <Star className="w-3 h-3 inline mr-1 text-yellow-400 fill-yellow-400" />
                  {p.specialty} · {p.yearsOfExperience} years experience
                </p>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 space-y-5">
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
                  <span
                    key={tag}
                    className="text-xs bg-gray-800 border border-gray-700 text-gray-300 px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Contact info grid */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3">Contact & Details</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoRow icon={<Mail className="w-4 h-4 text-teal-400" />} label="Email" value={p.email} />
              <InfoRow icon={<Phone className="w-4 h-4 text-teal-400" />} label="Phone" value={p.phone} />
              <InfoRow icon={<MapPin className="w-4 h-4 text-teal-400" />} label="Location" value={p.location} />
              <InfoRow icon={<Clock className="w-4 h-4 text-teal-400" />} label="Experience" value={`${p.yearsOfExperience} years`} />
              <InfoRow
                icon={<Globe className="w-4 h-4 text-teal-400" />}
                label="Languages"
                value={p.languages.join(", ")}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-800">
            <div>
              {!confirmDelete ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-red-400 text-sm">Are you sure?</span>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => onDelete(p.id)}
                    className="h-7 text-xs"
                  >
                    Delete
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirmDelete(false)}
                    className="h-7 text-xs text-gray-400"
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>
            <Button
              size="sm"
              onClick={onClose}
              className="bg-teal-500 hover:bg-teal-600 text-white"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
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
