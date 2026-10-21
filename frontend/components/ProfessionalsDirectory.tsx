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
import { Search, SlidersHorizontal, Users, X, ChevronLeft, ChevronRight, Tag, MapPin, ArrowUpDown } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { t, LangCode } from "@/lib/i18n";

const SPECIALTIES = [
  "All Specialties",
  "Preventive Medicine",
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Dermatology",
  "Psychiatry",
  "Endocrinology",
  "Gastroenterology",
];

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

interface Props {
  externalSearch?: string;
  externalSpecialty?: string;
  onSearchConsumed?: () => void;
  lang?: LangCode;
}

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
  const [page, setPage] = useState(0);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const { toast } = useToast();

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    backend.healthcare.getLocations().then((resp) => {
      setCities(resp.locations);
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

      const resp = await backend.healthcare.listProfessionals(params);
      setProfessionals(resp.professionals);
      setTotal(resp.total);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load professionals.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [specialty, searchTerm, availability, selectedTag, sortBy, selectedCity, page, toast]);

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

  const hasActiveFilters = searchTerm || specialty !== "All Specialties" || availability !== "all" || selectedTag || sortBy !== "default" || selectedCity !== "all";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-500/10 rounded-lg">
            <Users className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{t("directory.title", lang)}</h2>
            <p className="text-gray-400 text-sm mt-0.5">
              {loading ? t("directory.loading", lang) : `${total} ${t("directory.subtitle", lang)}`}
            </p>
          </div>
        </div>
      </div>

      {/* Quick specialty pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-none">
        {QUICK_PILLS.map((pill) => {
          const isActive = pill === "All" ? specialty === "All Specialties" : specialty === pill;
          return (
            <button
              key={pill}
              onClick={() => { setSpecialty(pill === "All" ? "All Specialties" : pill); resetPage(); }}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                isActive
                  ? "bg-teal-500 border-teal-500 text-white shadow-teal-500/30 shadow-md"
                  : "bg-gray-800/60 border-gray-700 text-gray-400 hover:border-teal-500/40 hover:text-teal-300"
              }`}
            >
              {pill}
            </button>
          );
        })}
      </div>

      {/* Filters row */}
      <div className="flex flex-col sm:flex-row gap-3 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by name, specialty..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); resetPage(); }}
            className="pl-9 bg-gray-900 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <Select value={specialty} onValueChange={(v) => { setSpecialty(v); resetPage(); }}>
            <SelectTrigger className="w-48 bg-gray-900 border-gray-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">
              {SPECIALTIES.map((s) => (
                <SelectItem key={s} value={s} className="text-gray-200 focus:bg-teal-500/20 focus:text-teal-300">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Select value={availability} onValueChange={(v) => { setAvailability(v as AvailabilityFilter); resetPage(); }}>
          <SelectTrigger className="w-44 bg-gray-900 border-gray-700 text-white">
            <SelectValue placeholder="Availability" />
          </SelectTrigger>
          <SelectContent className="bg-gray-900 border-gray-700">
            <SelectItem value="all" className="text-gray-200 focus:bg-teal-500/20">All Availability</SelectItem>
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
              setPage(0);
            }}
            className="text-gray-400 hover:text-white gap-1.5"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </Button>
        )}
      </div>

      {/* Second filter row: city + sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <Select value={selectedCity} onValueChange={(v) => { setSelectedCity(v); resetPage(); }}>
            <SelectTrigger className="w-52 bg-gray-900 border-gray-700 text-white">
              <SelectValue placeholder="All Cities" />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">
              <SelectItem value="all" className="text-gray-200 focus:bg-teal-500/20">All Cities</SelectItem>
              {cities.map((city) => (
                <SelectItem key={city} value={city} className="text-gray-200 focus:bg-teal-500/20">
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <Select value={sortBy} onValueChange={(v) => { setSortBy(v); resetPage(); }}>
            <SelectTrigger className="w-48 bg-gray-900 border-gray-700 text-white">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="text-gray-200 focus:bg-teal-500/20">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tag cloud */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Tag className="w-3.5 h-3.5 text-gray-500" />
          <span className="text-xs text-gray-500 font-medium">Filter by tag</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_TAGS.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                onClick={() => { setSelectedTag(active ? "" : tag); resetPage(); }}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${
                  active
                    ? "bg-teal-500/20 border-teal-500/50 text-teal-300"
                    : "bg-gray-800/50 border-gray-700 text-gray-400 hover:border-teal-500/30 hover:text-teal-400"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl h-72 animate-pulse" />
          ))}
        </div>
      ) : professionals.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-white mb-2">No professionals found</h3>
          <p className="text-gray-400">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {professionals.map((p) => (
            <ProfessionalCard key={p.id} professional={p} onClick={() => setSelectedProfessional(p)} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && total > PAGE_SIZE && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 gap-1.5 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>
          <span className="text-sm text-gray-400">
            Page <span className="text-white font-semibold">{page + 1}</span> of{" "}
            <span className="text-white font-semibold">{totalPages}</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 gap-1.5 disabled:opacity-40"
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
