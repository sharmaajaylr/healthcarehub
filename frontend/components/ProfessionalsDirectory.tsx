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
import { Search, Filter, Users } from "lucide-react";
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

export default function ProfessionalsDirectory() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [specialty, setSpecialty] = useState("All Specialties");
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const { toast } = useToast();

  const fetchProfessionals = useCallback(async () => {
    setLoading(true);
    try {
      const params: { specialty?: string; search?: string } = {};
      if (specialty !== "All Specialties") params.specialty = specialty;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      const resp = await backend.healthcare.listProfessionals(params);
      setProfessionals(resp.professionals);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to load professionals.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [specialty, searchTerm, toast]);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-teal-500/10 rounded-lg">
          <Users className="w-5 h-5 text-teal-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Healthcare Professionals</h2>
          <p className="text-gray-400 text-sm mt-0.5">
            {professionals.length} verified experts in our network
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-gray-900 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500 focus:ring-teal-500/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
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
        {(searchTerm || specialty !== "All Specialties") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setSearchTerm(""); setSpecialty("All Specialties"); }}
            className="text-gray-400 hover:text-white"
          >
            Clear
          </Button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl h-64 animate-pulse" />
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
            <ProfessionalCard
              key={p.id}
              professional={p}
              onClick={() => setSelectedProfessional(p)}
            />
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
