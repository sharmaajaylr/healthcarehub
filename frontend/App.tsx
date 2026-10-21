import { useState, useRef } from "react";
import HeroSection from "./components/HeroSection";
import SpecialtiesSection from "./components/SpecialtiesSection";
import StatsBar from "./components/StatsBar";
import ProfessionalsDirectory from "./components/ProfessionalsDirectory";
import AddProfessionalForm from "./components/AddProfessionalForm";
import Footer from "./components/Footer";
import { Toaster } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";
import { Stethoscope, Plus, Users } from "lucide-react";

type View = "directory" | "add";

export default function App() {
  const [view, setView] = useState<View>("directory");
  const [refreshKey, setRefreshKey] = useState(0);
  const [heroSearch, setHeroSearch] = useState<string | undefined>(undefined);
  const [heroSpecialty, setHeroSpecialty] = useState<string | undefined>(undefined);
  const directoryRef = useRef<HTMLDivElement>(null);

  const scrollToDirectory = () => {
    directoryRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleHeroSearch = (term: string) => {
    setHeroSearch(term);
    setView("directory");
    setTimeout(scrollToDirectory, 100);
  };

  const handleSpecialtySelect = (specialty: string) => {
    setHeroSpecialty(specialty);
    setView("directory");
    setTimeout(scrollToDirectory, 100);
  };

  const handleAdded = () => {
    setView("directory");
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="dark min-h-screen bg-gray-950 text-gray-100">
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView("directory")}>
              <div className="p-2 bg-teal-500/10 rounded-lg">
                <Stethoscope className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <span className="font-bold text-white text-lg">Health Care</span>
                <span className="text-teal-400 text-lg font-bold"> Hub</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView("directory")}
                className={`gap-2 ${view === "directory" ? "text-teal-400 bg-teal-500/10" : "text-gray-400 hover:text-white"}`}
              >
                <Users className="w-4 h-4" />
                Directory
              </Button>
              <Button
                size="sm"
                onClick={() => setView("add")}
                className="gap-2 bg-teal-500 hover:bg-teal-600 text-white"
              >
                <Plus className="w-4 h-4" />
                Add Professional
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main>
        {view === "directory" && (
          <>
            <HeroSection onSearch={handleHeroSearch} onSpecialtySelect={handleSpecialtySelect} />
            <SpecialtiesSection onSelect={handleSpecialtySelect} />
            <div className="border-t border-gray-800/60 bg-gray-900/30">
              <StatsBar />
            </div>
            <div ref={directoryRef}>
              <ProfessionalsDirectory
                key={refreshKey}
                externalSearch={heroSearch}
                externalSpecialty={heroSpecialty}
                onSearchConsumed={() => setHeroSearch(undefined)}
              />
            </div>
            <Footer />
          </>
        )}
        {view === "add" && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <AddProfessionalForm onAdded={handleAdded} onCancel={() => setView("directory")} />
          </div>
        )}
      </main>

      <Toaster />
    </div>
  );
}
