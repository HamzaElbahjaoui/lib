"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import {
  User, BookOpen, BookmarkCheck, Clock, CheckCircle, XCircle,
  Loader, Feather, MessageSquare, ExternalLink, Trash2,
  Sparkles, Star
} from "lucide-react";
import Link from "next/link";

type Reservation = {
  _id: string;
  titre: string;
  auteur: string;
  couverture?: string;
  openLibraryKey: string;
  status: "pending" | "approved" | "rejected" | "returned";
  prix: number;
  createdAt: string;
};

type AIAdvice = {
  title: string;
  reason: string;
};

export default function MonEspace() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t, isRTL, language } = useLanguage();
  
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [aiAdvice, setAiAdvice] = useState<AIAdvice[]>([]);
  const [loadingAI, setLoadingAI] = useState(true);

  const statusConfig = {
    pending:  { label: t("pending"),   color: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40" },
    approved: { label: t("approved"),  color: "bg-green-500/20 text-green-300 border-green-500/40"  },
    rejected: { label: t("rejected"),  color: "bg-red-500/20 text-red-300 border-red-500/40"        },
    returned: { label: language === 'ar' ? 'تم الإرجاع' : "Retournée",    color: "bg-gray-500/20 text-gray-300 border-gray-500/40"     },
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/reservations")
        .then(r => r.json())
        .then(d => { setReservations(d.reservations || []); setLoading(false); });
      
      fetch("/api/recommendations")
        .then(r => r.json())
        .then(d => { setAiAdvice(d.advice || []); setLoadingAI(false); })
        .catch(() => setLoadingAI(false));
    }
  }, [status]);

  const cancelReservation = async (id: string) => {
    if (!confirm(language === "ar" ? "هل تريد إلغاء هذا الحجز؟" : "Annuler cette réservation ?")) return;
    const res = await fetch("/api/reservations", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reservationId: id }),
    });
    if (res.ok) {
      setMessage(language === "ar" ? "تم إلغاء الحجز" : "Réservation annulée.");
      setReservations(r => r.filter(x => x._id !== id));
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader size={36} className="text-[#d2a679] animate-spin" />
        <p className="text-[#d2a679] font-serif italic">{t("loading")}</p>
      </div>
    );
  }

  const user = session?.user as any;
  const stats = {
    total: reservations.length,
    approved: reservations.filter(r => r.status === "approved").length,
    pending: reservations.filter(r => r.status === "pending").length,
    rejected: reservations.filter(r => r.status === "rejected").length,
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 pb-32">
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-8 ${isRTL ? 'lg:direction-rtl' : ''}`}>
        
        {/* Colonne Profil & Stats */}
        <div className="lg:col-span-1 space-y-8 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="glass-card p-10 flex flex-col items-center text-center border-[#d2a679]/20 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#d2a679]/50 to-transparent"></div>
            <div className="relative mb-6">
              <div className="w-28 h-28 rounded-full bg-[#3c2a21] border-2 border-[#d2a679]/30 flex items-center justify-center shadow-[0_0_30px_rgba(210,166,121,0.2)] overflow-hidden">
                {user?.image ? (
                  <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <User size={48} className="text-[#d2a679]" />
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#d2a679] p-2 rounded-full text-[#1c1512] border-4 border-[#1c1512] shadow-lg">
                <Star size={16} fill="currentColor" />
              </div>
            </div>
            <h1 className={`text-2xl font-serif font-bold text-[#f4ece3] mb-1 ${language === 'ar' ? 'font-amiri text-3xl' : ''}`}>{user?.name || "Lecteur"}</h1>
            <p className="text-[#d2a679]/50 italic mb-8 text-sm font-light">{user?.email}</p>
            <span className="px-8 py-2 rounded-xl bg-[#d2a679] text-[#1c1512] text-[10px] font-bold uppercase tracking-[0.25em] shadow-lg">
              {language === 'ar' ? 'عضو نخبة' : user?.role || "LECTEUR"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: t("totalReserved"), value: stats.total,    icon: <BookOpen size={20} />,    color: "text-[#d2a679]" },
              { label: t("approved"),      value: stats.approved, icon: <CheckCircle size={20} />, color: "text-green-400" },
              { label: t("pending"),       value: stats.pending,  icon: <Clock size={20} />,       color: "text-yellow-400" },
              { label: t("rejected"),      value: stats.rejected, icon: <XCircle size={20} />,    color: "text-red-400" },
            ].map((s, i) => (
              <div key={i} className="glass-card p-5 text-center border-[#d2a679]/10 hover:border-[#d2a679]/30 transition-all">
                <div className={`${s.color} mx-auto mb-3 flex justify-center`}>{s.icon}</div>
                <div className="text-3xl font-bold text-[#f4ece3] font-mono leading-none">{s.value}</div>
                <div className="text-[9px] text-[#d2a679]/40 mt-2 uppercase tracking-widest font-bold">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="glass-card p-8 border-[#d2a679]/30 bg-[#3c2a21]/30 relative overflow-hidden shadow-xl">
            <div className="absolute -top-10 -right-10 opacity-5">
              <Sparkles size={150} className="text-[#d2a679]" />
            </div>
            <h3 className={`text-xl font-serif font-bold text-[#e2c275] mb-8 flex items-center gap-3 ${language === 'ar' ? 'font-amiri text-2xl' : ''}`}>
              <Sparkles size={22} className="text-[#e2c275] animate-pulse" /> {t("recommendations")}
            </h3>
            <div className="space-y-8 relative z-10">
              {loadingAI ? (
                <div className="flex flex-col items-center py-12 gap-4">
                  <Loader size={24} className="text-[#d2a679] animate-spin" />
                  <p className="text-xs text-[#d2a679]/40 italic font-serif">{language === 'ar' ? 'الحكيم يراجع أرشيفه...' : 'Le Bibliothécaire réfléchit...'}</p>
                </div>
              ) : aiAdvice.length > 0 ? (
                aiAdvice.map((adv, i) => (
                  <div key={i} className={`border-${isRTL ? 'r' : 'l'}-2 border-[#d2a679]/20 p${isRTL ? 'r' : 'l'}-6 py-1 hover:border-[#d2a679] transition-all`}>
                    <h4 className={`text-sm font-bold text-[#f4ece3] mb-2 ${language === 'ar' ? 'font-amiri text-lg' : ''}`}>{adv.title}</h4>
                    <p className="text-xs text-[#d2a679]/60 italic leading-relaxed font-serif">
                      "{adv.reason}"
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-600 italic text-center py-6">{language === 'ar' ? 'لا توجد نصائح بعد. قم بحجز بعض الكتب لإلهام الحكيم!' : 'Aucun conseil pour le moment. Réservez quelques livres pour inspirer l\'IA !'}</p>
              )}
            </div>
          </div>
        </div>

        {/* Colonne Liste des réservations */}
        <div className="lg:col-span-2 space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
          <div className="glass-card p-10 border-[#d2a679]/10 shadow-2xl min-h-[600px]">
            <div className={`flex flex-col md:flex-row justify-between items-center mb-12 gap-4 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
               <h2 className={`text-3xl font-serif font-bold text-[#f4ece3] flex items-center gap-4 ${language === 'ar' ? 'font-amiri text-4xl' : ''}`}>
                 <BookmarkCheck size={32} className="text-[#d2a679]" /> {t("myReservations")}
               </h2>
               <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#3c2a21] to-transparent hidden md:block mx-8"></div>
            </div>

            {message && (
              <div className="p-4 mb-8 bg-green-500/10 border border-green-500/20 text-green-300 rounded-2xl text-xs font-serif italic animate-in zoom-in duration-300">
                {message}
              </div>
            )}

            {reservations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 text-center">
                <div className="w-24 h-24 bg-[#3c2a21] rounded-full flex items-center justify-center mb-8 border border-[#d2a679]/10 shadow-inner">
                  <Feather size={48} className="text-[#8b4513] opacity-20" />
                </div>
                <h3 className={`text-2xl font-serif text-[#d2a679] mb-4 ${language === 'ar' ? 'font-amiri text-3xl' : ''}`}>
                  {language === "ar" ? "أرففك خاوية حالياً..." : "Aucune réservation pour le moment."}
                </h3>
                <p className="text-[#d2a679]/40 text-sm mb-12 max-w-sm font-serif italic">
                  {language === "ar" ? "استكشف الكتالوج واختر أولى مخطوطاتك لتبدأ رحلة المعرفة العميقة." : "Explorez le catalogue et réservez vos premiers ouvrages."}
                </p>
                <Link href="/books" className="bg-[#d2a679] text-[#1c1512] px-12 py-4 rounded-xl font-bold hover:bg-[#e2c275] transition-all shadow-xl hover:-translate-y-1 active:scale-95 uppercase tracking-widest text-[10px]">
                  {language === 'ar' ? 'تصفح الكتب' : 'Explorer le catalogue'}
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-8">
                {reservations.map(r => {
                  const cfg = statusConfig[r.status];
                  return (
                    <div key={r._id} className={`group relative rounded-3xl bg-[#1c1512]/40 border border-[#3c2a21] hover:border-[#d2a679]/30 hover:bg-[#1c1512]/60 transition-all p-6 flex flex-col md:flex-row items-center gap-8 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
                      <div className="relative shrink-0 perspective-1000">
                        <div className="w-28 h-44 bg-[#15100d] rounded-xl overflow-hidden border border-[#3c2a21] shadow-[0_15px_35px_rgba(0,0,0,0.6)] group-hover:rotate-y-12 transition-transform duration-500">
                          {r.couverture
                            ? <img src={r.couverture} alt={r.titre} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex flex-col items-center justify-center p-4">
                                <BookOpen size={32} className="text-[#d2a679]/10" />
                                <span className="text-[7px] text-[#d2a679]/20 text-center uppercase mt-2 font-mono">{r.titre}</span>
                              </div>}
                        </div>
                      </div>

                      <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
                        <div className="mb-6">
                          <h3 className={`text-2xl font-serif font-bold text-[#f4ece3] mb-2 line-clamp-2 leading-tight ${language === 'ar' ? 'font-amiri text-3xl' : ''}`}>{r.titre}</h3>
                          <p className="text-[#d2a679]/60 italic text-sm font-serif">{r.auteur}</p>
                        </div>
                        
                        <div className={`flex flex-wrap items-center gap-6 text-[9px] text-[#d2a679]/30 font-mono uppercase tracking-[0.2em] ${isRTL ? 'justify-end' : ''}`}>
                          <span className="flex items-center gap-2 bg-[#3c2a21]/50 px-3 py-1 rounded-full"><Clock size={12} /> {new Date(r.createdAt).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'fr-FR')}</span>
                          {r.prix > 0 && <span className="text-[#e2c275] font-bold bg-[#e2c275]/10 px-3 py-1 rounded-full">{r.prix.toFixed(2)} €</span>}
                        </div>
                      </div>

                      <div className={`flex flex-col items-center ${isRTL ? 'md:items-start' : 'md:items-end'} gap-6 shrink-0`}>
                        <span className={`text-[9px] px-5 py-2 rounded-xl border font-bold uppercase tracking-[0.2em] shadow-lg ${cfg.color}`}>
                          {cfg.label}
                        </span>
                        
                        <div className="flex gap-4">
                          {r.status === "approved" && (
                            <Link 
                              href={`/read/${r.openLibraryKey}`} 
                              className="bg-[#d2a679] text-[#1c1512] px-8 py-3 rounded-xl text-[10px] font-bold hover:bg-[#e2c275] transition-all flex items-center gap-2 shadow-2xl uppercase tracking-widest"
                            >
                              <ExternalLink size={14} /> {t("read")}
                            </Link>
                          )}
                          {r.status === "pending" && (
                            <button 
                              onClick={() => cancelReservation(r._id)} 
                              className="text-red-400/30 hover:text-red-400 p-2.5 transition-all hover:bg-red-400/5 rounded-full"
                              title={t("rejected")}
                            >
                              <Trash2 size={20} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
