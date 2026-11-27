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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          icon={<Users className="w-5 h-5" style={{ color: "#7ea8ff" }} />}
          value={stats.total}
          label="Total Professionals"
          borderColor="rgba(43,92,255,0.25)"
        />
        <StatCard
          icon={<CheckCircle2 className="w-5 h-5 text-green-400" />}
          value={availableCount}
          label="Available Now"
          borderColor="rgba(34,197,94,0.25)"
        />
        <StatCard
          icon={<Stethoscope className="w-5 h-5" style={{ color: "#a5b4fc" }} />}
          value={stats.bySpecialty.length}
          label="Specialties"
          borderColor="rgba(99,102,241,0.25)"
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-amber-400" />}
          value={`${stats.avgYearsOfExperience} yrs`}
          label="Avg. Experience"
          borderColor="rgba(245,158,11,0.25)"
        />
      </div>

      {stats.bySpecialty.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 items-center">
          <span className="text-xs text-blue-200/50">Top specialties:</span>
          {stats.bySpecialty.slice(0, 6).map((s) => (
            <span
              key={s.specialty}
              className="text-xs px-2.5 py-0.5 rounded-full text-gray-300"
              style={{ background: "rgba(30,79,216,0.15)", border: "1px solid rgba(43,92,255,0.2)" }}
            >
              {s.specialty}
              <span className="ml-1.5 text-blue-200/40">({s.count})</span>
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
  borderColor,
}: {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  borderColor: string;
}) {
  return (
    <div className="rounded-2xl p-4 flex items-center gap-3 frosted-card-dark" style={{ borderColor }}>
      <div className="p-2 rounded-xl flex-shrink-0" style={{ background: "rgba(5,8,20,0.5)" }}>{icon}</div>
      <div className="min-w-0">
        <div className="text-white font-bold text-xl leading-tight">{value}</div>
        <div className="text-blue-200/60 text-xs truncate">{label}</div>
      </div>
    </div>
  );
}
