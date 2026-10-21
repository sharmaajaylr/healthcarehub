export type LangCode =
  | "en" | "hi" | "bn" | "te" | "mr" | "ta" | "ur" | "gu" | "kn" | "ml"
  | "pa" | "or" | "zh" | "ja" | "ko" | "vi" | "th" | "id" | "es" | "fr"
  | "de" | "it" | "pt" | "ru" | "pl" | "nl";

export interface LangMeta {
  code: LangCode;
  name: string;
  nativeName: string;
  flag: string;
  dir: "ltr" | "rtl";
}

export const LANGUAGES: LangMeta[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧", dir: "ltr" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳", dir: "ltr" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", flag: "🇧🇩", dir: "ltr" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳", dir: "ltr" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", flag: "🇮🇳", dir: "ltr" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", flag: "🇮🇳", dir: "ltr" },
  { code: "ur", name: "Urdu", nativeName: "اردو", flag: "🇵🇰", dir: "rtl" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", flag: "🇮🇳", dir: "ltr" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳", dir: "ltr" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", flag: "🇮🇳", dir: "ltr" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", flag: "🇮🇳", dir: "ltr" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", flag: "🇮🇳", dir: "ltr" },
  { code: "zh", name: "Chinese", nativeName: "中文", flag: "🇨🇳", dir: "ltr" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵", dir: "ltr" },
  { code: "ko", name: "Korean", nativeName: "한국어", flag: "🇰🇷", dir: "ltr" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", flag: "🇻🇳", dir: "ltr" },
  { code: "th", name: "Thai", nativeName: "ภาษาไทย", flag: "🇹🇭", dir: "ltr" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", flag: "🇮🇩", dir: "ltr" },
  { code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸", dir: "ltr" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷", dir: "ltr" },
  { code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪", dir: "ltr" },
  { code: "it", name: "Italian", nativeName: "Italiano", flag: "🇮🇹", dir: "ltr" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇧🇷", dir: "ltr" },
  { code: "ru", name: "Russian", nativeName: "Русский", flag: "🇷🇺", dir: "ltr" },
  { code: "pl", name: "Polish", nativeName: "Polski", flag: "🇵🇱", dir: "ltr" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", flag: "🇳🇱", dir: "ltr" },
];

export type TranslationKey =
  | "nav.directory" | "nav.addDoctor" | "nav.login" | "nav.register"
  | "nav.dashboard" | "nav.logout"
  | "hero.tagline" | "hero.subtitle" | "hero.searchPlaceholder" | "hero.searchBtn"
  | "hero.allCities" | "hero.trustDoctors" | "hero.trustSpecialties"
  | "hero.trustCities" | "hero.trustPatients"
  | "directory.title" | "directory.subtitle" | "directory.noResults"
  | "directory.sortDefault" | "directory.sortRating" | "directory.sortExp"
  | "directory.sortFeeAsc" | "directory.sortFeeDesc" | "directory.allCities"
  | "directory.allAvailability" | "directory.allSpecialties" | "directory.clear"
  | "directory.filterByTag" | "directory.loading"
  | "booking.title" | "booking.yourName" | "booking.yourEmail"
  | "booking.datetime" | "booking.fee" | "booking.free" | "booking.book"
  | "booking.booked" | "booking.bookedMsg" | "booking.online" | "booking.inClinic"
  | "booking.platformFee" | "booking.doctorEarns"
  | "review.title" | "review.yourName" | "review.rating" | "review.comment"
  | "review.submit" | "review.noReviews" | "review.placeholder"
  | "auth.login" | "auth.register" | "auth.email" | "auth.password"
  | "auth.name" | "auth.role" | "auth.patient" | "auth.doctor"
  | "auth.loginBtn" | "auth.registerBtn" | "auth.switchToRegister"
  | "auth.switchToLogin" | "auth.loggingIn" | "auth.registering"
  | "dashboard.title" | "dashboard.welcome" | "dashboard.earnings"
  | "dashboard.totalEarned" | "dashboard.pendingPayout" | "dashboard.settled"
  | "dashboard.bookings" | "dashboard.availability" | "dashboard.editProfile"
  | "dashboard.platformCut" | "dashboard.yourCut"
  | "footer.newsletter" | "footer.newsletterSub" | "footer.subscribe"
  | "footer.subscribed" | "footer.rights" | "footer.disclaimer"
  | "common.close" | "common.cancel" | "common.save" | "common.edit"
  | "common.delete" | "common.remove" | "common.loading";

type Translations = Record<TranslationKey, string>;

const en: Translations = {
  "nav.directory": "Directory",
  "nav.addDoctor": "Add Doctor",
  "nav.login": "Sign In",
  "nav.register": "Register",
  "nav.dashboard": "My Dashboard",
  "nav.logout": "Sign Out",
  "hero.tagline": "Find the Right Doctor, Anytime, Anywhere",
  "hero.subtitle": "Connect with verified healthcare professionals for virtual and in-person consultations. Transparent pricing, multilingual support.",
  "hero.searchPlaceholder": "Search doctors, specialties, conditions...",
  "hero.searchBtn": "Search",
  "hero.allCities": "All Cities",
  "hero.trustDoctors": "Verified Doctors",
  "hero.trustSpecialties": "Specialties",
  "hero.trustCities": "Cities",
  "hero.trustPatients": "Patients Helped",
  "directory.title": "Healthcare Professionals",
  "directory.subtitle": "verified experts in our network",
  "directory.noResults": "No professionals found",
  "directory.sortDefault": "Default",
  "directory.sortRating": "Highest Rated",
  "directory.sortExp": "Most Experienced",
  "directory.sortFeeAsc": "Fee: Low to High",
  "directory.sortFeeDesc": "Fee: High to Low",
  "directory.allCities": "All Cities",
  "directory.allAvailability": "All Availability",
  "directory.allSpecialties": "All Specialties",
  "directory.clear": "Clear",
  "directory.filterByTag": "Filter by tag",
  "directory.loading": "Loading...",
  "booking.title": "Book a Consultation",
  "booking.yourName": "Your Name",
  "booking.yourEmail": "Contact Email",
  "booking.datetime": "Preferred Date & Time",
  "booking.fee": "Consultation Fee",
  "booking.free": "Free",
  "booking.book": "Book Appointment",
  "booking.booked": "Appointment Requested!",
  "booking.bookedMsg": "We'll confirm your booking at",
  "booking.online": "Online Video",
  "booking.inClinic": "In-Clinic",
  "booking.platformFee": "Platform fee (30%)",
  "booking.doctorEarns": "Doctor earns (70%)",
  "review.title": "Reviews",
  "review.yourName": "Your Name",
  "review.rating": "Rating",
  "review.comment": "Comment",
  "review.submit": "Submit Review",
  "review.noReviews": "No reviews yet. Be the first to review!",
  "review.placeholder": "Share your experience...",
  "auth.login": "Sign In",
  "auth.register": "Create Account",
  "auth.email": "Email address",
  "auth.password": "Password",
  "auth.name": "Full name",
  "auth.role": "I am a",
  "auth.patient": "Patient",
  "auth.doctor": "Doctor",
  "auth.loginBtn": "Sign In",
  "auth.registerBtn": "Create Account",
  "auth.switchToRegister": "Don't have an account? Register",
  "auth.switchToLogin": "Already have an account? Sign In",
  "auth.loggingIn": "Signing in...",
  "auth.registering": "Creating account...",
  "dashboard.title": "Doctor Dashboard",
  "dashboard.welcome": "Welcome back",
  "dashboard.earnings": "Earnings",
  "dashboard.totalEarned": "Total Earned",
  "dashboard.pendingPayout": "Pending Payout",
  "dashboard.settled": "Settled",
  "dashboard.bookings": "My Bookings",
  "dashboard.availability": "Availability",
  "dashboard.editProfile": "Edit Profile",
  "dashboard.platformCut": "Platform Cut (30%)",
  "dashboard.yourCut": "Your Earnings (70%)",
  "footer.newsletter": "Stay updated with Health Care Hub",
  "footer.newsletterSub": "Get weekly health tips, expert advice, and wellness guides.",
  "footer.subscribe": "Subscribe",
  "footer.subscribed": "You're subscribed!",
  "footer.rights": "All rights reserved.",
  "footer.disclaimer": "Consult a qualified doctor before making medical decisions.",
  "common.close": "Close",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.edit": "Edit",
  "common.delete": "Delete",
  "common.remove": "Remove",
  "common.loading": "Loading...",
};

const hi: Translations = {
  "nav.directory": "निर्देशिका",
  "nav.addDoctor": "डॉक्टर जोड़ें",
  "nav.login": "साइन इन",
  "nav.register": "पंजीकरण",
  "nav.dashboard": "मेरा डैशबोर्ड",
  "nav.logout": "साइन आउट",
  "hero.tagline": "सही डॉक्टर खोजें, कभी भी, कहीं भी",
  "hero.subtitle": "वर्चुअल और व्यक्तिगत परामर्श के लिए सत्यापित स्वास्थ्य पेशेवरों से जुड़ें।",
  "hero.searchPlaceholder": "डॉक्टर, विशेषता, बीमारी खोजें...",
  "hero.searchBtn": "खोजें",
  "hero.allCities": "सभी शहर",
  "hero.trustDoctors": "सत्यापित डॉक्टर",
  "hero.trustSpecialties": "विशेषताएँ",
  "hero.trustCities": "शहर",
  "hero.trustPatients": "मरीज़ों की मदद",
  "directory.title": "स्वास्थ्य पेशेवर",
  "directory.subtitle": "हमारे नेटवर्क में सत्यापित विशेषज्ञ",
  "directory.noResults": "कोई पेशेवर नहीं मिला",
  "directory.sortDefault": "डिफ़ॉल्ट",
  "directory.sortRating": "सर्वोच्च रेटेड",
  "directory.sortExp": "सबसे अनुभवी",
  "directory.sortFeeAsc": "शुल्क: कम से अधिक",
  "directory.sortFeeDesc": "शुल्क: अधिक से कम",
  "directory.allCities": "सभी शहर",
  "directory.allAvailability": "सभी उपलब्धता",
  "directory.allSpecialties": "सभी विशेषताएँ",
  "directory.clear": "साफ़ करें",
  "directory.filterByTag": "टैग से फ़िल्टर करें",
  "directory.loading": "लोड हो रहा है...",
  "booking.title": "परामर्श बुक करें",
  "booking.yourName": "आपका नाम",
  "booking.yourEmail": "ईमेल",
  "booking.datetime": "पसंदीदा तारीख और समय",
  "booking.fee": "परामर्श शुल्क",
  "booking.free": "मुफ़्त",
  "booking.book": "अपॉइंटमेंट बुक करें",
  "booking.booked": "अपॉइंटमेंट अनुरोधित!",
  "booking.bookedMsg": "हम आपकी बुकिंग की पुष्टि करेंगे",
  "booking.online": "ऑनलाइन वीडियो",
  "booking.inClinic": "क्लिनिक में",
  "booking.platformFee": "प्लेटफ़ॉर्म शुल्क (30%)",
  "booking.doctorEarns": "डॉक्टर की कमाई (70%)",
  "review.title": "समीक्षाएँ",
  "review.yourName": "आपका नाम",
  "review.rating": "रेटिंग",
  "review.comment": "टिप्पणी",
  "review.submit": "समीक्षा सबमिट करें",
  "review.noReviews": "अभी तक कोई समीक्षा नहीं।",
  "review.placeholder": "अपना अनुभव साझा करें...",
  "auth.login": "साइन इन",
  "auth.register": "खाता बनाएँ",
  "auth.email": "ईमेल पता",
  "auth.password": "पासवर्ड",
  "auth.name": "पूरा नाम",
  "auth.role": "मैं हूँ",
  "auth.patient": "मरीज़",
  "auth.doctor": "डॉक्टर",
  "auth.loginBtn": "साइन इन",
  "auth.registerBtn": "खाता बनाएँ",
  "auth.switchToRegister": "खाता नहीं है? पंजीकरण करें",
  "auth.switchToLogin": "पहले से खाता है? साइन इन करें",
  "auth.loggingIn": "साइन इन हो रहा है...",
  "auth.registering": "खाता बनाया जा रहा है...",
  "dashboard.title": "डॉक्टर डैशबोर्ड",
  "dashboard.welcome": "स्वागत है",
  "dashboard.earnings": "आय",
  "dashboard.totalEarned": "कुल कमाई",
  "dashboard.pendingPayout": "लंबित भुगतान",
  "dashboard.settled": "निपटान",
  "dashboard.bookings": "मेरी बुकिंग",
  "dashboard.availability": "उपलब्धता",
  "dashboard.editProfile": "प्रोफाइल संपादित करें",
  "dashboard.platformCut": "प्लेटफ़ॉर्म हिस्सा (30%)",
  "dashboard.yourCut": "आपकी कमाई (70%)",
  "footer.newsletter": "हेल्थ केयर हब के साथ अपडेट रहें",
  "footer.newsletterSub": "साप्ताहिक स्वास्थ्य सुझाव, विशेषज्ञ सलाह पाएं।",
  "footer.subscribe": "सदस्यता लें",
  "footer.subscribed": "आप सदस्य हैं!",
  "footer.rights": "सर्वाधिकार सुरक्षित।",
  "footer.disclaimer": "चिकित्सा निर्णय लेने से पहले योग्य डॉक्टर से परामर्श करें।",
  "common.close": "बंद करें",
  "common.cancel": "रद्द करें",
  "common.save": "सहेजें",
  "common.edit": "संपादित करें",
  "common.delete": "हटाएँ",
  "common.remove": "हटाएँ",
  "common.loading": "लोड हो रहा है...",
};

const es: Partial<Translations> = {
  "nav.directory": "Directorio",
  "nav.addDoctor": "Agregar Doctor",
  "nav.login": "Iniciar Sesión",
  "nav.register": "Registrarse",
  "nav.dashboard": "Mi Panel",
  "nav.logout": "Cerrar Sesión",
  "hero.tagline": "Encuentra al Médico Correcto, Cuando y Donde Quieras",
  "hero.subtitle": "Conéctate con profesionales de salud verificados para consultas virtuales y presenciales.",
  "hero.searchPlaceholder": "Buscar médicos, especialidades...",
  "hero.searchBtn": "Buscar",
  "booking.title": "Reservar Consulta",
  "booking.book": "Reservar Cita",
  "booking.free": "Gratis",
  "auth.login": "Iniciar Sesión",
  "auth.register": "Crear Cuenta",
  "dashboard.title": "Panel del Médico",
};

const fr: Partial<Translations> = {
  "nav.directory": "Annuaire",
  "nav.addDoctor": "Ajouter Médecin",
  "nav.login": "Se Connecter",
  "nav.register": "S'inscrire",
  "nav.dashboard": "Mon Tableau de Bord",
  "nav.logout": "Se Déconnecter",
  "hero.tagline": "Trouvez le Bon Médecin, à Tout Moment, Partout",
  "hero.subtitle": "Connectez-vous avec des professionnels de santé vérifiés pour des consultations virtuelles et en personne.",
  "hero.searchPlaceholder": "Rechercher médecins, spécialités...",
  "hero.searchBtn": "Rechercher",
  "booking.title": "Réserver une Consultation",
  "booking.book": "Prendre Rendez-vous",
  "booking.free": "Gratuit",
  "auth.login": "Se Connecter",
  "auth.register": "Créer un Compte",
  "dashboard.title": "Tableau de Bord Médecin",
};

const de: Partial<Translations> = {
  "nav.directory": "Verzeichnis",
  "nav.addDoctor": "Arzt Hinzufügen",
  "nav.login": "Anmelden",
  "nav.register": "Registrieren",
  "nav.dashboard": "Mein Dashboard",
  "nav.logout": "Abmelden",
  "hero.tagline": "Finden Sie den richtigen Arzt, jederzeit, überall",
  "hero.subtitle": "Verbinden Sie sich mit verifizierten Ärzten für virtuelle und persönliche Beratungen.",
  "hero.searchPlaceholder": "Ärzte, Fachgebiete suchen...",
  "hero.searchBtn": "Suchen",
  "booking.title": "Beratung Buchen",
  "booking.book": "Termin Buchen",
  "booking.free": "Kostenlos",
  "auth.login": "Anmelden",
  "auth.register": "Konto Erstellen",
  "dashboard.title": "Arzt-Dashboard",
};

const LOCALE_MAP: Partial<Record<string, LangCode>> = {
  "en": "en", "en-US": "en", "en-GB": "en", "en-IN": "en",
  "hi": "hi", "hi-IN": "hi",
  "bn": "bn", "bn-IN": "bn", "bn-BD": "bn",
  "te": "te", "te-IN": "te",
  "mr": "mr", "mr-IN": "mr",
  "ta": "ta", "ta-IN": "ta",
  "ur": "ur", "ur-PK": "ur",
  "gu": "gu", "gu-IN": "gu",
  "kn": "kn", "kn-IN": "kn",
  "ml": "ml", "ml-IN": "ml",
  "pa": "pa", "pa-IN": "pa",
  "or": "or",
  "zh": "zh", "zh-CN": "zh", "zh-TW": "zh",
  "ja": "ja", "ja-JP": "ja",
  "ko": "ko", "ko-KR": "ko",
  "vi": "vi", "vi-VN": "vi",
  "th": "th", "th-TH": "th",
  "id": "id", "id-ID": "id",
  "es": "es", "es-ES": "es", "es-MX": "es", "es-AR": "es",
  "fr": "fr", "fr-FR": "fr", "fr-CA": "fr",
  "de": "de", "de-DE": "de",
  "it": "it", "it-IT": "it",
  "pt": "pt", "pt-BR": "pt", "pt-PT": "pt",
  "ru": "ru", "ru-RU": "ru",
  "pl": "pl", "pl-PL": "pl",
  "nl": "nl", "nl-NL": "nl",
};

const TRANSLATIONS: Partial<Record<LangCode, Partial<Translations>>> = {
  en, hi, es, fr, de,
};

export function detectLanguage(): LangCode {
  const stored = localStorage.getItem("hch_lang") as LangCode | null;
  if (stored && LANGUAGES.find((l) => l.code === stored)) return stored;

  for (const locale of navigator.languages ?? [navigator.language]) {
    const exact = LOCALE_MAP[locale];
    if (exact) return exact;
    const base = LOCALE_MAP[locale.split("-")[0]];
    if (base) return base;
  }
  return "en";
}

export function saveLanguage(code: LangCode) {
  localStorage.setItem("hch_lang", code);
}

export function t(key: TranslationKey, lang: LangCode): string {
  const langTranslations = TRANSLATIONS[lang];
  const enTranslations = TRANSLATIONS["en"] as Translations;
  return (langTranslations?.[key] as string | undefined) ?? enTranslations[key] ?? key;
}
