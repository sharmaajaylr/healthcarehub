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
import { Search, SlidersHorizontal, Users, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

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

interface Props {
  externalSearch?: string;
  externalSpecialty?: string;
  onSearchConsumed?: () => void;
}

export default function ProfessionalsDirectory({ externalSearch, externalSpecialty, onSearchConsumed }: Props) {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(externalSearch ?? "");
  const [specialty, setSpecialty] = useState(externalSpecialty ?? "All Specialties");
  const [activeAvailability, setActiveAvailability] = useState<"all" | "available">("all");
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (externalSearch !== undefined) { setSearchTerm(externalSearch); onSearchConsumed?.(); }
  }, [externalSearch]);

  useEffect(() => {
    if (externalSpecialty !== undefined) { setSpecialty(externalSpecialty); }
  }, [externalSpecialty]);

  const fetchProfessionals = useCallback(async () => {
    setLoading(true);
    try {
      const params: { specialty?: string; search?: string } = {};
      if (specialty !== "All Specialties") params.specialty = specialty;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      const resp = await backend.healthcare.listProfessionals(params);
      const filtered = activeAvailability === "available"
        ? resp.professionals.filter((p) => p.availability === "available")
        : resp.professionals;
      setProfessionals(filtered);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load professionals.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [specialty, searchTerm, activeAvailability, toast]);

  useEffect(() => {
    const timer = setTimeout(() => fetchProfessionals(), 300);
    return () => clearTimeout(timer);
  }, [fetchProfessionals]);

  const handleDelete = async (id: string) => {
    try {
      await backend.healthcare.deleteProfessional({ id });
      setProfessionals((prev) => prev.filter((p) => p.id !== id));
      setSelectedProfessional(null);
      toast({ title: "Deleted", description: "Professional removed from directory." });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to delete professional.", variant: "destructive" });
    }
  };

  const hasActiveFilters = searchTerm || specialty !== "All Specialties" || activeAvailability !== "all";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-500/10 rounded-lg">
            <Users className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Healthcare Professionals</h2>
            <p className="text-gray-400 text-sm mt-0.5">
              {loading ? "Loading..." : `${professionals.length} verified experts in our network`}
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
              onClick={() => setSpecialty(pill === "All" ? "All Specialties" : pill)}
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
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by name, specialty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-gray-900 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <Select value={specialty} onValueChange={setSpecialty}>
            <SelectTrigger className="w-52 bg-gray-900 border-gray-700 text-white">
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
        <div className="flex gap-2">
          <button
            onClick={() => setActiveAvailability("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              activeAvailability === "all" ? "bg-gray-700 border-gray-600 text-white" : "border-gray-700 text-gray-500 hover:border-gray-600"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveAvailability("available")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 ${
              activeAvailability === "available" ? "bg-green-500/20 border-green-500/40 text-green-300" : "border-gray-700 text-gray-500 hover:border-gray-600"
            }`}
          >
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full" /> Available Now
          </button>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setSearchTerm(""); setSpecialty("All Specialties"); setActiveAvailability("all"); }}
            className="text-gray-400 hover:text-white gap-1.5"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </Button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {professionals.map((p) => (
            <ProfessionalCard key={p.id} professional={p} onClick={() => setSelectedProfessional(p)} />
          ))}
        </div>
      )}

      {selectedProfessional && (
        <ProfessionalModal
          professional={selectedProfessional}
          onClose={() => setSelectedProfessional(null)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
