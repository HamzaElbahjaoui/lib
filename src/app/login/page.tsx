"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, LogIn, Sparkles, Feather } from "lucide-react";
import { signIn } from "next-auth/react";
import { useLanguage } from "@/context/LanguageContext";

function LoginForm() {
  const router = useRouter();
  const { t, isRTL, language } = useLanguage();
  const searchParams = useSearchParams();
  const isVerified = searchParams.get("verified") === "true";

  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: form.email,
        password: form.password,
      });

      if (res?.error) {
        throw new Error(res.error);
      }

      router.push("/books");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center p-6">
      <div className="glass-card w-full max-w-md p-10 border-[#d2a679]/20 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#d2a679]/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex flex-col items-center mb-8 relative z-10">
          <div className="w-16 h-16 bg-[#3c2a21] border border-[#d2a679]/30 rounded-full flex items-center justify-center mb-4 shadow-inner">
            <Feather size={28} className="text-[#d2a679]" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#f4ece3] mb-1 italic">{t("loginTitle")}</h1>
          <p className="text-[#d2a679]/60 text-sm italic">{t("tagline")}</p>
        </div>

        {isVerified && (
           <div className="p-4 mb-6 rounded-xl text-xs bg-green-500/10 text-green-300 border border-green-500/30 text-center font-serif">
             {language === 'ar' ? 'تم تفعيل الحساب بنجاح! يمكنك الآن الدخول.' : 'Email vérifié avec succès ! Vous pouvez vous connecter.'}
           </div>
        )}

        {error && (
          <div className="p-4 mb-6 rounded-xl text-xs bg-red-500/10 text-red-300 border border-red-500/30 text-center font-serif">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
          <div className="relative">
            <Mail className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-[#d2a679]/50`} size={18} />
            <input 
              type="email" 
              placeholder={t("email")} 
              required
              className={`w-full bg-black/20 border border-white/10 rounded-xl py-3.5 ${isRTL ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-white focus:outline-none focus:border-[#d2a679] transition-all text-sm font-serif`}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              dir="ltr"
            />
          </div>

          <div className="relative">
            <Lock className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-[#d2a679]/50`} size={18} />
            <input 
              type="password" 
              placeholder={t("password")} 
              required
              className={`w-full bg-black/20 border border-white/10 rounded-xl py-3.5 ${isRTL ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-white focus:outline-none focus:border-[#d2a679] transition-all text-sm font-serif`}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              dir="ltr"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#d2a679] hover:bg-[#e2c275] text-[#1c1512] font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-3 mt-2 disabled:opacity-50 shadow-lg uppercase tracking-[0.2em] text-xs"
          >
            {loading ? "..." : t("loginBtn")}
            {!loading && <LogIn size={18} />}
          </button>
          
          <div className="relative flex items-center py-4">
             <div className="flex-grow border-t border-white/10"></div>
             <span className="flex-shrink-0 mx-4 text-gray-500 text-[10px] uppercase tracking-widest">{language === 'ar' ? 'أو' : 'OU'}</span>
             <div className="flex-grow border-t border-white/10"></div>
          </div>
          
          <button 
            type="button" 
            onClick={() => signIn("google", { callbackUrl: "/books" })}
            className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-3 text-sm"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google
          </button>
        </form>

        <div className="mt-8 text-center text-gray-500 text-sm italic font-serif">
          {t("noAccount")}{" "}
          <a href="/register" className="text-[#d2a679] hover:text-[#f4ece3] font-bold transition-all underline underline-offset-4 decoration-[#d2a679]/30">
            {t("registerBtn")}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-white"><Sparkles className="animate-spin text-[#d2a679]" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
