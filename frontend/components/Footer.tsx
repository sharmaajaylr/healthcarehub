import { Stethoscope, Heart, Twitter, Youtube, Instagram, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

const LINKS = {
  "For Patients": ["Find a Doctor", "Book Appointment", "Health Articles", "Ask a Doctor", "Medicine Info"],
  "For Doctors": ["Join Network", "Manage Profile", "Patient Reviews", "Teleconsult Setup", "Resources"],
  "Company": ["About Us", "Careers", "Press", "Blog", "Contact"],
  "Legal": ["Privacy Policy", "Terms of Use", "Cookie Policy", "Disclaimer"],
};

const SOCIAL = [
  { icon: Twitter, label: "Twitter", color: "hover:text-sky-400" },
  { icon: Youtube, label: "YouTube", color: "hover:text-red-400" },
  { icon: Instagram, label: "Instagram", color: "hover:text-pink-400" },
  { icon: Linkedin, label: "LinkedIn", color: "hover:text-blue-400" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="border-t border-gray-800 bg-gray-950 mt-16">
      {/* Newsletter strip */}
      <div className="border-b border-gray-800 bg-gradient-to-r from-teal-950/40 to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-white font-bold text-lg">Stay updated with Dr. Sonu Raina</h3>
            <p className="text-gray-400 text-sm mt-1">Get weekly health tips, expert advice, and wellness guides.</p>
          </div>
          {subscribed ? (
            <div className="flex items-center gap-2 text-green-400 font-semibold">
              <Heart className="w-5 h-5 fill-green-400" /> You're subscribed!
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
                Subscribe
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-teal-500/10 rounded-lg">
                <Stethoscope className="w-5 h-5 text-teal-400" />
              </div>
              <span className="font-bold text-white">Health Care <span className="text-teal-400">Hub</span></span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed mb-4">
              India's trusted platform for connecting patients with verified healthcare professionals. Powered by Dr. Sonu Raina's vision of accessible healthcare.
            </p>
            <div className="flex gap-3">
              {SOCIAL.map(({ icon: Icon, label, color }) => (
                <button key={label} title={label} className={`text-gray-500 ${color} transition-colors`}>
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([section, links]) => (
            <div key={section}>
              <h4 className="text-white font-semibold text-sm mb-3">{section}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <span className="text-gray-400 text-xs hover:text-teal-400 transition-colors cursor-pointer">
                      {link}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© 2026 Health Care Hub. All rights reserved. Built with <Heart className="w-3 h-3 inline text-rose-400 fill-rose-400" /> for better health.</p>
          <p>Consult a qualified doctor before making medical decisions.</p>
        </div>
      </div>
    </footer>
  );
}
