"use client";
import { signOut } from "next-auth/react";
import { useLanguage } from "@/context/LanguageContext";

export default function LogoutButton() {
  const { t, isRTL } = useLanguage();

  return (
    <button 
      onClick={() => signOut({ callbackUrl: "/" })}
      className={`w-full text-white bg-red-600/80 hover:bg-red-600 focus:ring-4 focus:outline-none focus:ring-red-800 font-medium rounded-xl text-sm px-6 py-2.5 text-center transition-all shadow-lg hover:shadow-red-600/20 ${isRTL ? 'font-cairo' : ''}`}
    >
      {t("logout")}
    </button>
  );
}
