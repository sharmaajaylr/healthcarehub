import { useState, useEffect } from "react";
import { Heart, Brain, Bone, Eye, Baby, Stethoscope, Activity, Pill, Microscope, Smile, Ear, Wind, type LucideIcon } from "lucide-react";
import backend from "~backend/client";

interface Props {
  onSelect: (specialty: string) => void;
}

const SPECIALTY_ICONS: Record<string, { icon: LucideIcon; color: string; bg: string }> = {
  "Cardiology": { icon: Heart, color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20" },
  "Neurology": { icon: Brain, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/20" },
  "Orthopedics": { icon: Bone, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20" },
  "Ophthalmology": { icon: Eye, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20" },
  "Pediatrics": { icon: Baby, color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20 hover:bg-pink-500/20" },
  "General Medicine": { icon: Stethoscope, color: "text-teal-400", bg: "bg-teal-500/10 border-teal-500/20 hover:bg-teal-500/20" },
  "Gastroenterology": { icon: Activity, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20 hover:bg-red-500/20" },
  "Psychiatry": { icon: Smile, color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/20 hover:bg-cyan-500/20" },
  "Endocrinology": { icon: Pill, color: "text-green-400", bg: "bg-green-500/10 border-green-500/20 hover:bg-green-500/20" },
  "Dermatology": { icon: Microscope, color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20 hover:bg-orange-500/20" },
  "ENT": { icon: Ear, color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20 hover:bg-indigo-500/20" },
  "Pulmonology": { icon: Wind, color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/20 hover:bg-sky-500/20" },
  "Preventive Medicine": { icon: Stethoscope, color: "text-teal-400", bg: "bg-teal-500/10 border-teal-500/20 hover:bg-teal-500/20" },
};

const DEFAULT_STYLE = { icon: Stethoscope, color: "text-gray-400", bg: "bg-gray-800/40 border-gray-700 hover:bg-gray-800" };

export default function SpecialtiesSection({ onSelect }: Props) {
  const [specialties, setSpecialties] = useState<string[]>(Object.keys(SPECIALTY_ICONS));

  useEffect(() => {
    backend.healthcare.getSpecialties()
      .then((resp) => {
        if (resp.specialties.length > 0) setSpecialties(resp.specialties);
      })
      .catch(console.error);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">Browse by Specialty</h2>
        <p className="text-gray-400 text-sm mt-1">Find the right specialist for your health needs</p>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-3">
        {specialties.map((label) => {
          const style = SPECIALTY_ICONS[label] ?? DEFAULT_STYLE;
          const Icon = style.icon;
          return (
            <button
              key={label}
              onClick={() => onSelect(label)}
              className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-200 cursor-pointer group ${style.bg}`}
            >
              <div className="p-2 rounded-xl bg-gray-900/60 group-hover:scale-110 transition-transform">
                <Icon className={`w-5 h-5 ${style.color}`} />
              </div>
              <span className="text-gray-300 text-xs font-medium text-center leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
