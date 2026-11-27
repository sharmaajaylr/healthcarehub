import { useState, useRef, useEffect } from "react";
import HeroSection from "./components/HeroSection";
import SpecialtiesSection from "./components/SpecialtiesSection";
import StatsBar from "./components/StatsBar";
import ProfessionalsDirectory from "./components/ProfessionalsDirectory";
import AddProfessionalForm from "./components/AddProfessionalForm";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import DoctorDashboard from "./components/DoctorDashboard";
import BookingLookup from "./components/BookingLookup";
import AdminDashboard from "./components/AdminDashboard";
import PatientProfile from "./components/PatientProfile";
import LanguageSwitcher from "./components/LanguageSwitcher";
import NotificationBell from "./components/NotificationBell";
import { Toaster } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";
import {
  Stethoscope, Plus, Users, LogIn, LogOut, LayoutDashboard,
  UserCircle2, ChevronDown, CalendarDays, Shield, User,
} from "lucide-react";
import { detectLanguage, LangCode, t } from "@/lib/i18n";
import { getSavedUser, clearSession, AuthUser, getToken } from "@/lib/auth";
import backend from "~backend/client";
import "./tiedye.css";

type View = "directory" | "add" | "dashboard" | "bookings" | "admin" | "profile";

export default function App() {
  const [lang, setLang] = useState<LangCode>(detectLanguage);
  const [view, setView] = useState<View>("directory");
  const [refreshKey, setRefreshKey] = useState(0);
  const [heroSearch, setHeroSearch] = useState<string | undefined>(undefined);
  const [heroSpecialty, setHeroSpecialty] = useState<string | undefined>(undefined);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [user, setUser] = useState<AuthUser | null>(getSavedUser);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const directoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    const meta = LANGUAGES_META.find((l) => l.code === lang);
    document.documentElement.setAttribute("dir", meta?.dir ?? "ltr");
  }, [lang]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (token && !user) {
      backend.with({ requestInit: { headers: { Authorization: `Bearer ${token}` } } }).auth.me()
        .then((resp) => setUser(resp.user as AuthUser))
        .catch(() => clearSession());
    }
  }, []);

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

  const handleAuth = (authUser: AuthUser) => {
    setUser(authUser);
    setShowAuth(false);
    if (authUser.role === "doctor") setView("dashboard");
    else if (authUser.role === "admin") setView("admin");
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setView("directory");
    setUserMenuOpen(false);
  };

  const openLogin = () => { setAuthMode("login"); setShowAuth(true); };
  const openRegister = () => { setAuthMode("register"); setShowAuth(true); };

  return (
    <div className="dark min-h-screen tiedye-bg text-gray-100">
      <nav className="frosted-nav sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => setView("directory")}
            >
              <div className="p-2 rounded-lg" style={{ background: "rgba(43,92,255,0.15)" }}>
                <Stethoscope className="w-5 h-5" style={{ color: "#7ea8ff" }} />
              </div>
              <div>
                <span className="font-bold text-white text-lg">Health Care</span>
                <span className="text-lg font-bold" style={{ color: "#7ea8ff" }}> Hub</span>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView("directory")}
                className={`gap-2 hidden sm:flex ${view === "directory" ? "text-blue-300 bg-blue-500/15" : "text-gray-400 hover:text-white"}`}
              >
                <Users className="w-4 h-4" />
                {t("nav.directory", lang)}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView("bookings")}
                className={`gap-2 hidden sm:flex ${view === "bookings" ? "text-blue-300 bg-blue-500/15" : "text-gray-400 hover:text-white"}`}
              >
                <CalendarDays className="w-4 h-4" />
                My Bookings
              </Button>

              {user?.role === "doctor" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setView("dashboard")}
                  className={`gap-2 hidden sm:flex ${view === "dashboard" ? "text-blue-300 bg-blue-500/15" : "text-gray-400 hover:text-white"}`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  {t("nav.dashboard", lang)}
                </Button>
              )}

              {user?.role === "admin" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setView("admin")}
                  className={`gap-2 hidden sm:flex ${view === "admin" ? "text-amber-400 bg-amber-500/10" : "text-gray-400 hover:text-white"}`}
                >
                  <Shield className="w-4 h-4" />
                  Admin
                </Button>
              )}

              {(user?.role === "admin" || !user) && (
                <Button
                  size="sm"
                  onClick={() => {
                    if (!user) { openLogin(); return; }
                    setView("add");
                  }}
                  className="gap-2 hidden sm:flex text-white"
                  style={{ background: "linear-gradient(135deg, #1e4fd8, #2b5cff)" }}
                >
                  <Plus className="w-4 h-4" />
                  {t("nav.addDoctor", lang)}
                </Button>
              )}

              <LanguageSwitcher current={lang} onChange={setLang} />

              {user && <NotificationBell userId={user.id} />}

              {user ? (
                <div ref={userMenuRef} className="relative">
                  <button
                    onClick={() => setUserMenuOpen((o) => !o)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all text-sm"
                    style={{ background: "rgba(30,79,216,0.15)", border: "1px solid rgba(43,92,255,0.3)" }}
                  >
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: "linear-gradient(135deg, #1e4fd8, #2b5cff)" }}>
                      {user.name[0]}
                    </div>
                    <span className="text-gray-200 hidden sm:inline max-w-24 truncate">{user.name}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl z-50 overflow-hidden frosted-card-dark">
                      <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(43,92,255,0.15)" }}>
                        <p className="text-white font-semibold text-sm truncate">{user.name}</p>
                        <p className="text-gray-500 text-xs truncate">{user.email}</p>
                        <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                          user.role === "doctor" ? "bg-blue-500/15 text-blue-300"
                          : user.role === "admin" ? "bg-amber-500/15 text-amber-400"
                          : "bg-blue-500/15 text-blue-300"
                        }`}>
                          {user.role}
                        </span>
                      </div>
                      {user.role === "doctor" && (
                        <button
                          onClick={() => { setView("dashboard"); setUserMenuOpen(false); }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-blue-300 transition-colors"
                          style={{ background: "transparent" }}
                          onMouseEnter={e => (e.currentTarget.style.background = "rgba(30,79,216,0.12)")}
                          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                        >
                          <LayoutDashboard className="w-4 h-4" /> {t("nav.dashboard", lang)}
                        </button>
                      )}
                      {user.role === "admin" && (
                        <button
                          onClick={() => { setView("admin"); setUserMenuOpen(false); }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-amber-500/10 hover:text-amber-300 transition-colors"
                        >
                          <Shield className="w-4 h-4" /> Admin Panel
                        </button>
                      )}
                      <button
                        onClick={() => { setView("profile"); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-blue-300 transition-colors"
                        style={{ background: "transparent" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "rgba(30,79,216,0.12)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                      >
                        <User className="w-4 h-4" /> My Profile
                      </button>
                      <button
                        onClick={() => { setView("bookings"); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-blue-300 transition-colors"
                        style={{ background: "transparent" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "rgba(30,79,216,0.12)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                      >
                        <CalendarDays className="w-4 h-4" /> My Bookings
                      </button>
                      <button
                        onClick={() => { setView("directory"); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 transition-colors"
                        style={{ background: "transparent" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                      >
                        <Users className="w-4 h-4" /> {t("nav.directory", lang)}
                      </button>
                      <div style={{ borderTop: "1px solid rgba(43,92,255,0.15)" }}>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> {t("nav.logout", lang)}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={openLogin}
                    className="gap-1.5 text-gray-400 hover:text-white"
                  >
                    <LogIn className="w-4 h-4" />
                    <span className="hidden sm:inline">{t("nav.login", lang)}</span>
                  </Button>
                  <Button
                    size="sm"
                    onClick={openRegister}
                    className="gap-1.5 text-white"
                    style={{ background: "linear-gradient(135deg, #1e4fd8, #2b5cff)" }}
                  >
                    <UserCircle2 className="w-4 h-4" />
                    <span className="hidden sm:inline">{t("nav.register", lang)}</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main>
        {view === "directory" && (
          <>
            <HeroSection
              onSearch={handleHeroSearch}
              onSpecialtySelect={handleSpecialtySelect}
              lang={lang}
            />
            <SpecialtiesSection onSelect={handleSpecialtySelect} />
            <div style={{ borderTop: "1px solid rgba(43,92,255,0.15)", background: "rgba(10,26,74,0.3)" }}>
              <StatsBar />
            </div>
            <div ref={directoryRef}>
              <ProfessionalsDirectory
                key={refreshKey}
                externalSearch={heroSearch}
                externalSpecialty={heroSpecialty}
                onSearchConsumed={() => setHeroSearch(undefined)}
                lang={lang}
              />
            </div>
            <Footer lang={lang} />
          </>
        )}

        {view === "add" && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <AddProfessionalForm onAdded={handleAdded} onCancel={() => setView("directory")} />
          </div>
        )}

        {view === "dashboard" && user && (
          <>
            <DoctorDashboard user={user} lang={lang} />
            <Footer lang={lang} />
          </>
        )}

        {view === "bookings" && (
          <BookingLookup onBack={() => setView("directory")} />
        )}

        {view === "admin" && user?.role === "admin" && (
          <>
            <AdminDashboard />
            <Footer lang={lang} />
          </>
        )}

        {view === "profile" && user && (
          <>
            <PatientProfile user={user} onBack={() => setView("directory")} lang={lang} />
            <Footer lang={lang} />
          </>
        )}
      </main>

      {showAuth && (
        <AuthModal
          lang={lang}
          onClose={() => setShowAuth(false)}
          onAuth={handleAuth}
          defaultMode={authMode}
        />
      )}

      <Toaster />
    </div>
  );
}

const LANGUAGES_META = [
  { code: "ur", dir: "rtl" },
];
