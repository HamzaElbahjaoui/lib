"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { Feather, Globe } from "lucide-react";

export default function LanguageSelector({ children }: { children: React.ReactNode }) {
  const { setLanguage, language } = useLanguage();
  const [showSelector, setShowSelector] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("app_lang");
    if (!saved) {
      setShowSelector(true);
    }
  }, []);

  const handleSelect = (lang: "fr" | "ar" | "en") => {
    setLanguage(lang);
    setShowSelector(false);
  };

  if (showSelector) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#1c1512] flex flex-col items-center justify-center p-6 text-center">
        <div className="mb-12 animate-bounce">
          <Feather size={64} className="text-[#d2a679]" />
        </div>
        
        <h1 className="text-4xl md:text-6xl font-serif font-bold text-gradient-gold mb-4 italic">
          BiblioIA
        </h1>
        <p className="text-[#d2a679]/60 font-serif italic mb-12 text-lg">
          Choisissez votre langue / اختر لغتك / Choose your language
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full">
          <button
            onClick={() => handleSelect("fr")}
            className="glass-card p-8 group hover:border-[#d2a679] transition-all"
          >
            <span className="text-3xl mb-4 block">🇫🇷</span>
            <span className="text-xl font-serif font-bold text-white block mb-2">Français</span>
            <span className="text-sm text-[#d2a679]/60 italic uppercase tracking-widest">Entrer</span>
          </button>

          <button
            onClick={() => handleSelect("ar")}
            className="glass-card p-8 group hover:border-[#d2a679] transition-all"
          >
            <span className="text-3xl mb-4 block">🇸🇦</span>
            <span className="text-xl font-serif font-bold text-white block mb-2">العربية</span>
            <span className="text-sm text-[#d2a679]/60 italic uppercase tracking-widest">دخول</span>
          </button>

          <button
            onClick={() => handleSelect("en")}
            className="glass-card p-8 group hover:border-[#d2a679] transition-all"
          >
            <span className="text-3xl mb-4 block">🇬🇧</span>
            <span className="text-xl font-serif font-bold text-white block mb-2">English</span>
            <span className="text-sm text-[#d2a679]/60 italic uppercase tracking-widest">Enter</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      {/* Petit sélecteur flottant pour changer plus tard si besoin */}
      <div className="fixed bottom-6 left-6 z-50">
        <button 
          onClick={() => setShowSelector(true)}
          className="p-3 bg-[#3c2a21]/80 backdrop-blur rounded-full border border-[#d2a679]/30 text-[#d2a679] hover:bg-[#d2a679] hover:text-[#1c1512] transition-all shadow-xl"
        >
          <Globe size={20} />
        </button>
      </div>
    </>
  );
}
