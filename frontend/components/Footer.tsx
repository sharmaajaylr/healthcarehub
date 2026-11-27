import { Stethoscope, Heart, Twitter, Youtube, Instagram, Linkedin, Shield, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { t, LangCode } from "@/lib/i18n";

const LINKS = {
  "For Patients": ["Find a Doctor", "Book Appointment", "Health Articles", "Ask a Doctor", "Medicine Info"],
  "For Doctors": ["Join Network", "Manage Profile", "Patient Reviews", "Teleconsult Setup", "Earnings Portal"],
  "Company": ["About Us", "Careers", "Press", "Blog", "Contact"],
  "Legal": ["Privacy Policy", "Terms of Use", "Cookie Policy", "Disclaimer"],
};

const SOCIAL = [
  { icon: Twitter, label: "Twitter", hoverColor: "#38bdf8" },
  { icon: Youtube, label: "YouTube", hoverColor: "#f87171" },
  { icon: Instagram, label: "Instagram", hoverColor: "#f472b6" },
  { icon: Linkedin, label: "LinkedIn", hoverColor: "#7ea8ff" },
];

interface Props {
  lang: LangCode;
}

export default function Footer({ lang }: Props) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer style={{ borderTop: "1px solid rgba(43,92,255,0.15)", background: "rgba(5,8,20,0.8)", backdropFilter: "blur(16px)" }} className="mt-16">
      <div style={{ borderBottom: "1px solid rgba(43,92,255,0.12)", background: "rgba(10,26,74,0.3)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="text-center mb-8">
            <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-center gap-2">
              <Shield className="w-5 h-5" style={{ color: "#7ea8ff" }} /> Transparent Fee Structure
            </h3>
            <p className="text-blue-200/60 text-sm max-w-2xl mx-auto">
              We believe in complete transparency. Here's exactly how every consultation fee is split between the doctor and our platform.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="rounded-2xl p-6 text-center frosted-card-dark" style={{ borderColor: "rgba(43,92,255,0.3)" }}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(43,92,255,0.15)" }}>
                <Percent className="w-6 h-6" style={{ color: "#7ea8ff" }} />
              </div>
              <p className="text-4xl font-bold mb-2" style={{ color: "#7ea8ff" }}>70%</p>
              <p className="text-white font-semibold mb-1">Doctor Earnings</p>
              <p className="text-blue-200/60 text-xs">Goes directly to the healthcare professional for their expertise and time</p>
            </div>
            <div className="rounded-2xl p-6 text-center frosted-card" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(255,255,255,0.08)" }}>
                <Percent className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-4xl font-bold text-gray-300 mb-2">30%</p>
              <p className="text-white font-semibold mb-1">Platform Fee</p>
              <p className="text-blue-200/60 text-xs">Covers operations, patient-doctor matching, support, and infrastructure</p>
            </div>
            <div className="rounded-2xl p-6 text-center frosted-card-dark" style={{ borderColor: "rgba(99,102,241,0.3)" }}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(99,102,241,0.15)" }}>
                <Heart className="w-6 h-6 text-purple-400" />
              </div>
              <p className="text-4xl font-bold text-purple-400 mb-2">0%</p>
              <p className="text-white font-semibold mb-1">Hidden Charges</p>
              <p className="text-blue-200/60 text-xs">No surprise fees, no hidden charges — what you see is what you pay</p>
            </div>
          </div>
          <div className="mt-8 rounded-2xl p-5 max-w-2xl mx-auto frosted-card">
            <p className="text-sm text-gray-200 text-center font-medium mb-3">Example: ₹1,000 consultation fee</p>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 rounded-full h-5 overflow-hidden flex"
                style={{ background: "rgba(255,255,255,0.08)" }}>
                <div className="h-full w-[70%] flex items-center justify-center"
                  style={{ background: "linear-gradient(90deg, #1e4fd8, #2b5cff)" }}>
                  <span className="text-xs font-bold text-white">₹700</span>
                </div>
                <div className="h-full w-[30%] flex items-center justify-center"
                  style={{ background: "rgba(255,255,255,0.15)" }}>
                  <span className="text-xs font-bold text-white">₹300</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center text-xs">
              <div style={{ color: "#7ea8ff" }}>Doctor receives <strong>₹700</strong></div>
              <div className="text-gray-400">Platform retains <strong>₹300</strong></div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ borderBottom: "1px solid rgba(43,92,255,0.12)", background: "rgba(10,26,74,0.2)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-white font-bold text-lg">{t("footer.newsletter", lang)}</h3>
            <p className="text-blue-200/60 text-sm mt-1">{t("footer.newsletterSub", lang)}</p>
          </div>
          {subscribed ? (
            <div className="flex items-center gap-2 text-green-400 font-semibold">
              <Heart className="w-5 h-5 fill-green-400" /> {t("footer.subscribed", lang)}
            </div>
          ) : (
            <div className="flex gap-2 w-full sm:w-auto">
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-white placeholder:text-blue-200/40 w-64"
                style={{ background: "rgba(5,8,20,0.5)", border: "1px solid rgba(43,92,255,0.25)" }}
              />
              <Button
                onClick={() => { if (email) setSubscribed(true); }}
                className="text-white whitespace-nowrap"
                style={{ background: "linear-gradient(135deg, #1e4fd8, #2b5cff)" }}
              >
                {t("footer.subscribe", lang)}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 rounded-lg" style={{ background: "rgba(43,92,255,0.15)" }}>
                <Stethoscope className="w-5 h-5" style={{ color: "#7ea8ff" }} />
              </div>
              <span className="font-bold text-white">Health Care <span style={{ color: "#7ea8ff" }}>Hub</span></span>
            </div>
            <p className="text-blue-200/50 text-xs leading-relaxed mb-4">
              India's trusted platform for connecting patients with verified healthcare professionals. Transparent fees, multilingual support, instant booking.
            </p>
            <div className="flex gap-3">
              {SOCIAL.map(({ icon: Icon, label, hoverColor }) => (
                <button
                  key={label}
                  title={label}
                  className="text-gray-500 transition-colors"
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = hoverColor)}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "#6b7280")}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {Object.entries(LINKS).map(([section, links]) => (
            <div key={section}>
              <h4 className="text-white font-semibold text-sm mb-3">{section}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <span
                      className="text-blue-200/50 text-xs cursor-pointer transition-colors"
                      onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "#7ea8ff")}
                      onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "")}
                    >{link}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-200/40"
          style={{ borderTop: "1px solid rgba(43,92,255,0.12)" }}>
          <p>© 2026 Health Care Hub. {t("footer.rights", lang)} Built with <Heart className="w-3 h-3 inline text-rose-400 fill-rose-400" /> for better health.</p>
          <p>{t("footer.disclaimer", lang)}</p>
        </div>
      </div>
    </footer>
  );
}
