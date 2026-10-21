import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2, Users, BookOpen, Star, Globe, Search, MapPin,
  Video, Building2, Brain, TrendingUp, Heart, Shield, Zap,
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
    <div className="relative overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-teal-950/30">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-teal-400/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/3 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 mb-14">
          <div className="relative flex-shrink-0">
            <div className="relative w-40 h-40 lg:w-52 lg:h-52">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 animate-pulse opacity-20 blur-md" />
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center border-4 border-teal-400/30 shadow-2xl shadow-teal-500/20">
                <span className="text-5xl lg:text-6xl font-bold text-white tracking-wide">SR</span>
              </div>
              <div className="absolute -bottom-1 -right-1 bg-teal-500 rounded-full p-1.5 shadow-lg border-2 border-gray-900">
                <CheckCircle2 className="w-5 h-5 text-white fill-white" />
              </div>
            </div>
            <div className="absolute -top-3 -left-8 bg-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-xl px-3 py-2 shadow-xl hidden lg:block">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-white text-sm font-semibold">4.9 Rating</span>
              </div>
            </div>
            <div className="absolute -bottom-3 -right-10 bg-gray-800/90 backdrop-blur-sm border border-gray-700/50 rounded-xl px-3 py-2 shadow-xl hidden lg:block">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-teal-400" />
                <span className="text-white text-sm font-semibold">2.4M Followers</span>
              </div>
            </div>
          </div>

          <div className="flex-1 text-center lg:text-left">
            <div className="flex flex-wrap items-center gap-2 justify-center lg:justify-start mb-3">
              <Badge className="bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold px-3 py-1">
                ✦ AI Health Influencer
              </Badge>
              <Badge className="bg-yellow-500/15 text-yellow-300 border border-yellow-500/25 text-xs font-semibold px-3 py-1">
                ⭐ Featured Ambassador
              </Badge>
            </div>
            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-3 tracking-tight leading-tight">
              {t("hero.tagline", lang)}
            </h1>
            <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/25 rounded-full px-4 py-2 mb-5">
              <Globe className="w-4 h-4 text-teal-400" />
              <span className="text-teal-300 text-sm font-medium italic">
                "Bridging clinical expertise with everyday wellness"
              </span>
            </div>
            <p className="text-gray-300 text-base leading-relaxed mb-5 max-w-2xl">
              {t("hero.subtitle", lang)}
            </p>
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-6">
              {["Preventive Care", "Nutrition", "Mental Wellness", "Chronic Disease"].map((tag) => (
                <span key={tag} className="text-xs bg-gray-800 border border-gray-700 text-gray-300 px-3 py-1 rounded-full">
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

        {/* Search */}
        <div className="max-w-3xl mx-auto mb-8">
          <p className="text-center text-gray-400 text-sm mb-3">Find the right doctor for you</p>
          <div className="flex flex-col sm:flex-row gap-2 bg-gray-800/80 border border-gray-700 rounded-2xl p-2 backdrop-blur-sm">
            <div className="flex items-center gap-2 flex-1 bg-gray-900 rounded-xl px-4 py-2.5">
              <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input
                className="bg-transparent text-white placeholder:text-gray-500 text-sm outline-none w-full"
                placeholder={t("hero.searchPlaceholder", lang)}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <div className="flex items-center gap-2 bg-gray-900 rounded-xl px-4 py-2.5 sm:w-44">
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="text-gray-500 text-sm">{t("hero.allCities", lang)}</span>
            </div>
            <Button onClick={handleSearch} className="bg-teal-500 hover:bg-teal-600 text-white rounded-xl px-6 font-semibold">
              {t("hero.searchBtn", lang)}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-3">
            <span className="text-gray-500 text-xs pt-1">Quick:</span>
            {QUICK_SEARCHES.map((q) => (
              <button
                key={q}
                onClick={() => { setSearchInput(q); onSearch(q); }}
                className="text-xs text-teal-400 hover:text-teal-300 border border-teal-500/30 hover:border-teal-400/50 bg-teal-500/5 hover:bg-teal-500/10 px-3 py-1 rounded-full transition-all"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Trust stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto border-t border-gray-800 pt-8">
          {[
            { value: "500+", label: t("hero.trustDoctors", lang), icon: <CheckCircle2 className="w-4 h-4 text-teal-400" /> },
            { value: "50+", label: t("hero.trustSpecialties", lang), icon: <Heart className="w-4 h-4 text-rose-400" /> },
            { value: "30+", label: t("hero.trustCities", lang), icon: <MapPin className="w-4 h-4 text-blue-400" /> },
            { value: "1M+", label: t("hero.trustPatients", lang), icon: <TrendingUp className="w-4 h-4 text-yellow-400" /> },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="flex justify-center mb-1">{s.icon}</div>
              <div className="text-white font-bold text-xl">{s.value}</div>
              <div className="text-gray-400 text-xs">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Platform transparency banner */}
      <div className="border-t border-teal-500/20 bg-gradient-to-r from-teal-950/50 to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2 text-gray-400">
              <Shield className="w-4 h-4 text-teal-400" />
              <span>Transparent 70/30 fee split — doctors earn <span className="text-teal-400 font-semibold">70%</span> of every consultation</span>
            </div>
            <span className="text-gray-700 hidden sm:block">|</span>
            <div className="flex items-center gap-2 text-gray-400">
              <Video className="w-4 h-4 text-blue-400" />
              <span>Online Video Consult</span>
            </div>
            <span className="text-gray-700 hidden sm:block">|</span>
            <div className="flex items-center gap-2 text-gray-400">
              <Building2 className="w-4 h-4 text-purple-400" />
              <span>In-Clinic Visit</span>
            </div>
            <span className="text-gray-700 hidden sm:block">|</span>
            <div className="flex items-center gap-2 text-gray-400">
              <Globe className="w-4 h-4 text-green-400" />
              <span>Multilingual Support</span>
            </div>
            <span className="text-gray-700 hidden sm:block">|</span>
            <div className="flex items-center gap-2 text-gray-400">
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
    <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-3 text-center">
      <div className="flex justify-center text-teal-400 mb-1">{icon}</div>
      <div className="text-white font-bold text-lg leading-tight">{value}</div>
      <div className="text-gray-400 text-xs">{label}</div>
    </div>
  );
}
