import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Stethoscope, User, Loader2, Eye, EyeOff } from "lucide-react";
import backend from "~backend/client";
import { useToast } from "@/components/ui/use-toast";
import { saveSession, AuthUser } from "@/lib/auth";
import { t, LangCode } from "@/lib/i18n";

interface Props {
  lang: LangCode;
  onClose: () => void;
  onAuth: (user: AuthUser, token: string) => void;
  defaultMode?: "login" | "register";
}

export default function AuthModal({ lang, onClose, onAuth, defaultMode = "login" }: Props) {
  const [mode, setMode] = useState<"login" | "register">(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [professionalId, setProfessionalId] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === "login") {
        const resp = await backend.auth.login({ email, password });
        saveSession(resp.user as AuthUser, resp.token);
        onAuth(resp.user as AuthUser, resp.token);
        toast({ title: "Welcome back!", description: resp.user.name });
      } else {
        const resp = await backend.auth.register({ email, name, password, role, professionalId: role === "doctor" && professionalId.trim() ? professionalId.trim() : undefined });
        saveSession(resp.user as AuthUser, resp.token);
        onAuth(resp.user as AuthUser, resp.token);
        toast({ title: "Account created!", description: `Welcome, ${resp.user.name}` });
      }
      onClose();
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Authentication failed";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border border-gray-700 text-white max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-teal-500/10 rounded-xl">
              <Stethoscope className="w-5 h-5 text-teal-400" />
            </div>
            <DialogTitle className="text-xl font-bold">
              {mode === "login" ? t("auth.login", lang) : t("auth.register", lang)}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">{t("auth.name", lang)}</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Dr. / Patient full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-9 bg-gray-800 border-gray-700 text-white placeholder:text-gray-600"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">{t("auth.email", lang)}</label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-600"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">{t("auth.password", lang)}</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10 bg-gray-800 border-gray-700 text-white placeholder:text-gray-600"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === "register" && role === "doctor" && (
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Link to existing profile (optional)</label>
              <Input
                placeholder="Professional profile ID (e.g. dr-arjun-mehta-002)"
                value={professionalId}
                onChange={(e) => setProfessionalId(e.target.value)}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-600 text-sm"
              />
              <p className="text-xs text-gray-600 mt-1">If you're already in the directory, enter your profile ID to link accounts.</p>
            </div>
          )}

          {mode === "register" && (
            <div>
              <label className="text-xs text-gray-400 mb-2 block">{t("auth.role", lang)}</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRole("patient")}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                    role === "patient"
                      ? "bg-teal-500/20 border-teal-500/50 text-teal-300"
                      : "border-gray-700 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  <User className="w-5 h-5" />
                  <span className="text-sm font-medium">{t("auth.patient", lang)}</span>
                </button>
                <button
                  onClick={() => setRole("doctor")}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                    role === "doctor"
                      ? "bg-purple-500/20 border-purple-500/50 text-purple-300"
                      : "border-gray-700 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  <Stethoscope className="w-5 h-5" />
                  <span className="text-sm font-medium">{t("auth.doctor", lang)}</span>
                </button>
              </div>
            </div>
          )}

          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold flex items-center justify-center gap-2 h-11"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading
              ? (mode === "login" ? t("auth.loggingIn", lang) : t("auth.registering", lang))
              : (mode === "login" ? t("auth.loginBtn", lang) : t("auth.registerBtn", lang))
            }
          </Button>

          <button
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="w-full text-center text-sm text-gray-400 hover:text-teal-400 transition-colors"
          >
            {mode === "login" ? t("auth.switchToRegister", lang) : t("auth.switchToLogin", lang)}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
