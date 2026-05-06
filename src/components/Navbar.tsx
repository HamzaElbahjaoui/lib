"use client";

import { useSession } from "next-auth/react";
import LogoutButton from "@/components/LogoutButton";
import { useLanguage } from "@/context/LanguageContext";
import { Feather, User, LayoutDashboard, Library } from "lucide-react";
import Link from "next/link";

export default function Navbar() {
  const { data: session } = useSession();
  const { t, language, isRTL } = useLanguage();

  return (
    <nav className="fixed w-full z-40 top-0 border-b border-[#d2a679]/20 bg-[#15100d]/90 backdrop-blur-md shadow-2xl transition-all duration-500">
      <div className={`max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Logo Section */}
        <Link href="/" className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className="bg-[#3c2a21] p-2 rounded-lg border border-[#d2a679]/30 shadow-inner group-hover:scale-110 transition-transform">
             <Feather className="text-[#d2a679]" size={20} />
          </div>
          <span className={`self-center text-2xl md:text-3xl font-serif font-bold whitespace-nowrap text-gradient-gold italic ${language === 'ar' ? 'font-amiri' : ''}`}>
            {t("siteName")}
          </span>
        </Link>
        
        {/* Navigation Links */}
        <div className={`hidden md:flex gap-10 text-[#d2a679]/70 font-serif text-[10px] uppercase tracking-[0.25em] items-center ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
          <Link href="/books" className="hover:text-[#f4ece3] transition-all flex items-center gap-2 group">
            <Library size={14} className="opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all" />
            {t("navBooks")}
          </Link>
          {session && (
            <Link href="/mon-espace" className="hover:text-[#f4ece3] transition-all flex items-center gap-2 group">
              <User size={14} className="opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all" />
              {t("navSpace")}
            </Link>
          )}
          {session && (session.user as any)?.role === "ADMIN" && (
            <Link href="/admin" className="text-[#e2c275] hover:text-[#f4ece3] transition-all flex items-center gap-2 group">
              <LayoutDashboard size={14} className="opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all" />
              {t("navAdmin")}
            </Link>
          )}
        </div>

        {/* User / Login Section */}
        <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
          {session ? (
            <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`hidden md:flex flex-col ${isRTL ? 'text-left' : 'text-right'}`}>
                <span className="text-[#f4ece3] text-xs font-bold font-serif">{session.user?.name}</span>
                <span className="text-[#d2a679] text-[9px] uppercase tracking-[0.1em] opacity-60">
                  {language === 'ar' ? 'قارئ نهم' : (session.user as any)?.role || "Lecteur"}
                </span>
              </div>
              <LogoutButton />
            </div>
          ) : (
            <Link href="/login" className="text-[#1c1512] bg-[#d2a679] hover:bg-[#e2c275] font-bold rounded-xl text-[10px] px-8 py-3 text-center transition-all shadow-[0_5px_15px_rgba(210,166,121,0.2)] uppercase tracking-widest">
              {t("login")}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
