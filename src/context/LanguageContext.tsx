"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "fr" | "ar" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  fr: {
    siteName: "BiblioIA",
    tagline: "Votre bibliothèque érudite",
    navBooks: "Les Rayonnages",
    navSpace: "Mon Espace",
    navAdmin: "Bureau de l'Archiviste",
    navSettings: "Paramètres",
    login: "Se connecter",
    logout: "Déconnexion",
    welcome: "Bienvenue dans votre sanctuaire littéraire",
    searchPlaceholder: "Chercher un titre, un auteur, un thème...",
    recommendations: "Conseils de l'IA",
    reserve: "Réserver",
    read: "Lire",
    availableSoon: "Bientôt disponible",
    loading: "Chargement des archives...",
    back: "Retour",
    // Auth
    loginTitle: "Connexion aux Archives",
    registerTitle: "Créer un profil d'Érudit",
    email: "Adresse Email",
    password: "Mot de passe",
    name: "Nom complet",
    noAccount: "Pas encore de compte ?",
    haveAccount: "Déjà inscrit ?",
    registerBtn: "S'inscrire",
    loginBtn: "Entrer dans le sanctuaire",
    // Chatbot
    chatTitle: "L'Érudit Virtuel",
    chatPlaceholder: "Posez votre question sur un ouvrage...",
    chatIntro: "Salutations. Je suis l'Érudit de ce temple. Comment puis-je éclairer votre lecture ?",
    // Espace utilisateur
    myReservations: "Mes Réservations",
    totalReserved: "Total réservé",
    approved: "Approuvées",
    pending: "En attente",
    rejected: "Refusées",
    // Admin
    dashboard: "Tableau de bord",
    stats: "Analyses",
    governance: "Gouvernance de la Bibliothèque",
  },
  ar: {
    siteName: "بيت الحكمة",
    tagline: "مكتبتك الرقمية الذكية",
    navBooks: "الأرفف",
    navSpace: "مساحتي",
    navAdmin: "مكتب الأرشيف",
    navSettings: "الإعدادات",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    welcome: "مرحباً بك في صرحك الأدبي",
    searchPlaceholder: "ابحث عن عنوان، مؤلف، موضوع...",
    recommendations: "نصائح الذكاء الاصطناعي",
    reserve: "حجز",
    read: "قراءة",
    availableSoon: "قريباً",
    loading: "جاري تحميل الأرشيف...",
    back: "عودة",
    // Auth
    loginTitle: "الدخول إلى الأرشيف",
    registerTitle: "إنشاء ملف باحث",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    name: "الاسم الكامل",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "مسجل بالفعل؟",
    registerBtn: "إنشاء حساب",
    loginBtn: "دخول الصرح",
    // Chatbot
    chatTitle: "العالم الافتراضي",
    chatPlaceholder: "اسأل عن أي كتاب أو مؤلف...",
    chatIntro: "تحياتي. أنا عالم هذا المعبد. كيف يمكنني إنارة بصيرتك اليوم؟",
    // Espace utilisateur
    myReservations: "حجوزاتي",
    totalReserved: "إجمالي المحجوز",
    approved: "مقبول",
    pending: "قيد الانتظار",
    rejected: "مرفوض",
    // Admin
    dashboard: "لوحة التحكم",
    stats: "التحليلات",
    governance: "إدارة المكتبة الإمبراطورية",
  },
  en: {
    siteName: "BiblioAI",
    tagline: "Your scholarly library",
    navBooks: "The Shelves",
    navSpace: "My Space",
    navAdmin: "Archivist's Office",
    navSettings: "Settings",
    login: "Login",
    logout: "Logout",
    welcome: "Welcome to your literary sanctuary",
    searchPlaceholder: "Search for a title, author, theme...",
    recommendations: "AI Recommendations",
    reserve: "Reserve",
    read: "Read",
    availableSoon: "Coming soon",
    loading: "Loading archives...",
    back: "Back",
    // Auth
    loginTitle: "Archive Login",
    registerTitle: "Create Scholar Profile",
    email: "Email Address",
    password: "Password",
    name: "Full Name",
    noAccount: "No account yet?",
    haveAccount: "Already registered?",
    registerBtn: "Register",
    loginBtn: "Enter the Sanctuary",
    // Chatbot
    chatTitle: "The Virtual Scholar",
    chatPlaceholder: "Ask about a book or author...",
    chatIntro: "Greetings. I am the Scholar of this temple. How may I enlighten your reading today?",
    // User Space
    myReservations: "My Reservations",
    totalReserved: "Total reserved",
    approved: "Approved",
    pending: "Pending",
    rejected: "Rejected",
    // Admin
    dashboard: "Dashboard",
    stats: "Analytics",
    governance: "Library Governance",
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("fr");

  useEffect(() => {
    const saved = localStorage.getItem("app_lang") as Language;
    if (saved && (saved === "fr" || saved === "ar" || saved === "en")) {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("app_lang", lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  const isRTL = language === "ar";

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      <div dir={isRTL ? "rtl" : "ltr"}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
