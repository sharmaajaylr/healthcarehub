import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2, Users, BookOpen, Star, Globe, Search, MapPin,
  Video, Building2, TrendingUp, Heart, Shield, Zap,
} from "lucide-react";
import { useState } from "react";
import { t, LangCode } from "@/lib/i18n";

interface Props {
  onSearch: (term: string) => void;
  onSpecialtySelect: (specialty: string) => void;
  lang: LangCode;
}

const QUICK_SEARCHES = ["Cardiologist", "Dermatologist", "Neurologist", "Psychiatrist", "Diabetologist"];

export default function HeroSection({ onSearch, onSpecialtySelect, lang }: Props) {
  const [searchInput, setSearchInput] = useState("");

  const handleSearch = () => {
    if (searchInput.trim()) onSearch(searchInput.trim());
  };

  return (
    <div className="relative overflow-hidden" style={{ background: "transparent" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "rgba(5,8,20,0.45)" }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 mb-14">
          <div className="relative flex-shrink-0">
            <div className="relative w-40 h-40 lg:w-52 lg:h-52">
              <div className="absolute inset-0 rounded-full blur-md opacity-30 animate-pulse"
                style={{ background: "linear-gradient(135deg, #2b5cff, #1e4fd8)" }} />
              <div className="relative w-full h-full rounded-full flex items-center justify-center shadow-2xl"
                style={{
                  background: "linear-gradient(135deg, #1e4fd8, #0a1a4a)",
                  border: "4px solid rgba(43,92,255,0.4)",
                  boxShadow: "0 0 40px rgba(43,92,255,0.25)"
                }}>
                <span className="text-5xl lg:text-6xl font-bold text-white tracking-wide">SR</span>
              </div>
              <div className="absolute -bottom-1 -right-1 rounded-full p-1.5 shadow-lg"
                style={{ background: "#1e4fd8", border: "2px solid #050814" }}>
                <CheckCircle2 className="w-5 h-5 text-white fill-white" />
              </div>
            </div>
            <div className="absolute -top-3 -left-8 backdrop-blur-sm rounded-xl px-3 py-2 shadow-xl hidden lg:block frosted-card">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-white text-sm font-semibold">4.9 Rating</span>
              </div>
            </div>
            <div className="absolute -bottom-3 -right-10 backdrop-blur-sm rounded-xl px-3 py-2 shadow-xl hidden lg:block frosted-card">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: "#7ea8ff" }} />
                <span className="text-white text-sm font-semibold">2.4M Followers</span>
              </div>
            </div>
          </div>

          <div className="flex-1 text-center lg:text-left">
            <div className="flex flex-wrap items-center gap-2 justify-center lg:justify-start mb-3">
              <Badge className="text-xs font-semibold px-3 py-1 border"
                style={{ background: "rgba(43,92,255,0.2)", color: "#7ea8ff", borderColor: "rgba(43,92,255,0.35)" }}>
                ✦ AI Health Influencer
              </Badge>
              <Badge className="bg-yellow-500/15 text-yellow-300 border border-yellow-500/25 text-xs font-semibold px-3 py-1">
                ⭐ Featured Ambassador
              </Badge>
            </div>
            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-3 tracking-tight leading-tight drop-shadow-lg">
              {t("hero.tagline", lang)}
            </h1>
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 mb-5 frosted-card">
              <Globe className="w-4 h-4" style={{ color: "#7ea8ff" }} />
              <span className="text-sm font-medium italic" style={{ color: "#a8c4ff" }}>
                "Bridging clinical expertise with everyday wellness"
              </span>
            </div>
            <p className="text-gray-200 text-base leading-relaxed mb-5 max-w-2xl drop-shadow">
              {t("hero.subtitle", lang)}
            </p>
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-6">
              {["Preventive Care", "Nutrition", "Mental Wellness", "Chronic Disease"].map((tag) => (
                <span key={tag} className="text-xs px-3 py-1 rounded-full frosted-card text-gray-200">
                  {tag}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto lg:mx-0">
              <StatCard icon={<Users className="w-4 h-4" />} value="2.4M" label="Followers" />
              <StatCard icon={<BookOpen className="w-4 h-4" />} value="850+" label="Articles" />
              <StatCard icon={<Star className="w-4 h-4" />} value="12 Yrs" label="Experience" />
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto mb-8">
          <p className="text-center text-blue-200/70 text-sm mb-3">Find the right doctor for you</p>
          <div className="flex flex-col sm:flex-row gap-2 rounded-2xl p-2 frosted-card">
            <div className="flex items-center gap-2 flex-1 rounded-xl px-4 py-2.5"
              style={{ background: "rgba(5,8,20,0.5)" }}>
              <Search className="w-4 h-4 text-blue-300/60 flex-shrink-0" />
              <input
                className="bg-transparent text-white placeholder:text-blue-200/40 text-sm outline-none w-full"
                placeholder={t("hero.searchPlaceholder", lang)}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl px-4 py-2.5 sm:w-44"
              style={{ background: "rgba(5,8,20,0.5)" }}>
              <MapPin className="w-4 h-4 text-blue-300/60 flex-shrink-0" />
              <span className="text-blue-200/40 text-sm">{t("hero.allCities", lang)}</span>
            </div>
            <Button
              onClick={handleSearch}
              className="rounded-xl px-6 font-semibold text-white"
              style={{ background: "linear-gradient(135deg, #1e4fd8, #2b5cff)" }}
            >
              {t("hero.searchBtn", lang)}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-3">
            <span className="text-blue-200/50 text-xs pt-1">Quick:</span>
            {QUICK_SEARCHES.map((q) => (
              <button
                key={q}
                onClick={() => { setSearchInput(q); onSearch(q); }}
                className="text-xs px-3 py-1 rounded-full transition-all"
                style={{
                  color: "#7ea8ff",
                  border: "1px solid rgba(43,92,255,0.3)",
                  background: "rgba(43,92,255,0.08)"
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(43,92,255,0.18)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(43,92,255,0.5)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(43,92,255,0.08)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(43,92,255,0.3)";
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto pt-8"
          style={{ borderTop: "1px solid rgba(43,92,255,0.2)" }}>
          {[
            { value: "500+", label: t("hero.trustDoctors", lang), icon: <CheckCircle2 className="w-4 h-4" style={{ color: "#7ea8ff" }} /> },
            { value: "50+", label: t("hero.trustSpecialties", lang), icon: <Heart className="w-4 h-4 text-rose-400" /> },
            { value: "30+", label: t("hero.trustCities", lang), icon: <MapPin className="w-4 h-4 text-blue-400" /> },
            { value: "1M+", label: t("hero.trustPatients", lang), icon: <TrendingUp className="w-4 h-4 text-yellow-400" /> },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="flex justify-center mb-1">{s.icon}</div>
              <div className="text-white font-bold text-xl drop-shadow">{s.value}</div>
              <div className="text-blue-200/60 text-xs">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(43,92,255,0.2)", background: "rgba(10,26,74,0.35)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2 text-blue-200/60">
              <Shield className="w-4 h-4" style={{ color: "#7ea8ff" }} />
              <span>Transparent 70/30 fee split — doctors earn <span className="font-semibold" style={{ color: "#7ea8ff" }}>70%</span> of every consultation</span>
            </div>
            <span className="text-blue-900 hidden sm:block">|</span>
            <div className="flex items-center gap-2 text-blue-200/60">
              <Video className="w-4 h-4 text-blue-400" />
              <span>Online Video Consult</span>
            </div>
            <span className="text-blue-900 hidden sm:block">|</span>
            <div className="flex items-center gap-2 text-blue-200/60">
              <Building2 className="w-4 h-4 text-blue-400" />
              <span>In-Clinic Visit</span>
            </div>
            <span className="text-blue-900 hidden sm:block">|</span>
            <div className="flex items-center gap-2 text-blue-200/60">
              <Globe className="w-4 h-4 text-green-400" />
              <span>Multilingual Support</span>
            </div>
            <span className="text-blue-900 hidden sm:block">|</span>
            <div className="flex items-center gap-2 text-blue-200/60">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>Instant Booking</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-xl p-3 text-center frosted-card">
      <div className="flex justify-center mb-1" style={{ color: "#7ea8ff" }}>{icon}</div>
      <div className="text-white font-bold text-lg leading-tight">{value}</div>
      <div className="text-blue-200/60 text-xs">{label}</div>
    </div>
  );
}
