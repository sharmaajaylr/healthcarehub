import { useEffect, useState } from "react";
import backend from "~backend/client";
import { Users, Stethoscope, Clock, CheckCircle2 } from "lucide-react";

interface Stats {
  total: number;
  bySpecialty: { specialty: string; count: number }[];
  byAvailability: { availability: string; count: number }[];
  avgYearsOfExperience: number;
}

export default function StatsBar() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    backend.healthcare.getProfessionalsStats().then(setStats).catch(console.error);
  }, []);

  if (!stats) return null;

  const availableCount = stats.byAvailability.find((a) => a.availability === "available")?.count ?? 0;
  const topSpecialty = stats.bySpecialty[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          icon={<Users className="w-5 h-5 text-teal-400" />}
          value={stats.total}
          label="Total Professionals"
          color="teal"
        />
        <StatCard
          icon={<CheckCircle2 className="w-5 h-5 text-green-400" />}
          value={availableCount}
          label="Available Now"
          color="green"
        />
        <StatCard
          icon={<Stethoscope className="w-5 h-5 text-purple-400" />}
          value={stats.bySpecialty.length}
          label="Specialties"
          color="purple"
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-amber-400" />}
          value={`${stats.avgYearsOfExperience} yrs`}
          label="Avg. Experience"
          color="amber"
        />
      </div>

      {topSpecialty && (
        <div className="mt-3 flex flex-wrap gap-2 items-center">
          <span className="text-xs text-gray-500">Top specialties:</span>
          {stats.bySpecialty.slice(0, 6).map((s) => (
            <span
              key={s.specialty}
              className="text-xs bg-gray-800/80 border border-gray-700 text-gray-300 px-2.5 py-0.5 rounded-full"
            >
              {s.specialty}
              <span className="ml-1.5 text-gray-500">({s.count})</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  color: "teal" | "green" | "purple" | "amber";
}) {
  const borderColors = {
    teal: "border-teal-500/20",
    green: "border-green-500/20",
    purple: "border-purple-500/20",
    amber: "border-amber-500/20",
  };

  return (
    <div className={`bg-gray-900/80 border ${borderColors[color]} rounded-2xl p-4 flex items-center gap-3`}>
      <div className="p-2 bg-gray-800 rounded-xl flex-shrink-0">{icon}</div>
      <div className="min-w-0">
        <div className="text-white font-bold text-xl leading-tight">{value}</div>
        <div className="text-gray-400 text-xs truncate">{label}</div>
      </div>
    </div>
  );
}
