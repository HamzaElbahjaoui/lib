"use client";

import { useSession } from "next-auth/react";
import LogoutButton from "@/components/LogoutButton";
import { useLanguage } from "@/context/LanguageContext";
import { Feather, User, LayoutDashboard, Library, ChevronDown, Settings, BookOpen, X, Headphones, Bell } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const { t, language, isRTL } = useLanguage();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [dbProfile, setDbProfile] = useState<{ nom?: string; photo?: string } | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotif(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!session) return;
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => {
        setNotifications(d.notifications || []);
        setUnreadCount(d.unreadCount || 0);
      })
      .catch(() => {});
  }, [session]);

  const markNotifRead = async (id: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id }),
      });
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (_) {}
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const run = async () => {
      if (!session) { setDbProfile(null); return; }
      try {
        const res = await fetch("/api/users/profile", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setDbProfile({ nom: data?.user?.nom, photo: data?.user?.photo });
        }
      } catch (e) { console.error(e); }
    };
    run();
  }, [session]);

  const avatarUrl = dbProfile?.photo || (session?.user as any)?.image || null;
  const displayName = dbProfile?.nom || session?.user?.name || "Utilisateur";

  return (
    <nav className="fixed w-full z-50 top-0 border-b border-[#d2a679]/10 glass-dark shadow-2xl backdrop-blur-xl">
      <div className="max-w-screen-xl flex items-center justify-between mx-auto px-4 h-16 md:h-20">
        
        {/* Left Side: Navigation Menu Toggle & Logo */}
        <div className="flex items-center gap-2 md:gap-6">
          <button 
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className={`p-2.5 text-[#d2a679] hover:bg-[#d2a679]/10 rounded-xl transition-all border border-[#d2a679]/20 shadow-lg ${showMobileMenu ? 'bg-[#d2a679] text-[#1c1512]' : ''}`}
            title="Menu Navigation"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={`h-0.5 bg-current transition-all ${showMobileMenu ? 'rotate-45 translate-y-1.5' : ''}`}></span>
              <span className={`h-0.5 bg-current transition-all ${showMobileMenu ? 'opacity-0' : ''}`}></span>
              <span className={`h-0.5 bg-current transition-all ${showMobileMenu ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
            </div>
          </button>

          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-[#3c2a21] p-1.5 rounded-lg border border-[#d2a679]/30 shadow-lg group-hover:scale-110 transition-transform duration-500">
               <Feather className="text-[#d2a679]" size={16} />
            </div>
            <span className={`text-lg md:text-2xl font-serif font-black text-gradient-gold italic tracking-tighter ${language === 'ar' ? 'font-arabic' : ''}`}>
              {t("siteName")}
            </span>
          </Link>
        </div>
        
        {/* Desktop Links */}
        <div className="hidden md:flex gap-8 text-[#d2a679]/50 font-serif text-[10px] uppercase tracking-[0.3em] font-black items-center">
          <Link href="/books" className="hover:text-white transition-all flex items-center gap-2">
            <Library size={12} className="opacity-50"/> {t("navBooks")}
          </Link>
          <Link href="/auditorium" className="hover:text-white transition-all flex items-center gap-2">
            <Headphones size={12} className="opacity-50"/> {language === 'ar' ? 'محراب الحكايا' : 'Auditorium'}
          </Link>
          
          {/* Admin/Librarian Links */}
          {session && (session.user as any)?.role === "ADMIN" && (
            <Link href="/admin" className="text-[#e2c275] hover:text-white transition-all flex items-center gap-2 border-l border-white/10 pl-8">
              <LayoutDashboard size={12} /> {t("navAdmin")}
            </Link>
          )}
          {session && (session.user as any)?.role === "LIBRARIAN" && (
            <Link href="/bibliothecaire" className="text-[#e2c275] hover:text-white transition-all flex items-center gap-2 border-l border-white/10 pl-8">
              <BookOpen size={12} /> {language === 'ar' ? 'مساحة المكتبة' : 'Espace Biblio'}
            </Link>
          )}

          <Link href="/about" className="hover:text-white transition-all">{language === 'ar' ? 'عن الصرح' : 'À Propos'}</Link>
        </div>

        {/* Right Side: Profile Action */}
        <div className="flex items-center gap-2 md:gap-4">
          {session ? (
            <>
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setShowNotif((v) => !v)}
                  className="relative p-2 rounded-xl hover:bg-white/5 transition-all border border-white/5 shadow-sm"
                  title="Notifications"
                >
                  <Bell size={18} className="text-[#d2a679]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                {showNotif && (
                  <div className={`absolute top-full mt-3 w-80 glass-dark border border-[#d2a679]/20 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden z-50 ${isRTL ? 'left-0' : 'right-0'}`}>
                    <div className="p-4 border-b border-white/5">
                      <p className="text-[#d2a679] text-[9px] uppercase tracking-[0.2em] font-black">Notifications</p>
                    </div>
                    <div className="max-h-80 overflow-auto">
                      {notifications.length === 0 ? (
                        <div className="p-5 text-white/60 text-xs font-serif italic">Aucune notification.</div>
                      ) : (
                        notifications.slice(0, 10).map((n: any) => (
                          <Link
                            key={n._id}
                            href={n.link || "/mon-espace"}
                            onClick={() => {
                              setShowNotif(false);
                              if (!n.read) markNotifRead(n._id);
                            }}
                            className={`block px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-all ${n.read ? "text-white/70" : "text-white"}`}
                          >
                            <p className="text-xs leading-relaxed">{n.message}</p>
                            {!n.read && <p className="mt-1 text-[9px] uppercase tracking-widest text-[#d2a679] font-black">Nouveau</p>}
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1 md:p-2 rounded-full md:rounded-xl hover:bg-white/5 transition-all border border-white/5 shadow-sm"
                >
                  <div className="relative shrink-0">
                    <div className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-gradient-to-br from-[#d2a679] to-[#e2c275] flex items-center justify-center text-[#1c1512] font-black text-sm shadow-xl border border-white/10 overflow-hidden">
                      {avatarUrl ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" /> : displayName[0]}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-[#1c1512]"></div>
                  </div>
                  <ChevronDown size={14} className={`text-[#d2a679] transition-transform hidden md:block ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

              {/* User Account Menu */}
              {showUserMenu && (
                <div className={`absolute top-full mt-3 w-64 glass-dark border border-[#d2a679]/20 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-300 ${isRTL ? 'left-0' : 'right-0'}`}>
                  <div className="p-5 bg-gradient-to-b from-[#d2a679]/10 to-transparent border-b border-white/5">
                    <p className="text-[#d2a679] text-[9px] uppercase tracking-[0.2em] mb-3 font-black">{language === 'ar' ? 'حساب المستخدم' : 'Compte Utilisateur'}</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#d2a679] text-[#1c1512] flex items-center justify-center font-black shadow-lg overflow-hidden shrink-0">
                        {avatarUrl ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" /> : displayName[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-white font-bold font-serif truncate text-sm">{displayName}</p>
                        <p className="text-[#d2a679]/60 text-[10px] truncate uppercase tracking-widest">{session.user?.email}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="py-2 px-2">
                    <Link 
                      href="/mon-espace" 
                      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-white/5 text-white/80"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <User size={16} className="text-[#d2a679]" /> <span className="text-xs font-bold uppercase tracking-widest">{t("navSpace")}</span>
                    </Link>

                    <Link
                      href="/ma-bibliotheque"
                      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-white/5 text-white/80"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <Library size={16} className="text-[#d2a679]" /> <span className="text-xs font-bold uppercase tracking-widest">Ma Bibliothèque</span>
                    </Link>
                    
                    {(session.user as any)?.role === "ADMIN" && (
                      <Link href="/admin" className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-[#e2c275]/10 text-[#e2c275]" onClick={() => setShowUserMenu(false)}>
                        <LayoutDashboard size={16} /> <span className="text-xs font-bold uppercase tracking-widest">{t("navAdmin")}</span>
                      </Link>
                    )}
                    
                    {(session.user as any)?.role === "LIBRARIAN" && (
                      <Link href="/bibliothecaire" className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-[#e2c275]/10 text-[#e2c275]" onClick={() => setShowUserMenu(false)}>
                        <BookOpen size={16} /> <span className="text-xs font-bold uppercase tracking-widest">{language === 'ar' ? 'مساحة المكتبة' : 'Espace Biblio'}</span>
                      </Link>
                    )}

                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/80 hover:bg-white/5 transition-all">
                      <Settings size={16} className="text-[#d2a679]" /> <span className="text-xs font-bold uppercase tracking-widest">{t("navSettings")}</span>
                    </button>
                  </div>
                  
                  <div className="p-3 bg-black/20">
                    <LogoutButton />
                  </div>
                </div>
              )}
              </div>
            </>
          ) : (
            <Link href="/login" className="text-[#1c1512] bg-[#d2a679] hover:bg-[#e2c275] font-black rounded-xl text-[10px] px-6 md:px-10 py-3 text-center transition-all shadow-xl uppercase tracking-[0.2em]">
              {t("login")}
            </Link>
          )}
        </div>
      </div>

      {/* Main Navigation Sidebar (Hamburger) - FORCED SOLID OPACITY */}
      <div className={`fixed inset-0 z-[9999] transition-all duration-500 ${showMobileMenu ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
         <div className="absolute inset-0 bg-black" onClick={() => setShowMobileMenu(false)}></div>
         <div 
           className={`absolute top-0 bottom-0 w-[85%] md:w-80 bg-[#0f0b09] opacity-100 shadow-[25px_0_100px_rgba(0,0,0,1)] transition-transform duration-500 border-x border-[#d2a679]/30 ${showMobileMenu ? 'translate-x-0' : (isRTL ? 'translate-x-full' : '-translate-x-full')} ${isRTL ? 'right-0' : 'left-0'}`}
         >
            <div className="flex justify-between items-center p-8 border-b border-[#d2a679]/10">
               <div className="flex flex-col">
                  <span className="text-gradient-gold font-serif font-black text-2xl italic tracking-tighter">{t("siteName")}</span>
                  <p className="text-[#d2a679]/40 text-[10px] uppercase tracking-widest mt-1">{language === 'ar' ? 'القائمة الرئيسية' : 'Menu Principal'}</p>
               </div>
               <button onClick={() => setShowMobileMenu(false)} className="p-2 text-[#d2a679]/40 hover:text-[#d2a679] hover:bg-white/5 rounded-full transition-all">
                  <X size={24} />
               </button>
            </div>
            
            <div className="p-4">
              <div className="rounded-3xl border border-[#d2a679]/20 bg-gradient-to-b from-[#8b4513]/40 via-[#3c2a21]/50 to-black/60 shadow-[0_25px_80px_rgba(0,0,0,0.75)] p-3">
               <div className="space-y-2">
               <Link href="/books" className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#8b4513]/40 via-[#3c2a21]/45 to-transparent hover:from-[#8b4513]/45 hover:via-[#3c2a21]/45 text-white font-bold group transition-all border border-[#d2a679]/15" onClick={() => setShowMobileMenu(false)}>
                  <Library size={20} className="text-[#d2a679] group-hover:scale-110 transition-transform"/> {t("navBooks")}
               </Link>

               <Link href="/auditorium" className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#8b4513]/40 via-[#3c2a21]/45 to-transparent hover:from-[#8b4513]/45 hover:via-[#3c2a21]/45 text-white font-bold group transition-all border border-[#d2a679]/15" onClick={() => setShowMobileMenu(false)}>
                  <Headphones size={20} className="text-[#d2a679] group-hover:scale-110 transition-transform"/> {language === 'ar' ? 'محراب الحكايا' : 'Auditorium'}
               </Link>

               {session && (session.user as any)?.role === "ADMIN" && (
                 <Link href="/admin" className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#e2c275]/25 via-[#8b4513]/25 to-transparent hover:from-[#e2c275]/30 hover:via-[#8b4513]/30 text-[#e2c275] font-bold group transition-all border border-[#e2c275]/30" onClick={() => setShowMobileMenu(false)}>
                    <LayoutDashboard size={20} className="group-hover:scale-110 transition-transform"/> {t("navAdmin")}
                 </Link>
               )}

               {session && (session.user as any)?.role === "LIBRARIAN" && (
                 <Link href="/bibliothecaire" className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#e2c275]/25 via-[#8b4513]/25 to-transparent hover:from-[#e2c275]/30 hover:via-[#8b4513]/30 text-[#e2c275] font-bold group transition-all border border-[#e2c275]/30" onClick={() => setShowMobileMenu(false)}>
                    <BookOpen size={20} className="group-hover:scale-110 transition-transform"/> {language === 'ar' ? 'مساحة المكتبة' : 'Espace Biblio'}
                 </Link>
               )}

               <div className="h-px bg-white/5 my-4 mx-4"></div>

               <Link href="/about" className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 text-white/70 hover:text-white transition-all" onClick={() => setShowMobileMenu(false)}>
                  <BookOpen size={20} className="text-[#d2a679]/40"/> {language === 'ar' ? 'عن الصرح' : 'À Propos'}
               </Link>
               
               <Link href="/contact" className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 text-white/70 hover:text-white transition-all" onClick={() => setShowMobileMenu(false)}>
                  <Feather size={20} className="text-[#d2a679]/40"/> {language === 'ar' ? 'اتصل بنا' : 'Contactez-nous'}
               </Link>
               </div>
              </div>
            </div>

            <div className="absolute bottom-8 left-8 right-8">
               <div className="p-4 rounded-2xl bg-[#d2a679]/5 border border-[#d2a679]/10">
                  <p className="text-[10px] text-[#d2a679]/60 leading-relaxed uppercase tracking-widest text-center">
                    {language === 'ar' ? 'صرح بيت الحكمة © ٢٠٢٤' : 'BiblioIA Sanctuary © 2024'}
                  </p>
               </div>
            </div>
         </div>
      </div>
    </nav>
  );
}
