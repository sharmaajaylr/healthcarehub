import { useState, useEffect, useCallback } from "react";
import backend from "~backend/client";
import type { Professional } from "~backend/healthcare/types";
import ProfessionalCard from "./ProfessionalCard";
import ProfessionalModal from "./ProfessionalModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search, SlidersHorizontal, Users, X, ChevronLeft, ChevronRight,
  Tag, MapPin, ArrowUpDown, Video, Building2, Globe, IndianRupee,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { t, LangCode } from "@/lib/i18n";

const QUICK_PILLS = ["All", "Cardiology", "Dermatology", "Psychiatry", "Neurology", "Endocrinology", "Orthopedics"];

const ALL_TAGS = [
  "AI Influencer", "Preventive Care", "Nutrition", "Mental Wellness", "Chronic Disease",
  "Cardiology", "Heart Health", "Interventional", "Brain Health", "Cognitive Care",
  "Sports Medicine", "Joint Replacement", "Skincare", "Cosmetic", "Wellness",
  "Therapy", "Diabetes", "Thyroid", "Gut Health", "Liver", "Digestive",
];

const SORT_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "rating", label: "Highest Rated" },
  { value: "experience", label: "Most Experienced" },
  { value: "fee_asc", label: "Fee: Low to High" },
  { value: "fee_desc", label: "Fee: High to Low" },
];

const PAGE_SIZE = 6;

type AvailabilityFilter = "all" | "available" | "busy" | "unavailable";
type ModeFilter = "all" | "online" | "in-clinic";

interface Props {
  externalSearch?: string;
  externalSpecialty?: string;
  onSearchConsumed?: () => void;
  lang?: LangCode;
}

const inputStyle = {
  background: "rgba(5,8,20,0.6)",
  border: "1px solid rgba(43,92,255,0.2)",
  color: "white",
};

export default function ProfessionalsDirectory({ externalSearch, externalSpecialty, onSearchConsumed, lang = "en" }: Props) {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(externalSearch ?? "");
  const [specialty, setSpecialty] = useState(externalSpecialty ?? "All Specialties");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [sortBy, setSortBy] = useState("default");
  const [selectedCity, setSelectedCity] = useState("all");
  const [cities, setCities] = useState<string[]>([]);
  const [specialties, setSpecialties] = useState<string[]>(["All Specialties"]);
  const [page, setPage] = useState(0);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);

  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [consultationMode, setConsultationMode] = useState<ModeFilter>("all");
  const [language, setLanguage] = useState("all");
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);

  const { toast } = useToast();

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    backend.healthcare.getLocations().then((resp) => {
      setCities(resp.locations);
    }).catch(console.error);

    backend.healthcare.getLanguages().then((resp) => {
      setAvailableLanguages(resp.languages);
    }).catch(console.error);

    backend.healthcare.getSpecialties().then((resp) => {
      setSpecialties(["All Specialties", ...resp.specialties]);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (externalSearch !== undefined) {
      setSearchTerm(externalSearch);
      setPage(0);
      onSearchConsumed?.();
    }
  }, [externalSearch]);

  useEffect(() => {
    if (externalSpecialty !== undefined) {
      setSpecialty(externalSpecialty);
      setPage(0);
    }
  }, [externalSpecialty]);

  const fetchProfessionals = useCallback(async () => {
    setLoading(true);
    try {
      const params: {
        specialty?: string;
        location?: string;
        search?: string;
        availability?: string;
        tag?: string;
        sortBy?: string;
        limit?: number;
        offset?: number;
        minFee?: number;
        maxFee?: number;
        consultationMode?: string;
        language?: string;
      } = {
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      };
      if (specialty !== "All Specialties") params.specialty = specialty;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (availability !== "all") params.availability = availability;
      if (selectedTag) params.tag = selectedTag;
      if (sortBy !== "default") params.sortBy = sortBy;
      if (selectedCity !== "all") params.location = selectedCity;
      if (minFee.trim()) params.minFee = Number(minFee);
      if (maxFee.trim()) params.maxFee = Number(maxFee);
      if (consultationMode !== "all") params.consultationMode = consultationMode;
      if (language !== "all") params.language = language;

      const resp = await backend.healthcare.listProfessionals(params);
      setProfessionals(resp.professionals);
      setTotal(resp.total);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load professionals.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [specialty, searchTerm, availability, selectedTag, sortBy, selectedCity, page, minFee, maxFee, consultationMode, language, toast]);

  useEffect(() => {
    const timer = setTimeout(() => fetchProfessionals(), 300);
    return () => clearTimeout(timer);
  }, [fetchProfessionals]);

  const resetPage = () => setPage(0);

  const handleDelete = async (id: string) => {
    try {
      await backend.healthcare.deleteProfessional({ id });
      setSelectedProfessional(null);
      toast({ title: "Deleted", description: "Professional removed from directory." });
      fetchProfessionals();
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to delete professional.", variant: "destructive" });
    }
  };

  const handleUpdated = (updated: Professional) => {
    setProfessionals((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setSelectedProfessional(updated);
  };

  const hasActiveFilters = searchTerm || specialty !== "All Specialties" || availability !== "all"
    || selectedTag || sortBy !== "default" || selectedCity !== "all"
    || minFee || maxFee || consultationMode !== "all" || language !== "all";

  const selectContentStyle = "border" as const;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ background: "rgba(43,92,255,0.15)" }}>
            <Users className="w-5 h-5" style={{ color: "#7ea8ff" }} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{t("directory.title", lang)}</h2>
            <p className="text-blue-200/60 text-sm mt-0.5">
              {loading ? t("directory.loading", lang) : `${total} ${t("directory.subtitle", lang)}`}
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-none">
        {QUICK_PILLS.map((pill) => {
          const isActive = pill === "All" ? specialty === "All Specialties" : specialty === pill;
          return (
            <button
              key={pill}
              onClick={() => { setSpecialty(pill === "All" ? "All Specialties" : pill); resetPage(); }}
              className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all"
              style={isActive ? {
                background: "linear-gradient(135deg, #1e4fd8, #2b5cff)",
                border: "1px solid #2b5cff",
                color: "white",
                boxShadow: "0 4px 16px rgba(43,92,255,0.35)"
              } : {
                background: "rgba(5,8,20,0.5)",
                border: "1px solid rgba(43,92,255,0.2)",
                color: "#a8c4ff",
              }}
            >
              {pill}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300/50" />
          <Input
            placeholder="Search by name, specialty..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); resetPage(); }}
            className="pl-9 placeholder:text-blue-200/40"
            style={inputStyle}
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-blue-300/50 flex-shrink-0" />
          <Select value={specialty} onValueChange={(v) => { setSpecialty(v); resetPage(); }}>
            <SelectTrigger className="w-48 text-white" style={inputStyle}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#0a1a4a] border-[rgba(43,92,255,0.3)] text-white">
              {specialties.map((s) => (
                <SelectItem key={s} value={s} className="text-gray-200 focus:bg-blue-600/20 focus:text-blue-200">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Select value={availability} onValueChange={(v) => { setAvailability(v as AvailabilityFilter); resetPage(); }}>
          <SelectTrigger className="w-44 text-white" style={inputStyle}>
            <SelectValue placeholder="Availability" />
          </SelectTrigger>
          <SelectContent className="bg-[#0a1a4a] border-[rgba(43,92,255,0.3)] text-white">
            <SelectItem value="all" className="text-gray-200 focus:bg-blue-600/20">All Availability</SelectItem>
            <SelectItem value="available" className="text-green-300 focus:bg-green-500/20">
              <span className="flex items-center gap-2"><span className="w-2 h-2 bg-green-400 rounded-full inline-block" />Available</span>
            </SelectItem>
            <SelectItem value="busy" className="text-amber-300 focus:bg-amber-500/20">
              <span className="flex items-center gap-2"><span className="w-2 h-2 bg-amber-400 rounded-full inline-block" />Busy</span>
            </SelectItem>
            <SelectItem value="unavailable" className="text-red-300 focus:bg-red-500/20">
              <span className="flex items-center gap-2"><span className="w-2 h-2 bg-red-400 rounded-full inline-block" />Unavailable</span>
            </SelectItem>
          </SelectContent>
        </Select>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchTerm("");
              setSpecialty("All Specialties");
              setAvailability("all");
              setSelectedTag("");
              setSortBy("default");
              setSelectedCity("all");
              setMinFee("");
              setMaxFee("");
              setConsultationMode("all");
              setLanguage("all");
              setPage(0);
            }}
            className="text-blue-300/60 hover:text-white gap-1.5"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-blue-300/50 flex-shrink-0" />
          <Select value={selectedCity} onValueChange={(v) => { setSelectedCity(v); resetPage(); }}>
            <SelectTrigger className="w-44 text-white" style={inputStyle}>
              <SelectValue placeholder="All Cities" />
            </SelectTrigger>
            <SelectContent className="bg-[#0a1a4a] border-[rgba(43,92,255,0.3)]">
              <SelectItem value="all" className="text-gray-200 focus:bg-blue-600/20">All Cities</SelectItem>
              {cities.map((city) => (
                <SelectItem key={city} value={city} className="text-gray-200 focus:bg-blue-600/20">
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-blue-300/50 flex-shrink-0" />
          <Select value={sortBy} onValueChange={(v) => { setSortBy(v); resetPage(); }}>
            <SelectTrigger className="w-44 text-white" style={inputStyle}>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="bg-[#0a1a4a] border-[rgba(43,92,255,0.3)]">
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="text-gray-200 focus:bg-blue-600/20">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-blue-300/50 flex-shrink-0" />
          <Select value={consultationMode} onValueChange={(v) => { setConsultationMode(v as ModeFilter); resetPage(); }}>
            <SelectTrigger className="w-40 text-white" style={inputStyle}>
              <SelectValue placeholder="All Modes" />
            </SelectTrigger>
            <SelectContent className="bg-[#0a1a4a] border-[rgba(43,92,255,0.3)]">
              <SelectItem value="all" className="text-gray-200 focus:bg-blue-600/20">All Modes</SelectItem>
              <SelectItem value="online" className="text-blue-300 focus:bg-blue-500/20">
                <span className="flex items-center gap-2"><Video className="w-3.5 h-3.5" /> Online</span>
              </SelectItem>
              <SelectItem value="in-clinic" className="text-purple-300 focus:bg-purple-500/20">
                <span className="flex items-center gap-2"><Building2 className="w-3.5 h-3.5" /> In-Clinic</span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        {availableLanguages.length > 0 && (
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-300/50 flex-shrink-0" />
            <Select value={language} onValueChange={(v) => { setLanguage(v); resetPage(); }}>
              <SelectTrigger className="w-40 text-white" style={inputStyle}>
                <SelectValue placeholder="All Languages" />
              </SelectTrigger>
              <SelectContent className="bg-[#0a1a4a] border-[rgba(43,92,255,0.3)]">
                <SelectItem value="all" className="text-gray-200 focus:bg-blue-600/20">All Languages</SelectItem>
                {availableLanguages.map((l) => (
                  <SelectItem key={l} value={l} className="text-gray-200 focus:bg-blue-600/20">{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <IndianRupee className="w-4 h-4 text-blue-300/50 flex-shrink-0" />
        <div className="flex items-center gap-2">
          <label className="text-xs text-blue-200/50 whitespace-nowrap">Fee range:</label>
          <Input
            type="number"
            min={0}
            placeholder="Min"
            value={minFee}
            onChange={(e) => { setMinFee(e.target.value); resetPage(); }}
            className="w-24 text-sm placeholder:text-blue-200/30"
            style={inputStyle}
          />
          <span className="text-blue-200/40 text-sm">—</span>
          <Input
            type="number"
            min={0}
            placeholder="Max"
            value={maxFee}
            onChange={(e) => { setMaxFee(e.target.value); resetPage(); }}
            className="w-24 text-sm placeholder:text-blue-200/30"
            style={inputStyle}
          />
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Tag className="w-3.5 h-3.5 text-blue-200/40" />
          <span className="text-xs text-blue-200/40 font-medium">Filter by tag</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_TAGS.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                onClick={() => { setSelectedTag(active ? "" : tag); resetPage(); }}
                className="text-xs px-3 py-1 rounded-full transition-all"
                style={active ? {
                  background: "rgba(30,79,216,0.25)",
                  border: "1px solid rgba(43,92,255,0.5)",
                  color: "#7ea8ff",
                } : {
                  background: "rgba(5,8,20,0.4)",
                  border: "1px solid rgba(43,92,255,0.15)",
                  color: "#a8c4ff99",
                }}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <div key={i} className="rounded-2xl h-72 animate-pulse"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(43,92,255,0.1)" }} />
          ))}
        </div>
      ) : professionals.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-white mb-2">No professionals found</h3>
          <p className="text-blue-200/60">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {professionals.map((p) => (
            <ProfessionalCard key={p.id} professional={p} onClick={() => setSelectedProfessional(p)} />
          ))}
        </div>
      )}

      {!loading && total > PAGE_SIZE && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="text-blue-200 gap-1.5 disabled:opacity-40"
            style={{ background: "rgba(5,8,20,0.5)", border: "1px solid rgba(43,92,255,0.25)" }}
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>
          <span className="text-sm text-blue-200/60">
            Page <span className="text-white font-semibold">{page + 1}</span> of{" "}
            <span className="text-white font-semibold">{totalPages}</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="text-blue-200 gap-1.5 disabled:opacity-40"
            style={{ background: "rgba(5,8,20,0.5)", border: "1px solid rgba(43,92,255,0.25)" }}
          >
            Next <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {selectedProfessional && (
        <ProfessionalModal
          professional={selectedProfessional}
          onClose={() => setSelectedProfessional(null)}
          onDelete={handleDelete}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
