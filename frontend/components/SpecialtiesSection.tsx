import { Heart, Brain, Bone, Eye, Baby, Stethoscope, Activity, Pill, Microscope, Smile, Ear, Wind } from "lucide-react";

interface Props {
  onSelect: (specialty: string) => void;
}

const SPECIALTIES = [
  { label: "Cardiology", icon: Heart, color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20" },
  { label: "Neurology", icon: Brain, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20 hover:bg-purple-500/20" },
  { label: "Orthopedics", icon: Bone, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20" },
  { label: "Ophthalmology", icon: Eye, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20" },
  { label: "Pediatrics", icon: Baby, color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20 hover:bg-pink-500/20" },
  { label: "General Medicine", icon: Stethoscope, color: "text-teal-400", bg: "bg-teal-500/10 border-teal-500/20 hover:bg-teal-500/20" },
  { label: "Gastroenterology", icon: Activity, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20 hover:bg-red-500/20" },
  { label: "Psychiatry", icon: Smile, color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/20 hover:bg-cyan-500/20" },
  { label: "Endocrinology", icon: Pill, color: "text-green-400", bg: "bg-green-500/10 border-green-500/20 hover:bg-green-500/20" },
  { label: "Dermatology", icon: Microscope, color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20 hover:bg-orange-500/20" },
  { label: "ENT", icon: Ear, color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20 hover:bg-indigo-500/20" },
  { label: "Pulmonology", icon: Wind, color: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/20 hover:bg-sky-500/20" },
];

export default function SpecialtiesSection({ onSelect }: Props) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">Browse by Specialty</h2>
        <p className="text-gray-400 text-sm mt-1">Find the right specialist for your health needs</p>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-3">
        {SPECIALTIES.map(({ label, icon: Icon, color, bg }) => (
          <button
            key={label + color}
            onClick={() => onSelect(label)}
            className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-200 cursor-pointer group ${bg}`}
          >
            <div className={`p-2 rounded-xl bg-gray-900/60 group-hover:scale-110 transition-transform`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <span className="text-gray-300 text-xs font-medium text-center leading-tight">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
