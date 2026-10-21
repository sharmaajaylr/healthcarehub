import type { Professional } from "~backend/healthcare/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Globe, Clock, Star, Video, Building2, IndianRupee } from "lucide-react";

interface Props {
  professional: Professional;
  onClick: () => void;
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

export default function ProfessionalCard({ professional: p, onClick }: Props) {
  const initials = getInitials(p.name);
  const avatarColor = getAvatarColor(p.name);
  const isFeatured = p.id === "dr-sonu-raina-001";

  return (
    <div
      className={`group relative bg-gray-900 border rounded-2xl p-5 flex flex-col gap-3 cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
        isFeatured
          ? "border-teal-500/40 shadow-teal-500/10 shadow-lg"
          : "border-gray-800 hover:border-gray-700 hover:shadow-gray-900"
      }`}
      onClick={onClick}
    >
      {isFeatured && (
        <div className="absolute -top-2.5 left-4">
          <span className="bg-teal-500 text-white text-xs font-bold px-3 py-0.5 rounded-full shadow">
            ✦ Featured
          </span>
        </div>
      )}

      {/* Top: avatar + availability */}
      <div className="flex items-start justify-between">
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${avatarColor} flex items-center justify-center flex-shrink-0 shadow-lg`}>
          <span className="text-white font-bold text-lg">{initials}</span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${p.availability === "available" ? "bg-green-400 shadow-green-400/50 shadow-sm" : "bg-amber-400"}`} />
            <span className={`text-xs font-medium capitalize ${p.availability === "available" ? "text-green-400" : "text-amber-400"}`}>
              {p.availability}
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span className="text-yellow-300 text-xs font-semibold">{p.rating.toFixed(1)}</span>
            <span className="text-gray-500 text-xs">({p.reviewCount})</span>
          </div>
        </div>
      </div>

      {/* Name & Title */}
      <div>
        <h3 className="text-white font-bold text-base leading-tight group-hover:text-teal-300 transition-colors">
          {p.name}
        </h3>
        <p className="text-gray-400 text-xs mt-0.5 leading-snug line-clamp-2">{p.title}</p>
      </div>

      {/* Specialty badge */}
      <Badge className="self-start bg-teal-500/15 text-teal-300 border border-teal-500/25 text-xs">
        {p.specialty}
      </Badge>

      {/* Meta info */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{p.location}</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
          <Globe className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{p.languages.slice(0, 2).join(", ")}</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
          <Clock className="w-3 h-3 flex-shrink-0" />
          <span>{p.yearsOfExperience} yrs experience</span>
        </div>
      </div>

      {/* Consultation modes */}
      <div className="flex items-center gap-2">
        {p.consultationModes.includes("online") && (
          <span className="flex items-center gap-1 text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
            <Video className="w-3 h-3" /> Online
          </span>
        )}
        {p.consultationModes.includes("in-clinic") && (
          <span className="flex items-center gap-1 text-xs text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
            <Building2 className="w-3 h-3" /> In-Clinic
          </span>
        )}
      </div>

      {/* Fee + CTA */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-800">
        <div>
          {p.consultationFee === 0 ? (
            <span className="text-green-400 text-sm font-bold">Free</span>
          ) : (
            <div className="flex items-center gap-0.5">
              <IndianRupee className="w-3.5 h-3.5 text-gray-300" />
              <span className="text-white text-sm font-bold">{p.consultationFee}</span>
              <span className="text-gray-500 text-xs ml-1">/ consult</span>
            </div>
          )}
        </div>
        <Button
          size="sm"
          className={`text-xs font-semibold transition-all ${
            isFeatured
              ? "bg-teal-500 hover:bg-teal-600 text-white"
              : "bg-gray-800 hover:bg-teal-500/20 hover:text-teal-300 text-gray-300 border border-gray-700 hover:border-teal-500/40"
          }`}
        >
          Book Now
        </Button>
      </div>
    </div>
  );
}
