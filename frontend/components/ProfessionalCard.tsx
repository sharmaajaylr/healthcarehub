import type { Professional } from "~backend/healthcare/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Globe, Clock, Star, Video, Building2, IndianRupee } from "lucide-react";
import { getInitials, getAvatarColor } from "@/lib/professionalUtils";

interface Props {
  professional: Professional;
  onClick: () => void;
}

export default function ProfessionalCard({ professional: p, onClick }: Props) {
  const initials = getInitials(p.name);
  const avatarColor = getAvatarColor(p.name);
  const isFeatured = p.isFeatured;

  const availabilityColor =
    p.availability === "available"
      ? "bg-green-400 shadow-green-400/50 shadow-sm"
      : p.availability === "unavailable"
      ? "bg-red-400"
      : "bg-amber-400";

  const availabilityTextColor =
    p.availability === "available"
      ? "text-green-400"
      : p.availability === "unavailable"
      ? "text-red-400"
      : "text-amber-400";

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

      <div className="flex items-start justify-between">
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${avatarColor} flex items-center justify-center flex-shrink-0 shadow-lg`}>
          <span className="text-white font-bold text-lg">{initials}</span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${availabilityColor}`} />
            <span className={`text-xs font-medium capitalize ${availabilityTextColor}`}>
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

      <div>
        <h3 className="text-white font-bold text-base leading-tight group-hover:text-teal-300 transition-colors">
          {p.name}
        </h3>
        <p className="text-gray-400 text-xs mt-0.5 leading-snug line-clamp-2">{p.title}</p>
      </div>

      <Badge className="self-start bg-teal-500/15 text-teal-300 border border-teal-500/25 text-xs">
        {p.specialty}
      </Badge>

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
