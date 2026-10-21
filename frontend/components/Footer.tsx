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
  { icon: Twitter, label: "Twitter", color: "hover:text-sky-400" },
  { icon: Youtube, label: "YouTube", color: "hover:text-red-400" },
  { icon: Instagram, label: "Instagram", color: "hover:text-pink-400" },
  { icon: Linkedin, label: "LinkedIn", color: "hover:text-blue-400" },
];

interface Props {
  lang: LangCode;
}

export default function Footer({ lang }: Props) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="border-t border-gray-800 bg-gray-950 mt-16">
      {/* Fee transparency section */}
      <div className="border-b border-gray-800 bg-gradient-to-r from-teal-950/30 to-purple-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="text-center mb-8">
            <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-center gap-2">
              <Shield className="w-5 h-5 text-teal-400" /> Transparent Fee Structure
            </h3>
            <p className="text-gray-400 text-sm max-w-2xl mx-auto">
              We believe in complete transparency. Here's exactly how every consultation fee is split between the doctor and our platform.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-gray-900 border border-teal-500/20 rounded-2xl p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-teal-500/15 flex items-center justify-center mx-auto mb-4">
                <Percent className="w-6 h-6 text-teal-400" />
              </div>
              <p className="text-4xl font-bold text-teal-400 mb-2">70%</p>
              <p className="text-white font-semibold mb-1">Doctor Earnings</p>
              <p className="text-gray-400 text-xs">Goes directly to the healthcare professional for their expertise and time</p>
            </div>
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-4">
                <Percent className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-4xl font-bold text-gray-300 mb-2">30%</p>
              <p className="text-white font-semibold mb-1">Platform Fee</p>
              <p className="text-gray-400 text-xs">Covers operations, patient-doctor matching, support, and infrastructure</p>
            </div>
            <div className="bg-gray-900 border border-purple-500/20 rounded-2xl p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
                <Heart className="w-6 h-6 text-purple-400" />
              </div>
              <p className="text-4xl font-bold text-purple-400 mb-2">0%</p>
              <p className="text-white font-semibold mb-1">Hidden Charges</p>
              <p className="text-gray-400 text-xs">No surprise fees, no hidden charges — what you see is what you pay</p>
            </div>
          </div>
          <div className="mt-8 bg-gray-900/60 border border-gray-800 rounded-2xl p-5 max-w-2xl mx-auto">
            <p className="text-sm text-gray-300 text-center font-medium mb-3">Example: ₹1,000 consultation fee</p>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 bg-gray-800 rounded-full h-5 overflow-hidden flex">
                <div className="h-full w-[70%] bg-gradient-to-r from-teal-500 to-teal-600 flex items-center justify-center">
                  <span className="text-xs font-bold text-white">₹700</span>
                </div>
                <div className="h-full w-[30%] bg-gray-600 flex items-center justify-center">
                  <span className="text-xs font-bold text-white">₹300</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center text-xs">
              <div className="text-teal-400">Doctor receives <strong>₹700</strong></div>
              <div className="text-gray-400">Platform retains <strong>₹300</strong></div>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter */}
      <div className="border-b border-gray-800 bg-gradient-to-r from-teal-950/40 to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-white font-bold text-lg">{t("footer.newsletter", lang)}</h3>
            <p className="text-gray-400 text-sm mt-1">{t("footer.newsletterSub", lang)}</p>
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
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 focus:border-teal-500 w-64"
              />
              <Button
                onClick={() => { if (email) setSubscribed(true); }}
                className="bg-teal-500 hover:bg-teal-600 text-white whitespace-nowrap"
              >
                {t("footer.subscribe", lang)}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-teal-500/10 rounded-lg">
                <Stethoscope className="w-5 h-5 text-teal-400" />
              </div>
              <span className="font-bold text-white">Health Care <span className="text-teal-400">Hub</span></span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed mb-4">
              India's trusted platform for connecting patients with verified healthcare professionals. Transparent fees, multilingual support, instant booking.
            </p>
            <div className="flex gap-3">
              {SOCIAL.map(({ icon: Icon, label, color }) => (
                <button key={label} title={label} className={`text-gray-500 ${color} transition-colors`}>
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
                    <span className="text-gray-400 text-xs hover:text-teal-400 transition-colors cursor-pointer">{link}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© 2026 Health Care Hub. {t("footer.rights", lang)} Built with <Heart className="w-3 h-3 inline text-rose-400 fill-rose-400" /> for better health.</p>
          <p>{t("footer.disclaimer", lang)}</p>
        </div>
      </div>
    </footer>
  );
}
