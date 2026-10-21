import { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { LANGUAGES, LangCode, saveLanguage } from "@/lib/i18n";

interface Props {
  current: LangCode;
  onChange: (lang: LangCode) => void;
}

const GROUPS = [
  { label: "Indian Languages", codes: ["en","hi","bn","te","mr","ta","ur","gu","kn","ml","pa","or"] },
  { label: "Asian Languages", codes: ["zh","ja","ko","vi","th","id"] },
  { label: "European Languages", codes: ["es","fr","de","it","pt","ru","pl","nl"] },
];

export default function LanguageSwitcher({ current, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const currentLang = LANGUAGES.find((l) => l.code === current)!;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (code: LangCode) => {
    saveLanguage(code);
    onChange(code);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm px-2.5 py-1.5 rounded-lg hover:bg-gray-800 border border-transparent hover:border-gray-700"
        aria-label="Change language"
      >
        <Globe className="w-4 h-4 text-teal-400" />
        <span className="hidden sm:inline">{currentLang.flag} {currentLang.nativeName}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-800">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Select Language</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {GROUPS.map((group) => {
              const langs = LANGUAGES.filter((l) => group.codes.includes(l.code));
              return (
                <div key={group.label}>
                  <div className="px-3 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wider bg-gray-950/50 sticky top-0">
                    {group.label}
                  </div>
                  {langs.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleSelect(lang.code)}
                      className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-teal-500/10 transition-colors text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="text-base">{lang.flag}</span>
                        <span className="text-sm text-gray-200">{lang.nativeName}</span>
                        <span className="text-xs text-gray-500">({lang.name})</span>
                      </span>
                      {lang.code === current && <Check className="w-3.5 h-3.5 text-teal-400" />}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
