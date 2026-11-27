import type { Professional } from "~backend/healthcare/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Globe, Clock, Star, Video, Building2, IndianRupee } from "lucide-react";
import { getInitials, getAvatarColor } from "@/lib/professionalUtils";

interface Props {
  professional: Professional;
  onClick: () => void;
}

const AVATAR_GRADIENTS: Record<string, string> = {
  "from-teal-500 to-teal-700": "linear-gradient(135deg, #1e4fd8, #0a1a4a)",
  "from-blue-500 to-blue-700": "linear-gradient(135deg, #2b5cff, #1e4fd8)",
  "from-purple-500 to-purple-700": "linear-gradient(135deg, #7c3aed, #1e4fd8)",
  "from-rose-500 to-rose-700": "linear-gradient(135deg, #e11d48, #1e4fd8)",
  "from-amber-500 to-amber-700": "linear-gradient(135deg, #d97706, #1e4fd8)",
  "from-emerald-500 to-emerald-700": "linear-gradient(135deg, #059669, #1e4fd8)",
};

export default function ProfessionalCard({ professional: p, onClick }: Props) {
  const initials = getInitials(p.name);
  const tailwindGradient = getAvatarColor(p.name);
  const avatarGradient = AVATAR_GRADIENTS[tailwindGradient] ?? "linear-gradient(135deg, #1e4fd8, #0a1a4a)";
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
      className="group relative rounded-2xl p-5 flex flex-col gap-3 cursor-pointer transition-all duration-300 hover:-translate-y-1"
      style={{
        background: "rgba(255,255,255,0.06)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: isFeatured
          ? "1px solid rgba(43,92,255,0.45)"
          : "1px solid rgba(255,255,255,0.08)",
        boxShadow: isFeatured
          ? "0 8px 32px rgba(43,92,255,0.15), 0 0 0 1px rgba(43,92,255,0.1)"
          : "0 4px 16px rgba(5,8,20,0.3)",
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = isFeatured
          ? "0 16px 48px rgba(43,92,255,0.25), 0 0 0 1px rgba(43,92,255,0.2)"
          : "0 12px 40px rgba(43,92,255,0.15), 0 0 0 1px rgba(43,92,255,0.15)";
        el.style.borderColor = isFeatured ? "rgba(43,92,255,0.6)" : "rgba(43,92,255,0.25)";
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = isFeatured
          ? "0 8px 32px rgba(43,92,255,0.15), 0 0 0 1px rgba(43,92,255,0.1)"
          : "0 4px 16px rgba(5,8,20,0.3)";
        el.style.borderColor = isFeatured ? "rgba(43,92,255,0.45)" : "rgba(255,255,255,0.08)";
      }}
      onClick={onClick}
    >
      {isFeatured && (
        <div className="absolute -top-2.5 left-4">
          <span className="text-white text-xs font-bold px-3 py-0.5 rounded-full shadow"
            style={{ background: "linear-gradient(135deg, #1e4fd8, #2b5cff)" }}>
            ✦ Featured
          </span>
        </div>
      )}

      <div className="flex items-start justify-between">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg"
          style={{ background: avatarGradient }}>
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
            <span className="text-blue-200/40 text-xs">({p.reviewCount})</span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-white font-bold text-base leading-tight transition-colors group-hover:text-blue-300">
          {p.name}
        </h3>
        <p className="text-blue-200/60 text-xs mt-0.5 leading-snug line-clamp-2">{p.title}</p>
      </div>

      <Badge className="self-start text-xs"
        style={{ background: "rgba(30,79,216,0.2)", color: "#7ea8ff", border: "1px solid rgba(43,92,255,0.3)" }}>
        {p.specialty}
      </Badge>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-blue-200/60 text-xs">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{p.location}</span>
        </div>
        <div className="flex items-center gap-1.5 text-blue-200/60 text-xs">
          <Globe className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{p.languages.slice(0, 2).join(", ")}</span>
        </div>
        <div className="flex items-center gap-1.5 text-blue-200/60 text-xs">
          <Clock className="w-3 h-3 flex-shrink-0" />
          <span>{p.yearsOfExperience} yrs experience</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {p.consultationModes.includes("online") && (
          <span className="flex items-center gap-1 text-xs text-blue-300 px-2 py-0.5 rounded-full"
            style={{ background: "rgba(43,92,255,0.15)", border: "1px solid rgba(43,92,255,0.25)" }}>
            <Video className="w-3 h-3" /> Online
          </span>
        )}
        {p.consultationModes.includes("in-clinic") && (
          <span className="flex items-center gap-1 text-xs text-purple-300 px-2 py-0.5 rounded-full"
            style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.25)" }}>
            <Building2 className="w-3 h-3" /> In-Clinic
          </span>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-2"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div>
          {p.consultationFee === 0 ? (
            <span className="text-green-400 text-sm font-bold">Free</span>
          ) : (
            <div className="flex items-center gap-0.5">
              <IndianRupee className="w-3.5 h-3.5 text-gray-300" />
              <span className="text-white text-sm font-bold">{p.consultationFee}</span>
              <span className="text-blue-200/40 text-xs ml-1">/ consult</span>
            </div>
          )}
        </div>
        <Button
          size="sm"
          className="text-xs font-semibold text-white transition-all"
          style={{ background: isFeatured ? "linear-gradient(135deg, #1e4fd8, #2b5cff)" : "rgba(30,79,216,0.2)", border: "1px solid rgba(43,92,255,0.3)" }}
        >
          Book Now
        </Button>
      </div>
    </div>
  );
}
