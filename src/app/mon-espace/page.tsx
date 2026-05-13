"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import {
  User, BookOpen, BookmarkCheck, Clock, CheckCircle, XCircle,
  Loader, Feather, MessageSquare, ExternalLink, Trash2,
  Sparkles, Star, Edit3, Camera, Save, X, MapPin, Calendar,
  Briefcase, GraduationCap, Heart, Settings, Star as StarIcon, Library, Bell
} from "lucide-react";
import Link from "next/link";

type Reservation = {
  _id: string;
  titre: string;
  auteur: string;
  couverture?: string;
  openLibraryKey?: string;
  bookId?: string;
  status: "pending" | "pending_pickup" | "approved" | "loaned" | "rejected" | "returned";
  prix: number;
  createdAt: string;
};

type AIAdvice = {
  title: string;
  reason: string;
};

type UserProfile = {
  id: string;
  nom: string;
  email: string;
  role: string;
  photo?: string;
  adresse?: string;
  pays?: string;
  ville?: string;
  dateNaissance?: string;
  bio?: string;
  interets?: string[];
  profession?: string;
  niveauAcademique?: string;
  isVerified: boolean;
  createdAt: string;
};

type UserReview = {
  _id: string;
  bookId: string;
  note: number;
  commentaire: string;
  titre: string;
  auteur: string;
  couverture?: string;
  createdAt: string;
};

export default function MonEspace() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const { t, isRTL, language } = useLanguage();
  
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [aiAdvice, setAiAdvice] = useState<AIAdvice[]>([]);
  const [loadingAI, setLoadingAI] = useState(true);
  
  // Nouveaux états pour le profil et les avis
  const [activeTab, setActiveTab] = useState<"reservations" | "library" | "notifications" | "profile" | "reviews">("reservations");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userReviews, setUserReviews] = useState<UserReview[]>([]);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<Partial<UserProfile>>({});
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const statusConfig = {
    pending:  { label: t("pending"),   color: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40" },
    pending_pickup: { label: language === "ar" ? "بانتظار الاستلام" : "À récupérer", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
    approved: { label: t("approved"),  color: "bg-green-500/20 text-green-300 border-green-500/40"  },
    loaned: { label: language === "ar" ? "تم الإعارة" : "Prêté", color: "bg-blue-500/20 text-blue-300 border-blue-500/40" },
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

      fetch("/api/notifications")
        .then((r) => r.json())
        .then((d) => {
          setNotifications(d.notifications || []);
          setUnreadCount(d.unreadCount || 0);
        })
        .catch(() => {});
      
      fetch("/api/recommendations")
        .then(r => r.json())
        .then(d => { setAiAdvice(d.advice || []); setLoadingAI(false); })
        .catch(() => setLoadingAI(false));

      // Charger le profil
      loadProfile();
      // Charger les avis
      loadReviews();
    }
  }, [status]);

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (_) {}
  };

  const markOneRead = async (notificationId: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId }),
      });
      setNotifications((prev) => prev.map((n) => (n._id === notificationId ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (_) {}
  };

  const loadProfile = async () => {
    try {
      setLoadingProfile(true);
      const res = await fetch("/api/users/profile");
      if (res.ok) {
        const data = await res.json();
        setUserProfile(data.user);
        setProfileForm(data.user);
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const loadReviews = async () => {
    try {
      setLoadingReviews(true);
      const res = await fetch(`/api/reviews?userId=${(session?.user as any)?.id}`);
      if (res.ok) {
        const data = await res.json();
        setUserReviews(data.reviews || []);
      }
    } catch (error) {
      console.error("Error loading reviews:", error);
    } finally {
      setLoadingReviews(false);
    }
  };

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

  const saveProfile = async () => {
    try {
      setLoadingProfile(true);
      const res = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      if (res.ok) {
        const data = await res.json();
        setUserProfile(data.user);
        await update({ name: data.user?.nom, photo: data.user?.photo });
        setEditingProfile(false);
        setMessage(language === "ar" ? "تم تحديث الملف الشخصي" : "Profil mis à jour avec succès");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const uploadPhoto = async (file: File) => {
    try {
      setUploadingPhoto(true);
      const formData = new FormData();
      formData.append("photo", file);
      
      const res = await fetch("/api/users/profile", {
        method: "POST",
        body: formData,
      });
      
      if (res.ok) {
        const data = await res.json();
        setUserProfile(prev => prev ? { ...prev, photo: data.photo } : null);
        await update({ photo: data.photo });
        setMessage(language === "ar" ? "تم تحديث الصورة" : "Photo mise à jour avec succès");
      }
    } catch (error) {
      console.error("Error uploading photo:", error);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const deleteReview = async (reviewId: string) => {
    if (!confirm(language === "ar" ? "هل تريد حذف هذا التقييم؟" : "Supprimer cet avis ?")) return;
    try {
      const res = await fetch("/api/reviews", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId }),
      });
      if (res.ok) {
        setUserReviews(r => r.filter(x => x._id !== reviewId));
        setMessage(language === "ar" ? "تم حذف التقييم" : "Avis supprimé avec succès");
      }
    } catch (error) {
      console.error("Error deleting review:", error);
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
  const avatarUrl =
    userProfile?.photo ||
    (user as any)?.photo ||
    (user as any)?.image ||
    null;
  const displayName = userProfile?.nom || userProfile?.nom === "" ? userProfile?.nom : (user?.name || "Lecteur");
  const displayEmail = userProfile?.email || user?.email || "";
  const stats = {
    total: reservations.length,
    approved: reservations.filter(r => r.status === "approved").length,
    pending: reservations.filter(r => r.status === "pending" || r.status === "pending_pickup").length,
    rejected: reservations.filter(r => r.status === "rejected").length,
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 pb-32">
      {/* Navigation par onglets */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-[#d2a679]/20 pb-4">
        {[
          { id: "reservations", label: language === 'ar' ? 'حجوزاتي' : "Mes Réservations", icon: <BookmarkCheck size={18} /> },
          { id: "library", label: language === 'ar' ? 'مكتبتي' : "Ma Bibliothèque", icon: <Library size={18} /> },
          { id: "notifications", label: language === 'ar' ? 'الإشعارات' : `Notifications${unreadCount > 0 ? ` (${unreadCount})` : ""}`, icon: <Bell size={18} /> },
          { id: "profile", label: language === 'ar' ? 'ملفي الشخصي' : "Mon Profil", icon: <User size={18} /> },
          { id: "reviews", label: language === 'ar' ? 'تقييماتي' : "Mes Avis", icon: <Star size={18} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold text-sm transition-all ${
              activeTab === tab.id
                ? "bg-[#d2a679] text-[#1c1512] shadow-lg"
                : "text-[#d2a679]/60 hover:text-[#d2a679] hover:bg-[#d2a679]/10"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contenu des onglets */}
      {activeTab === "reservations" && (
        <div className={`grid grid-cols-1 lg:grid-cols-3 gap-8 ${isRTL ? 'lg:direction-rtl' : ''}`}>
        
        {/* Colonne Profil & Stats */}
        <div className="lg:col-span-1 space-y-8 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="glass-card p-10 flex flex-col items-center text-center border-[#d2a679]/20 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#d2a679]/50 to-transparent"></div>
            <div className="relative mb-6">
              <div className="w-28 h-28 rounded-full bg-[#3c2a21] border-2 border-[#d2a679]/30 flex items-center justify-center shadow-[0_0_30px_rgba(210,166,121,0.2)] overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={user?.name} className="w-full h-full object-cover" />
                ) : (
                  <User size={48} className="text-[#d2a679]" />
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#d2a679] p-2 rounded-full text-[#1c1512] border-4 border-[#1c1512] shadow-lg">
                <Star size={16} fill="currentColor" />
              </div>
            </div>
            <h1 className={`text-2xl font-serif font-bold text-[#f4ece3] mb-1 ${language === 'ar' ? 'font-amiri text-3xl' : ''}`}>{displayName}</h1>
            <p className="text-[#d2a679]/50 italic mb-8 text-sm font-light">{displayEmail}</p>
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
                  const cfg = (statusConfig as any)[r.status] || statusConfig.pending;
                  const readId = r.bookId ? `local-${r.bookId}` : r.openLibraryKey;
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
                          {r.status === "approved" && !!readId && (
                            <Link 
                              href={`/read/${readId}`} 
                              className="bg-[#d2a679] text-[#1c1512] px-8 py-3 rounded-xl text-[10px] font-bold hover:bg-[#e2c275] transition-all flex items-center gap-2 shadow-2xl uppercase tracking-widest"
                            >
                              <ExternalLink size={14} /> {t("read")}
                            </Link>
                          )}
                          {(r.status === "pending" || r.status === "pending_pickup") && (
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
      )}

      {activeTab === "library" && (
        <div className="glass-card p-10 border-[#d2a679]/20 shadow-2xl">
          <h2 className="text-xl font-serif font-bold text-[#f4ece3] mb-4 flex items-center gap-3">
            <Library size={20} className="text-[#d2a679]" /> {language === 'ar' ? 'مكتبتي' : 'Ma Bibliothèque'}
          </h2>
          <p className="text-[#d2a679]/60 text-sm font-serif italic mb-6">
            {language === 'ar'
              ? 'انتقل إلى مكتبتك الشخصية لرؤية الكتب التي أضفتها.'
              : 'Accédez à votre bibliothèque personnelle pour voir les livres que vous avez ajoutés.'}
          </p>
          <Link
            href="/ma-bibliotheque"
            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-[#d2a679] text-[#1c1512] text-[10px] font-black uppercase tracking-widest hover:bg-[#e2c275] transition-all shadow-xl"
          >
            <ExternalLink size={14} /> {language === 'ar' ? 'فتح مكتبتي' : 'Ouvrir Ma Bibliothèque'}
          </Link>
        </div>
      )}

      {activeTab === "notifications" && (
        <div className="glass-card border-[#d2a679]/20 shadow-2xl overflow-hidden">
          <div className="p-8 border-b border-white/5 flex items-center justify-between gap-4">
            <h2 className="text-xl font-serif font-bold text-[#f4ece3] flex items-center gap-3">
              <Bell size={20} className="text-[#d2a679]" /> {language === 'ar' ? 'الإشعارات' : 'Notifications'}
            </h2>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="px-4 py-2 rounded-xl border border-[#d2a679]/20 text-[#d2a679] hover:bg-[#d2a679]/10 transition-all text-[10px] font-black uppercase tracking-widest"
              >
                {language === 'ar' ? 'تمييز الكل كمقروء' : 'Tout marquer comme lu'}
              </button>
            )}
          </div>

          <div className="divide-y divide-white/5">
            {notifications.length === 0 ? (
              <div className="p-10 text-center text-white/60 font-serif italic">
                {language === 'ar' ? 'لا توجد إشعارات.' : 'Aucune notification.'}
              </div>
            ) : (
              notifications.map((n: any) => (
                <Link
                  key={n._id}
                  href={n.link || "/mon-espace"}
                  onClick={() => {
                    if (!n.read) markOneRead(n._id);
                  }}
                  className={`block p-6 hover:bg-white/5 transition-all ${n.read ? "text-white/70" : "text-white"}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm leading-relaxed">{n.message}</p>
                      {!n.read && (
                        <p className="mt-2 text-[9px] uppercase tracking-widest text-[#d2a679] font-black">
                          {language === 'ar' ? 'جديد' : 'Nouveau'}
                        </p>
                      )}
                    </div>
                    {!n.read && <span className="mt-1 w-2.5 h-2.5 rounded-full bg-[#d2a679]" />}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}

      {/* Onglet Mon Profil */}
      {activeTab === "profile" && (
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-10 border-[#d2a679]/20 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h2 className={`text-3xl font-serif font-bold text-[#f4ece3] flex items-center gap-4 ${language === 'ar' ? 'font-amiri text-4xl' : ''}`}>
                <User size={32} className="text-[#d2a679]" />
                {language === 'ar' ? 'ملفي الشخصي' : 'Mon Profil'}
              </h2>
              {!editingProfile ? (
                <button
                  onClick={() => setEditingProfile(true)}
                  className="bg-[#d2a679] text-[#1c1512] px-6 py-2 rounded-xl font-bold hover:bg-[#e2c275] transition-all flex items-center gap-2"
                >
                  <Edit3 size={16} />
                  {language === 'ar' ? 'تعديل' : 'Modifier'}
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => { setEditingProfile(false); setProfileForm(userProfile || {}); }}
                    className="bg-gray-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-gray-700 transition-all flex items-center gap-2"
                  >
                    <X size={16} />
                    {language === 'ar' ? 'إلغاء' : 'Annuler'}
                  </button>
                  <button
                    onClick={saveProfile}
                    disabled={loadingProfile}
                    className="bg-[#d2a679] text-[#1c1512] px-6 py-2 rounded-xl font-bold hover:bg-[#e2c275] transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save size={16} />
                    {language === 'ar' ? 'حفظ' : 'Sauvegarder'}
                  </button>
                </div>
              )}
            </div>

            {message && (
              <div className="p-4 mb-6 bg-green-500/10 border border-green-500/20 text-green-300 rounded-2xl text-xs font-serif italic animate-in zoom-in duration-300">
                {message}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Photo de profil */}
              <div className="text-center">
                <label className="block text-sm font-bold text-[#d2a679] mb-4">
                  {language === 'ar' ? 'الصورة الشخصية' : 'Photo de profil'}
                </label>
                <div className="relative inline-block">
                  <div className="w-32 h-32 rounded-full bg-[#3c2a21] border-2 border-[#d2a679]/30 flex items-center justify-center overflow-hidden">
                    {userProfile?.photo ? (
                      <img src={userProfile.photo} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User size={48} className="text-[#d2a679]" />
                    )}
                  </div>
                  {editingProfile && (
                    <label className="absolute bottom-0 right-0 bg-[#d2a679] p-2 rounded-full text-[#1c1512] cursor-pointer hover:bg-[#e2c275] transition-all">
                      <Camera size={16} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])}
                        disabled={uploadingPhoto}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Informations de base */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-[#d2a679] mb-2">
                    {language === 'ar' ? 'الاسم الكامل' : 'Nom complet'}
                  </label>
                  <input
                    type="text"
                    value={editingProfile ? profileForm.nom || '' : userProfile?.nom || ''}
                    onChange={(e) => setProfileForm({...profileForm, nom: e.target.value})}
                    disabled={!editingProfile}
                    className="w-full bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-xl px-4 py-3 text-[#f4ece3] disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#d2a679] mb-2">
                    {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                  </label>
                  <input
                    type="email"
                    value={userProfile?.email || ''}
                    disabled
                    className="w-full bg-[#3c2a21]/30 border border-[#d2a679]/10 rounded-xl px-4 py-3 text-[#d2a679]/50 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Localisation */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-[#d2a679] mb-2">
                    <MapPin size={16} className="inline mr-2" />
                    {language === 'ar' ? 'العنوان' : 'Adresse'}
                  </label>
                  <input
                    type="text"
                    value={editingProfile ? profileForm.adresse || '' : userProfile?.adresse || ''}
                    onChange={(e) => setProfileForm({...profileForm, adresse: e.target.value})}
                    disabled={!editingProfile}
                    placeholder={language === 'ar' ? 'أدخل عنوانك' : 'Entrez votre adresse'}
                    className="w-full bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-xl px-4 py-3 text-[#f4ece3] disabled:opacity-50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-[#d2a679] mb-2">
                      {language === 'ar' ? 'المدينة' : 'Ville'}
                    </label>
                    <input
                      type="text"
                      value={editingProfile ? profileForm.ville || '' : userProfile?.ville || ''}
                      onChange={(e) => setProfileForm({...profileForm, ville: e.target.value})}
                      disabled={!editingProfile}
                      className="w-full bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-xl px-4 py-3 text-[#f4ece3] disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#d2a679] mb-2">
                      {language === 'ar' ? 'البلد' : 'Pays'}
                    </label>
                    <input
                      type="text"
                      value={editingProfile ? profileForm.pays || '' : userProfile?.pays || ''}
                      onChange={(e) => setProfileForm({...profileForm, pays: e.target.value})}
                      disabled={!editingProfile}
                      className="w-full bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-xl px-4 py-3 text-[#f4ece3] disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              {/* Informations personnelles */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-[#d2a679] mb-2">
                    <Calendar size={16} className="inline mr-2" />
                    {language === 'ar' ? 'تاريخ الميلاد' : 'Date de naissance'}
                  </label>
                  <input
                    type="date"
                    value={editingProfile ? profileForm.dateNaissance?.split('T')[0] || '' : userProfile?.dateNaissance?.split('T')[0] || ''}
                    onChange={(e) => setProfileForm({...profileForm, dateNaissance: e.target.value})}
                    disabled={!editingProfile}
                    className="w-full bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-xl px-4 py-3 text-[#f4ece3] disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#d2a679] mb-2">
                    <Briefcase size={16} className="inline mr-2" />
                    {language === 'ar' ? 'المهنة' : 'Profession'}
                  </label>
                  <input
                    type="text"
                    value={editingProfile ? profileForm.profession || '' : userProfile?.profession || ''}
                    onChange={(e) => setProfileForm({...profileForm, profession: e.target.value})}
                    disabled={!editingProfile}
                    placeholder={language === 'ar' ? 'مثال: مهندس' : 'Ex: Ingénieur'}
                    className="w-full bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-xl px-4 py-3 text-[#f4ece3] disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Niveau académique et Bio */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-[#d2a679] mb-2">
                    <GraduationCap size={16} className="inline mr-2" />
                    {language === 'ar' ? 'المستوى الأكاديمي' : 'Niveau académique'}
                  </label>
                  <select
                    value={editingProfile ? profileForm.niveauAcademique || '' : userProfile?.niveauAcademique || ''}
                    onChange={(e) => setProfileForm({...profileForm, niveauAcademique: e.target.value})}
                    disabled={!editingProfile}
                    className="w-full bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-xl px-4 py-3 text-[#f4ece3] disabled:opacity-50"
                  >
                    <option value="">{language === 'ar' ? 'اختر المستوى' : 'Sélectionner'}</option>
                    <option value="Primaire">{language === 'ar' ? 'ابتدائي' : 'Primaire'}</option>
                    <option value="Secondaire">{language === 'ar' ? 'ثانوي' : 'Secondaire'}</option>
                    <option value="Licence">{language === 'ar' ? 'ليسانس' : 'Licence'}</option>
                    <option value="Master">{language === 'ar' ? 'ماستر' : 'Master'}</option>
                    <option value="Doctorat">{language === 'ar' ? 'دكتوراه' : 'Doctorat'}</option>
                    <option value="Autre">{language === 'ar' ? 'أخرى' : 'Autre'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#d2a679] mb-2">
                    <Heart size={16} className="inline mr-2" />
                    {language === 'ar' ? 'نبذة عني' : 'Bio'}
                  </label>
                  <textarea
                    value={editingProfile ? profileForm.bio || '' : userProfile?.bio || ''}
                    onChange={(e) => setProfileForm({...profileForm, bio: e.target.value})}
                    disabled={!editingProfile}
                    placeholder={language === 'ar' ? 'أخبرنا عن نفسك...' : 'Parlez-nous de vous...'}
                    maxLength={500}
                    rows={4}
                    className="w-full bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-xl px-4 py-3 text-[#f4ece3] disabled:opacity-50 resize-none"
                  />
                  <div className="text-xs text-[#d2a679]/40 mt-1">
                    {(profileForm.bio?.length || userProfile?.bio?.length || 0)}/500
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Onglet Mes Avis */}
      {activeTab === "reviews" && (
        <div className="max-w-6xl mx-auto">
          <div className="glass-card p-10 border-[#d2a679]/20 shadow-2xl">
            <h2 className={`text-3xl font-serif font-bold text-[#f4ece3] mb-8 flex items-center gap-4 ${language === 'ar' ? 'font-amiri text-4xl' : ''}`}>
              <Star size={32} className="text-[#d2a679]" />
              {language === 'ar' ? 'تقييماتي' : 'Mes Avis'}
            </h2>

            {message && (
              <div className="p-4 mb-6 bg-green-500/10 border border-green-500/20 text-green-300 rounded-2xl text-xs font-serif italic animate-in zoom-in duration-300">
                {message}
              </div>
            )}

            {loadingReviews ? (
              <div className="flex flex-col items-center py-12 gap-4">
                <Loader size={24} className="text-[#d2a679] animate-spin" />
                <p className="text-xs text-[#d2a679]/40 italic font-serif">
                  {language === 'ar' ? 'جاري التحميل...' : 'Chargement...'}
                </p>
              </div>
            ) : userReviews.length === 0 ? (
              <div className="text-center py-12">
                <StarIcon size={48} className="text-[#d2a679]/20 mx-auto mb-4" />
                <h3 className={`text-xl font-serif text-[#d2a679] mb-2 ${language === 'ar' ? 'font-amiri text-2xl' : ''}`}>
                  {language === 'ar' ? 'لا توجد تقييمات بعد' : 'Aucun avis pour le moment'}
                </h3>
                <p className="text-[#d2a679]/40 text-sm mb-6">
                  {language === 'ar' ? 'ابدأ بقراءة الكتب وشاركنا آراءك' : 'Commencez à lire des livres et partagez vos avis'}
                </p>
                <Link href="/books" className="bg-[#d2a679] text-[#1c1512] px-8 py-3 rounded-xl font-bold hover:bg-[#e2c275] transition-all inline-block">
                  {language === 'ar' ? 'استكشف الكتب' : 'Explorer les livres'}
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userReviews.map((review) => (
                  <div key={review._id} className="bg-[#1c1512]/40 border border-[#3c2a21] hover:border-[#d2a679]/30 rounded-xl p-6 transition-all">
                    <div className="flex gap-4 mb-4">
                      {review.couverture && (
                        <img src={review.couverture} alt={review.titre} className="w-16 h-24 object-cover rounded-lg" />
                      )}
                      <div className="flex-1">
                        <h4 className={`font-bold text-[#f4ece3] mb-1 ${language === 'ar' ? 'font-amiri' : ''}`}>
                          {review.titre}
                        </h4>
                        <p className="text-sm text-[#d2a679]/60 italic">{review.auteur}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={16}
                          className={star <= review.note ? "text-[#d2a679] fill-current" : "text-[#d2a679]/20"}
                        />
                      ))}
                      <span className="text-sm text-[#d2a679]/60 ml-2">
                        {review.note}/5
                      </span>
                    </div>
                    
                    <p className="text-sm text-[#d2a679]/80 mb-4 line-clamp-3">
                      {review.commentaire}
                    </p>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[#d2a679]/40">
                        {new Date(review.createdAt).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'fr-FR')}
                      </span>
                      <button
                        onClick={() => deleteReview(review._id)}
                        className="text-red-400/30 hover:text-red-400 p-2 transition-all hover:bg-red-400/5 rounded-full"
                        title={language === 'ar' ? 'حذف التقييم' : 'Supprimer l\'avis'}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
