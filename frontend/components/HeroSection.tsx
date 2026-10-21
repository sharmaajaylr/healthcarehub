import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Users, BookOpen, Star, Globe } from "lucide-react";

export default function HeroSection() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-teal-950/30">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-teal-400/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-600/3 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="relative w-44 h-44 lg:w-52 lg:h-52">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 animate-pulse opacity-30 blur-md" />
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center border-4 border-teal-400/30 shadow-2xl shadow-teal-500/20">
                <span className="text-5xl lg:text-6xl font-bold text-white tracking-wide">SR</span>
              </div>
              {/* Verified badge */}
              <div className="absolute -bottom-1 -right-1 bg-teal-500 rounded-full p-1.5 shadow-lg border-2 border-gray-900">
                <CheckCircle2 className="w-5 h-5 text-white fill-white" />
              </div>
            </div>

            {/* Floating stat cards */}
            <div className="absolute -top-4 -left-8 bg-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-xl px-3 py-2 shadow-xl hidden lg:block">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-white text-sm font-semibold">4.9 Rating</span>
              </div>
            </div>
            <div className="absolute -bottom-4 -right-10 bg-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-xl px-3 py-2 shadow-xl hidden lg:block">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-teal-400" />
                <span className="text-white text-sm font-semibold">2.4M Followers</span>
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="flex-1 text-center lg:text-left">
            <div className="flex flex-wrap items-center gap-2 justify-center lg:justify-start mb-3">
              <Badge className="bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold px-3 py-1">
                ✦ AI Health Influencer
              </Badge>
              <Badge className="bg-yellow-500/15 text-yellow-300 border border-yellow-500/25 text-xs font-semibold px-3 py-1">
                ⭐ Featured Ambassador
              </Badge>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-2 tracking-tight">
              Dr. Sonu Raina
            </h1>
            <p className="text-teal-400 font-semibold text-lg mb-4">
              AI Health Influencer & Wellness Advocate
            </p>

            <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/25 rounded-full px-4 py-2 mb-5">
              <Globe className="w-4 h-4 text-teal-400" />
              <span className="text-teal-300 text-sm font-medium italic">
                "Bridging the gap between clinical expertise and everyday wellness"
              </span>
            </div>

            <p className="text-gray-300 text-base leading-relaxed mb-6 max-w-2xl">
              Former clinical physician turned digital health advocate. Dr. Raina combines
              evidence-based medicine with approachable communication, making complex health
              topics understandable for everyone. Specializing in preventive healthcare,
              nutrition, mental wellness, and chronic disease management.
            </p>

            {/* Specialty tags */}
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-7">
              {["Preventive Care", "Nutrition", "Mental Wellness", "Chronic Disease"].map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-gray-800 border border-gray-700 text-gray-300 px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto lg:mx-0">
              <StatCard icon={<Users className="w-4 h-4" />} value="2.4M" label="Followers" />
              <StatCard icon={<BookOpen className="w-4 h-4" />} value="850+" label="Articles" />
              <StatCard icon={<Star className="w-4 h-4" />} value="12 Yrs" label="Experience" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-3 text-center">
      <div className="flex justify-center text-teal-400 mb-1">{icon}</div>
      <div className="text-white font-bold text-lg leading-tight">{value}</div>
      <div className="text-gray-400 text-xs">{label}</div>
    </div>
  );
}
