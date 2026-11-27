import { useState, useEffect } from "react";
import { Heart, Brain, Bone, Eye, Baby, Stethoscope, Activity, Pill, Microscope, Smile, Ear, Wind, type LucideIcon } from "lucide-react";
import backend from "~backend/client";

interface Props {
  onSelect: (specialty: string) => void;
}

const SPECIALTY_ICONS: Record<string, { icon: LucideIcon; color: string; border: string; iconColor: string }> = {
  "Cardiology": { icon: Heart, color: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.25)", iconColor: "#f87171" },
  "Neurology": { icon: Brain, color: "rgba(43,92,255,0.12)", border: "rgba(43,92,255,0.3)", iconColor: "#7ea8ff" },
  "Orthopedics": { icon: Bone, color: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.25)", iconColor: "#fbbf24" },
  "Ophthalmology": { icon: Eye, color: "rgba(30,79,216,0.15)", border: "rgba(30,79,216,0.3)", iconColor: "#60a5fa" },
  "Pediatrics": { icon: Baby, color: "rgba(236,72,153,0.12)", border: "rgba(236,72,153,0.25)", iconColor: "#f472b6" },
  "General Medicine": { icon: Stethoscope, color: "rgba(43,92,255,0.12)", border: "rgba(43,92,255,0.25)", iconColor: "#7ea8ff" },
  "Gastroenterology": { icon: Activity, color: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.25)", iconColor: "#f87171" },
  "Psychiatry": { icon: Smile, color: "rgba(6,182,212,0.12)", border: "rgba(6,182,212,0.25)", iconColor: "#22d3ee" },
  "Endocrinology": { icon: Pill, color: "rgba(34,197,94,0.12)", border: "rgba(34,197,94,0.25)", iconColor: "#4ade80" },
  "Dermatology": { icon: Microscope, color: "rgba(249,115,22,0.12)", border: "rgba(249,115,22,0.25)", iconColor: "#fb923c" },
  "ENT": { icon: Ear, color: "rgba(99,102,241,0.12)", border: "rgba(99,102,241,0.25)", iconColor: "#a5b4fc" },
  "Pulmonology": { icon: Wind, color: "rgba(14,165,233,0.12)", border: "rgba(14,165,233,0.25)", iconColor: "#38bdf8" },
  "Preventive Medicine": { icon: Stethoscope, color: "rgba(43,92,255,0.12)", border: "rgba(43,92,255,0.25)", iconColor: "#7ea8ff" },
};

const DEFAULT_STYLE = { icon: Stethoscope, color: "rgba(255,255,255,0.05)", border: "rgba(255,255,255,0.1)", iconColor: "#9ca3af" };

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
        <p className="text-blue-200/60 text-sm mt-1">Find the right specialist for your health needs</p>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-3">
        {specialties.map((label) => {
          const style = SPECIALTY_ICONS[label] ?? DEFAULT_STYLE;
          const Icon = style.icon;
          return (
            <button
              key={label}
              onClick={() => onSelect(label)}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl transition-all duration-200 cursor-pointer group"
              style={{
                background: style.color,
                border: `1px solid ${style.border}`,
                backdropFilter: "blur(8px)",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = style.color.replace("0.12", "0.22").replace("0.15", "0.25");
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = style.color;
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              }}
            >
              <div className="p-2 rounded-xl transition-transform group-hover:scale-110"
                style={{ background: "rgba(5,8,20,0.5)" }}>
                <Icon className="w-5 h-5" style={{ color: style.iconColor }} />
              </div>
              <span className="text-gray-200 text-xs font-medium text-center leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
