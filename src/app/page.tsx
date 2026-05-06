"use client";

import { BookOpen, Sparkles, Coffee, Feather, ArrowRight, Library, Globe, Quote, Star, ScrollText, CheckCircle2, Search, BookMarked, UserPlus, Zap, Headphones, Play, Music, Clock, X, Volume2 } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";

export default function Home() {
  const { t, language, isRTL } = useLanguage();
  const [categoriesBooks, setCategoriesBooks] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [heroImageIdx, setHeroImageIdx] = useState(0);
  
  const [activeAudio, setActiveAudio] = useState<{id: string, title: string, url: string} | null>(null);

  const heroImages = [
    "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=2000", 
    "https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2000", 
    "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=2000", 
    "https://images.unsplash.com/photo-1532012197367-e43d0e53a8c7?q=80&w=2000"
  ];

  // UTILISATION DES URLS EXACTES FINALISÉES
  const audioEpisodesTeaser = [
    { 
      id: "track-1", title: "بين حانا ومانا راحت لحانا", 
      url: "https://soundcloud.com/alaraby_podcast/nqjh3cggsp06",
      duration: "06:35",
      img: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=400"
    },
    { 
      id: "track-2", title: "هذا الشبل من ذاك الأسد", 
      url: "https://soundcloud.com/alaraby_podcast/qft7ldehxuep",
      duration: "05:12",
      img: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=400"
    },
    { 
      id: "track-3", title: "النصيحة بجمل", 
      url: "https://soundcloud.com/alaraby_podcast/sets/gh8iqtexbldw",
      duration: "08:20",
      img: "https://images.unsplash.com/photo-1505664194779-8beaceb93744?q=80&w=400"
    }
  ];

  const homeContent = {
    fr: {
      heroTitle: <>L'Expérience Littéraire <br className="hidden md:block"/> <span className="text-gradient-gold italic font-light underline decoration-[#d2a679]/30">Réinventée</span></>,
      heroDesc: "Le Sanctuaire de BiblioIA fusionne l'intelligence artificielle et les archives mondiales pour créer un espace de lecture inégalé.",
      audioTitle: "L'Auditorium de la Sagesse",
      audioSeeMore: "اقرأ المزيد",
      promoMain: "Nouveau : L'IA analyse désormais vos émotions de lecture.",
      ctaPick: "Choisir un Livre",
      ctaJoin: "Créer un Compte",
      sections: {
        classics: "Classiques Immortels", philosophy: "Esprit & Sagesse", history: "Chroniques du Temps", science: "Futurs Imaginaires", art: "Art & Esthétique"
      }
    },
    ar: {
      heroTitle: <>تجربة القراءة <br className="hidden md:block"/> <span className="text-gradient-gold italic font-light font-amiri underline decoration-[#d2a679]/30">بمفهوم جديد</span></>,
      heroDesc: "يجمع صرح بيت الحكمة بين الذكاء الاصطناعي والأرشيفات العالمية لخلق فضاء قراءة لا مثيل له.",
      audioTitle: "محراب الحكايا الصوتية",
      audioSeeMore: "اقرأ المزيد",
      promoMain: "جديد: الذكاء الاصطناعي يحلل الآن مشاعرك أثناء القراءة.",
      ctaPick: "اختر كتاباً",
      ctaJoin: "أنشئ حساباً",
      sections: {
        classics: "كلاسيكيات خالدة", philosophy: "الفكر والحكمة", history: "كرونولوجيا الزمن", science: "خيال المستقبل", art: "الفن والجمال"
      }
    },
    en: {
      heroTitle: <>The Literary Experience <br className="hidden md:block"/> <span className="text-gradient-gold italic font-light underline decoration-[#d2a679]/30">Reimagined</span></>,
      heroDesc: "The BiblioIA Sanctuary merges artificial intelligence and global archives to create an unparalleled reading space.",
      audioTitle: "The Wisdom Auditorium",
      audioSeeMore: "اقرأ المزيد",
      promoMain: "New: AI now analyzes your reading emotions.",
      ctaPick: "Pick a Book",
      ctaJoin: "Join the Sanctuary",
      sections: {
        classics: "Immortal Classics", philosophy: "Mind & Wisdom", history: "Chronicles of Time", science: "Imagined Futures", art: "Art & Aesthetics"
      }
    }
  };

  const cur = homeContent[language] || homeContent.fr;

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroImageIdx((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      const cats = { classics: "classic_literature", philosophy: "philosophy", history: "history", science: "science_fiction", art: "art" };
      const results: Record<string, any[]> = {};
      try {
        await Promise.all(Object.entries(cats).map(async ([key, subject]) => {
          const res = await fetch(`https://openlibrary.org/subjects/${subject}.json?limit=15`);
          const data = await res.json();
          results[key] = (data.works || []).map((work: any) => ({
            key: work.key.replace("/works/", ""),
            title: work.title,
            cover: work.cover_id ? `https://covers.openlibrary.org/b/id/${work.cover_id}-M.jpg` : null,
            author: work.authors?.[0]?.name || "..."
          }));
        }));
        setCategoriesBooks(results);
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    fetchCategories();
  }, []);

  return (
    <div className="flex flex-col w-full overflow-hidden bg-[#1c1512]">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full h-screen flex items-center justify-center overflow-hidden">
        {heroImages.map((img, idx) => (
          <div key={idx} className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${heroImageIdx === idx ? 'opacity-50 scale-105' : 'opacity-0 scale-100'}`} style={{ backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.6)' }}></div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-[#15100d] via-transparent to-[#15100d]"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full border border-[#d2a679]/10 bg-white/5 mb-10 animate-in fade-in zoom-in duration-1000">
             <Zap size={14} className="text-[#d2a679]" />
             <span className="text-[10px] uppercase tracking-[0.5em] font-bold text-[#f4ece3]">{cur.promoMain}</span>
          </div>
          <h1 className={`text-6xl md:text-[120px] font-serif font-bold text-[#f4ece3] leading-[0.9] mb-12 tracking-tighter ${language === 'ar' ? 'font-amiri' : ''}`}>
            {cur.heroTitle}
          </h1>
          <p className="text-xl md:text-2xl text-[#d2a679]/50 font-light max-w-3xl mx-auto mb-20 leading-relaxed font-serif italic">{cur.heroDesc}</p>
          <div className="flex flex-col md:flex-row justify-center gap-8">
            <Link href="/register" className="group px-16 py-6 bg-[#f4ece3] text-[#1c1512] font-bold rounded-2xl hover:bg-white transition-all shadow-2xl hover:-translate-y-2 duration-500 uppercase tracking-[0.3em] text-xs relative overflow-hidden">
              <span className="relative z-10">{cur.ctaJoin}</span>
              <div className="absolute inset-0 bg-[#d2a679] translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
            </Link>
            <Link href="/books" className="px-16 py-6 border border-[#d2a679]/20 text-[#d2a679] font-bold rounded-2xl hover:bg-[#d2a679]/5 transition-all uppercase tracking-[0.3em] text-xs">{cur.ctaPick}</Link>
          </div>
        </div>
      </section>

      {/* 2. AUDIO STORIES SECTION (CARDS ONLY) */}
      <section className="w-full py-40 px-6 bg-[#15100d] relative overflow-hidden">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-20">
             <span className="text-[#d2a679] font-bold tracking-[0.6em] uppercase text-[10px] block mb-4">Audio Stories</span>
             <h2 className={`text-5xl md:text-8xl font-serif font-bold text-[#f4ece3] leading-tight mb-8 ${language === 'ar' ? 'font-amiri' : ''}`}>
               {cur.audioTitle}
             </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 max-w-2xl mx-auto">
            {audioEpisodesTeaser.map((ep) => (
              <div 
                key={ep.id} 
                className={`group glass-card p-6 border border-white/5 hover:border-[#d2a679]/40 transition-all duration-500 flex items-center gap-8 ${isRTL ? 'flex-row-reverse text-right' : 'text-left'}`}
              >
                <button 
                  onClick={() => setActiveAudio({ id: ep.id, title: ep.title, url: ep.url })}
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#d2a679] text-[#1c1512] flex items-center justify-center hover:scale-110 transition-all shadow-2xl shrink-0"
                >
                   <Play size={28} fill="currentColor" />
                </button>
                
                <div className="flex-1 min-w-0">
                  <h4 className={`text-[#f4ece3] font-serif font-bold text-xl md:text-3xl mb-2 line-clamp-1 ${language === 'ar' ? 'font-amiri text-4xl' : ''}`}>{ep.title}</h4>
                  <div className={`flex items-center gap-3 text-xs text-[#d2a679]/50 uppercase tracking-widest ${isRTL ? 'flex-row-reverse' : ''}`}>
                     <Clock size={14} /> {ep.duration}
                  </div>
                </div>

                <div className="w-24 h-24 rounded-[2rem] overflow-hidden shrink-0 border border-white/10 group-hover:scale-105 transition-transform duration-500 hidden sm:block shadow-2xl">
                  <img src={ep.img} alt={ep.title} className="w-full h-full object-cover" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-20 text-center">
            <Link href="/auditorium" className="group inline-flex items-center gap-4 px-12 py-5 border border-[#d2a679]/30 text-[#d2a679] rounded-2xl hover:bg-[#d2a679] hover:text-[#1c1512] transition-all duration-500 uppercase tracking-widest text-[10px] font-bold">
               {cur.audioSeeMore} <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. CATEGORY SECTIONS */}
      {Object.entries(cur.sections).map(([id, title], idx) => (
        <section key={id} className={`w-full py-32 ${idx % 2 === 0 ? 'bg-[#1c1512]' : 'bg-[#15100d]'}`}>
          <div className="max-w-7xl mx-auto px-6 mb-16 flex flex-col md:flex-row justify-between items-end gap-6">
            <div className="space-y-4">
              <span className="text-[#8b4513] text-[10px] uppercase tracking-[0.6em] font-black block">Collection 0{idx+1}</span>
              <h2 className={`text-4xl md:text-7xl font-serif font-bold text-[#f4ece3] tracking-tight ${language === 'ar' ? 'font-amiri' : ''}`}>{title}</h2>
            </div>
            <Link href="/books" className="group text-[#d2a679] text-xs font-bold uppercase tracking-[0.3em] flex items-center gap-3 hover:text-white transition-all">
               {language === 'ar' ? 'اكتشف الكل' : 'Explorer la collection'} <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>
          <div className="relative overflow-hidden group">
            <div className={`flex w-[250%] animate-scroll group-hover:pause ${isRTL ? 'flex-row-reverse' : ''}`} style={{ animationDuration: `${40 + idx * 10}s` }}>
              {loading ? ( Array(12).fill(0).map((_, i) => <div key={i} className="w-64 h-96 bg-white/5 rounded-3xl mx-6 animate-pulse"></div>) ) : (
                [...(categoriesBooks[id] || []), ...(categoriesBooks[id] || [])].map((book, i) => (
                  <Link href={`/books/${book.key}`} key={i} className="w-64 md:w-80 shrink-0 mx-6 group/item relative">
                    <div className="relative h-[450px] rounded-[2.5rem] overflow-hidden border border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-1000 group-hover/item:scale-[1.03] group-hover/item:border-[#d2a679]/40">
                      {book.cover ? ( <img src={book.cover} alt={book.title} className="w-full h-full object-cover grayscale group-hover/item:grayscale-0 transition-all duration-1000" /> ) : (
                        <div className="w-full h-full bg-[#2b1f1a] flex items-center justify-center p-10 text-center">
                           <span className="text-xs font-serif text-[#d2a679] uppercase tracking-widest leading-loose opacity-50">{book.title}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#15100d] via-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-700 flex flex-col justify-end p-10">
                         <div className="translate-y-10 group-hover/item:translate-y-0 transition-transform duration-700">
                           <p className="text-[#f4ece3] font-serif text-xl font-bold mb-2 line-clamp-2">{book.title}</p>
                           <p className="text-[#d2a679] text-[10px] uppercase tracking-[0.2em] font-bold">{book.author}</p>
                         </div>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </section>
      ))}

      {/* 5. FLOATING MINI-PLAYER (ULTRA STABLE) */}
      {activeAudio && (
        <div key={activeAudio.id} className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[95vw] md:w-[700px] z-50 animate-in slide-in-from-bottom-20 duration-700">
           <div className="bg-[#1c1512]/98 backdrop-blur-3xl border-2 border-[#d2a679]/40 rounded-[2.5rem] p-5 shadow-[0_40px_100px_rgba(0,0,0,0.9)] flex items-center gap-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-[#d2a679]/20">
                 <div className="h-full bg-[#d2a679] animate-progress shadow-[0_0_15px_#d2a679]"></div>
              </div>

              <div className="hidden sm:flex w-20 h-20 bg-[#3c2a21] border border-[#d2a679]/30 rounded-[1.5rem] items-center justify-center text-[#d2a679] shadow-2xl shrink-0">
                 <Headphones size={32} className="animate-pulse" />
              </div>

              <div className="flex-1 min-w-0">
                 <p className="text-[10px] text-[#d2a679] uppercase font-black tracking-[0.5em] mb-2">{language === 'ar' ? 'جاري الاستماع الآن' : 'Lecture en cours'}</p>
                 <h4 className={`text-[#f4ece3] font-serif font-bold text-lg truncate ${language === 'ar' ? 'font-amiri text-2xl' : ''}`}>{activeAudio.title}</h4>
              </div>

              <div className="relative w-48 h-20 rounded-2xl overflow-hidden bg-black/40 border border-white/10">
                <iframe 
                  width="100%" 
                  height="100%" 
                  scrolling="no" 
                  frameBorder="no" 
                  allow="autoplay" 
                  src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(activeAudio.url)}&color=%23d2a679&auto_play=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false`}
                  className="relative z-10"
                ></iframe>
              </div>

              <button 
                onClick={() => setActiveAudio(null)}
                className="w-12 h-12 rounded-full bg-white/5 text-[#d2a679] flex items-center justify-center hover:bg-red-500/20 hover:text-red-400 transition-all shrink-0 border border-white/10"
              >
                 <X size={24} />
              </button>
           </div>
        </div>
      )}

      {/* FINAL CTA */}
      <section className="w-full py-60 bg-[#15100d] flex flex-col items-center text-center px-6">
         <div className="w-32 h-px bg-[#d2a679]/30 mb-20"></div>
         <h2 className={`text-5xl md:text-[100px] font-serif font-bold text-[#f4ece3] leading-[0.9] mb-20 tracking-tighter ${language === 'ar' ? 'font-amiri' : ''}`}>
           {language === 'ar' ? 'ابدأ رحلة المعرفة' : 'Commence ton Voyage'}
         </h2>
         <Link href="/register" className="px-24 py-8 bg-[#d2a679] text-[#1c1512] font-bold rounded-3xl hover:bg-[#f4ece3] transition-all shadow-[0_20px_80px_rgba(210,166,121,0.2)] hover:-translate-y-2 duration-500 uppercase tracking-[0.5em] text-xs">
            {language === 'ar' ? 'انضم الآن' : 'Devenir Membre'}
         </Link>
      </section>
    </div>
  );
}
