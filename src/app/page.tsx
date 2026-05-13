"use client";

import { BookOpen, Sparkles, Coffee, Feather, ArrowRight, Library, Globe, Quote, Star, ScrollText, CheckCircle2, Search, BookMarked, UserPlus, Zap, Headphones, Play, Music, Clock, X, Volume2 } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";
import SearchBar from "@/components/SearchBar";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Home() {
  const { t, language, isRTL } = useLanguage();
  const [categoriesBooks, setCategoriesBooks] = useState<Record<string, any[]>>({});
  const [exclusiveBooks, setExclusiveBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroImageIdx, setHeroImageIdx] = useState(0);
  const [carouselReady, setCarouselReady] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  const shuffle = <T,>(arr: T[]) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const useInView = () => {
    const ref = useRef<HTMLDivElement | null>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            setInView(true);
            obs.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      obs.observe(el);
      return () => obs.disconnect();
    }, []);

    return { ref, inView };
  };

  const Reveal = ({ children, className = "" }: { children: ReactNode; className?: string }) => {
    const { ref, inView } = useInView();
    return (
      <div
        ref={ref}
        className={`${inView ? "reveal-up" : "opacity-0 translate-y-4 blur-sm"} transition-all duration-700 ${className}`}
      >
        {children}
      </div>
    );
  };

  // Initial books for faster loading - DIFFERENT FOR EACH CATEGORY (matching /books categories)
  const initialBooks: Record<string, any[]> = {
    classic_literature: [
      { id: "OL3593177W", title: "Pride and Prejudice", author: "Jane Austen", cover: "https://covers.openlibrary.org/b/id/8225623-M.jpg", popularity: 999999 },
      { id: "OL243639W", title: "Nineteen Eighty-Four", author: "George Orwell", cover: "https://covers.openlibrary.org/b/id/7222264-M.jpg", popularity: 999999 },
      { id: "OL33885W", title: "The Great Gatsby", author: "F. Scott Fitzgerald", cover: "https://covers.openlibrary.org/b/id/8227083-M.jpg", popularity: 999999 },
      { id: "OL27278W", title: "To Kill a Mockingbird", author: "Harper Lee", cover: "https://covers.openlibrary.org/b/id/8441631-M.jpg", popularity: 999999 }
    ],
    philosophy: [
      { id: "OL27423W", title: "The Republic", author: "Plato", cover: "https://covers.openlibrary.org/b/id/7338636-M.jpg", popularity: 999999 },
      { id: "OL131366W", title: "Meditations", author: "Marcus Aurelius", cover: "https://covers.openlibrary.org/b/id/4088317-M.jpg", popularity: 999999 },
      { id: "OL267756W", title: "The Catcher in the Rye", author: "J.D. Salinger", cover: "https://covers.openlibrary.org/b/id/8225616-M.jpg", popularity: 999999 },
      { id: "OL27448W", title: "Beyond Good and Evil", author: "Friedrich Nietzsche", cover: "https://covers.openlibrary.org/b/id/3134987-M.jpg", popularity: 999999 }
    ],
    history: [
      { id: "OL71944W", title: "The History of the Peloponnesian War", author: "Thucydides", cover: "https://covers.openlibrary.org/b/id/6939871-M.jpg", popularity: 999999 },
      { id: "OL24286W", title: "The Rise and Fall of the Third Reich", author: "William L. Shirer", cover: "https://covers.openlibrary.org/b/id/5859700-M.jpg", popularity: 999999 },
      { id: "OL73500W", title: "A People's History of the United States", author: "Howard Zinn", cover: "https://covers.openlibrary.org/b/id/1351456-M.jpg", popularity: 999999 },
      { id: "OL3188777W", title: "Sapiens", author: "Yuval Noah Harari", cover: "https://covers.openlibrary.org/b/id/34567890-M.jpg", popularity: 999999 }
    ],
    science: [
      { id: "OL1792866W", title: "A Brief History of Time", author: "Stephen Hawking", cover: "https://covers.openlibrary.org/b/id/5798765-M.jpg", popularity: 999999 },
      { id: "OL3302886W", title: "The Origin of Species", author: "Charles Darwin", cover: "https://covers.openlibrary.org/b/id/6789123-M.jpg", popularity: 999999 },
      { id: "OL2678964W", title: "Cosmos", author: "Carl Sagan", cover: "https://covers.openlibrary.org/b/id/7890123-M.jpg", popularity: 999999 },
      { id: "OL3456789W", title: "The Selfish Gene", author: "Richard Dawkins", cover: "https://covers.openlibrary.org/b/id/8901234-M.jpg", popularity: 999999 }
    ],
    poetry: [
      { id: "OL152091W", title: "Leaves of Grass", author: "Walt Whitman", cover: "https://covers.openlibrary.org/b/id/8231999-M.jpg", popularity: 999999 },
      { id: "OL468431W", title: "The Raven", author: "Edgar Allan Poe", cover: "https://covers.openlibrary.org/b/id/8231851-M.jpg", popularity: 999999 },
      { id: "OL54120W", title: "Les Fleurs du mal", author: "Charles Baudelaire", cover: "https://covers.openlibrary.org/b/id/8231863-M.jpg", popularity: 999999 },
      { id: "OL262758W", title: "The Divine Comedy", author: "Dante Alighieri", cover: "https://covers.openlibrary.org/b/id/8231874-M.jpg", popularity: 999999 }
    ],
    art: [
      { id: "OL567890W", title: "The Story of Art", author: "E.H. Gombrich", cover: "https://covers.openlibrary.org/b/id/2345678-M.jpg", popularity: 999999 },
      { id: "OL678901W", title: "Ways of Seeing", author: "John Berger", cover: "https://covers.openlibrary.org/b/id/3456789-M.jpg", popularity: 999999 },
      { id: "OL789012W", title: "The Art Book", author: "Phaidon Press", cover: "https://covers.openlibrary.org/b/id/4567890-M.jpg", popularity: 999999 },
      { id: "OL890123W", title: "The Letters of Vincent van Gogh", author: "Vincent van Gogh", cover: "https://covers.openlibrary.org/b/id/5678901-M.jpg", popularity: 999999 }
    ],
    biography: [
      { id: "OL82909W", title: "The Diary of a Young Girl", author: "Anne Frank", cover: "https://covers.openlibrary.org/b/id/8231672-M.jpg", popularity: 999999 },
      { id: "OL27258W", title: "Long Walk to Freedom", author: "Nelson Mandela", cover: "https://covers.openlibrary.org/b/id/8231688-M.jpg", popularity: 999999 },
      { id: "OL276985W", title: "Steve Jobs", author: "Walter Isaacson", cover: "https://covers.openlibrary.org/b/id/8231701-M.jpg", popularity: 999999 },
      { id: "OL262376W", title: "The Autobiography of Malcolm X", author: "Malcolm X", cover: "https://covers.openlibrary.org/b/id/8231715-M.jpg", popularity: 999999 }
    ],
    manga: [
      { id: "OL1727082W", title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", cover: "https://covers.openlibrary.org/b/id/8225611-M.jpg", popularity: 999999 },
      { id: "OL274678W", title: "Naruto", author: "Masashi Kishimoto", cover: "https://covers.openlibrary.org/b/id/9012345-M.jpg", popularity: 999999 },
      { id: "OL345678W", title: "One Piece", author: "Eiichiro Oda", cover: "https://covers.openlibrary.org/b/id/0123456-M.jpg", popularity: 999999 },
      { id: "OL456789W", title: "Attack on Titan", author: "Hajime Isayama", cover: "https://covers.openlibrary.org/b/id/1234567-M.jpg", popularity: 999999 }
    ],
    comics: [
      { id: "OL82563W", title: "The Adventures of Tintin", author: "Hergé", cover: "https://covers.openlibrary.org/b/id/8231402-M.jpg", popularity: 999999 },
      { id: "OL82591W", title: "Asterix", author: "René Goscinny", cover: "https://covers.openlibrary.org/b/id/8231414-M.jpg", popularity: 999999 },
      { id: "OL27173W", title: "Batman", author: "Bob Kane", cover: "https://covers.openlibrary.org/b/id/8231426-M.jpg", popularity: 999999 },
      { id: "OL26149W", title: "Spider-Man", author: "Stan Lee", cover: "https://covers.openlibrary.org/b/id/8231437-M.jpg", popularity: 999999 }
    ]
  };
  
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
      id: "track-1",
      title: "هدا الشبل من داك الاسد",
      url: "https://soundcloud.com/alaraby_podcast/qft7ldehxuep?in=alaraby_podcast/sets/gh8iqtexbldw",
      duration: "05:12",
      img: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=400"
    },
    {
      id: "track-2",
      title: "ومن الحب ما قتل",
      url: "https://soundcloud.com/alaraby_podcast/4eqalaxumy1b?in=alaraby_podcast/sets/gh8iqtexbldw",
      duration: "06:35",
      img: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=400"
    },
    {
      id: "track-3",
      title: "الحكاية فيها إن",
      url: "https://soundcloud.com/alaraby_podcast/po1p8xv3zppj?in=alaraby_podcast/sets/gh8iqtexbldw",
      duration: "08:20",
      img: "https://images.unsplash.com/photo-1505664194779-8beaceb93744?q=80&w=400"
    },
    {
      id: "track-5",
      title: "سبق السيف العذل",
      url: "https://soundcloud.com/alaraby_podcast/rpsbd5dp8vpi?in=alaraby_podcast/sets/gh8iqtexbldw",
      duration: "05:05",
      img: "https://images.unsplash.com/photo-1532012197367-e43d0e53a8c7?q=80&w=400"
    },
    {
      id: "track-6",
      title: "عادت حليمة لعادتها القديمة",
      url: "https://soundcloud.com/alaraby_podcast/hfgsl55p3lk3?in=alaraby_podcast/sets/gh8iqtexbldw",
      duration: "05:40",
      img: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=400"
    }
  ];

  const homeContent = {
    fr: {
      heroTitle: (
        <>
          <span className="text-white block">L'Expérience Littéraire</span>
          <span className="text-gradient-gold italic font-light underline decoration-[#d2a679]/30">Réinventée</span>
        </>
      ),
      heroDesc: "Le Sanctuaire de BiblioIA fusionne l'intelligence artificielle et les archives mondiales pour créer un espace de lecture inégalé.",
      audioTitle: "L'Auditorium de la Sagesse",
      audioSeeMore: "Voir plus",
      promoMain: "Nouveau : L'IA analyse désormais vos émotions de lecture.",
      ctaPick: "Choisir un Livre",
      ctaJoin: "Créer un Compte",
      sections: {
        classic_literature: "Classiques Littéraires",
        philosophy: "Philosophie & Pensée",
        history: "Histoire du Monde",
        science: "Sciences & Nature",
        poetry: "Poésie & Vers",
        art: "Arts & Design",
        biography: "Biographies",
        manga: "Mangas Populaires",
        comics: "Comics & BD"
      }
    },
    ar: {
      heroTitle: (
        <>
          <span className="text-white block">تجربة القراءة</span>
          <span className="text-gradient-gold font-arabic underline decoration-[#d2a679]/30">بمفهوم جديد</span>
        </>
      ),
      heroDesc: "يجمع صرح بيت الحكمة بين الذكاء الاصطناعي والأرشيفات العالمية لخلق فضاء قراءة لا مثيل له.",
      audioTitle: "محراب الحكايا الصوتية",
      audioSeeMore: "عرض المزيد",
      promoMain: "جديد: الذكاء الاصطناعي يحلل الآن مشاعرك أثناء القراءة.",
      ctaPick: "اختر كتاباً",
      ctaJoin: "انضم إلى الصرح",
      sections: {
        classic_literature: "الكلاسيكيات الأدبية",
        philosophy: "الفلسفة والتفكير",
        history: "تاريخ العالم",
        science: "العلوم والطبيعة",
        poetry: "الشعر والآيات",
        art: "الفنون والتصميم",
        biography: "السير الذاتية",
        manga: "المانجا الشائعة",
        comics: "القصص المصورة"
      }
    },
    en: {
      heroTitle: (
        <>
          <span className="text-white block">The Literary Experience</span>
          <span className="text-gradient-gold italic font-light underline decoration-[#d2a679]/30">Reimagined</span>
        </>
      ),
      heroDesc: "The BiblioIA Sanctuary merges artificial intelligence and global archives to create an unparalleled reading space.",
      audioTitle: "The Wisdom Auditorium",
      audioSeeMore: "See more",
      promoMain: "New: AI now analyzes your reading emotions.",
      ctaPick: "Pick a Book",
      ctaJoin: "Join the Sanctuary",
      sections: {
        classic_literature: "Literary Classics",
        philosophy: "Philosophy & Thought",
        history: "World History",
        science: "Science & Nature",
        poetry: "Poetry & Verses",
        art: "Arts & Design",
        biography: "Biographies",
        manga: "Popular Mangas",
        comics: "Comics & Graphic Novels"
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
    let cancelled = false;
    const CACHE_KEY = "home_categories_v2";

    const categoryKeys = Object.keys(homeContent.fr.sections);

    const sanitizeData = (data: Record<string, any[]> | null) => {
      const out: Record<string, any[]> = {};
      categoryKeys.forEach((k) => {
        const fromData = Array.isArray((data as any)?.[k]) ? (data as any)[k] : null;
        const base = (fromData && fromData.length > 0) ? fromData : (initialBooks[k] || []);
        out[k] = shuffle(base);
      });
      return out;
    };

    const tryLoadCache = () => {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return null;
        return parsed as Record<string, any[]>;
      } catch {
        return null;
      }
    };

    const saveCache = (data: Record<string, any[]>) => {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {
        // ignore
      }
    };

    const normalizeWork = (w: any) => {
      const id = (w?.key || "").replace("/works/", "");
      const title = w?.title || "";
      const author = w?.authors?.[0]?.name || "Auteur inconnu";
      const coverId = w?.cover_id || w?.cover_i;
      const cover = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null;
      const popularity = w?.edition_count || w?.editionCount || 0;
      return { id, title, author, cover, popularity };
    };

    const fetchSubject = async (subject: string) => {
      const url = `https://openlibrary.org/subjects/${encodeURIComponent(subject)}.json?limit=18`;
      const res = await fetch(`/api/proxy?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      const works = Array.isArray(data?.works) ? data.works : [];
      return works.map(normalizeWork).filter((b: any) => b.id && b.title).slice(0, 8);
    };

    const fetchCategoriesOnce = async () => {
      const subjects: Record<string, string> = {
        classic_literature: "classic_literature",
        philosophy: "philosophy",
        history: "history",
        science: "science",
        poetry: "poetry",
        art: "art",
        biography: "biography",
        manga: "manga",
        comics: "comics",
      };

      const entries = await Promise.all(
        Object.entries(subjects).map(async ([key, subject]) => {
          try {
            const books = await fetchSubject(subject);
            return [key, books] as const;
          } catch {
            return [key, initialBooks[key] || []] as const;
          }
        })
      );

      const results: Record<string, any[]> = Object.fromEntries(entries);
      return results;
    };

    const fetchFeatured = async () => {
      const res = await fetch("/api/home/featured");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return null;
      return (data as any)?.featured as Record<string, any[]>;
    };

    const fetchExclusive = async () => {
      const res = await fetch("/api/home/exclusive");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return null;
      return (data as any)?.books as any[];
    };

    const run = async () => {
      const cached = tryLoadCache();
      // 1) Always render immediately (no jumps) and start animation once.
      if (!cancelled) {
        setCategoriesBooks(sanitizeData(cached));
      }
      if (!cancelled) {
        setLoading(false);
        setCarouselReady(true);
      }

      // 1.5) Apply admin-selected featured books (per category) if available.
      try {
        const featured = await fetchFeatured();
        if (cancelled || !featured) return;

        setCategoriesBooks((prev) => {
          const merged: Record<string, any[]> = { ...prev };
          categoryKeys.forEach((k) => {
            const fromFeatured = Array.isArray((featured as any)[k]) ? (featured as any)[k] : null;
            if (fromFeatured && fromFeatured.length > 0) merged[k] = fromFeatured;
          });
          saveCache(merged);
          return merged;
        });
      } catch {
        // ignore
      }

      // 1.75) Load admin-selected exclusive collection books.
      try {
        const exclusive = await fetchExclusive();
        if (!cancelled && exclusive && exclusive.length > 0) {
          setExclusiveBooks(exclusive);
        }
      } catch {
        // ignore
      }

      // 2) Warm the cache in background WITHOUT swapping live UI state.
      try {
        const results = await fetchCategoriesOnce();
        if (cancelled) return;
        saveCache(results);
      } catch (e) {
        if (cancelled) return;
        console.error("Home fetch error:", e);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col w-full overflow-hidden bg-[#2a1f1a] relative">
      <div className="pointer-events-none absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(210,166,121,0.35),transparent_60%)] blur-3xl opacity-40"></div>
      <div className="pointer-events-none absolute top-[35%] -right-56 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle_at_40%_40%,rgba(226,194,117,0.25),transparent_60%)] blur-3xl opacity-40"></div>
      <div className="pointer-events-none absolute bottom-[-280px] left-1/2 -translate-x-1/2 w-[820px] h-[820px] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(210,166,121,0.18),transparent_60%)] blur-3xl opacity-40"></div>
      <div className="pointer-events-none absolute inset-0 fx-noise"></div>
      
      {/* 1. MODERN HERO SECTION - VISAGE DU SITE */}
      <section className="relative min-h-[80vh] flex flex-col items-center justify-center overflow-hidden pt-20 pb-16 md:pt-24">
        {/* Animated background with glow and zoom */}
        <div className="absolute inset-0 bg-[#1c1512]">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,#d2a679_0%,transparent_60%)] opacity-20 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_80%,#e2c275_0%,transparent_50%)] opacity-15 animate-pulse" style={{animationDelay: '2s'}}></div>
          
          {/* Background images with smooth zoom */}
          {heroImages.map((img, idx) => (
            <img 
              key={idx} 
              src={img} 
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-[3000ms] ease-in-out ${heroImageIdx === idx ? 'opacity-20 scale-110' : 'opacity-0 scale-100'}`} 
              alt="hero"
              style={{ animation: idx === heroImageIdx ? 'zoomPulse 20s ease-in-out infinite' : 'none' }}
            />
          ))}

          <div className="absolute inset-0 fx-scanlines opacity-30"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto flex flex-col items-center">
          {/* Modern title with balanced scale */}
          <h1 className={`font-serif font-black leading-tight md:leading-[1.1] mb-6 tracking-tighter drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)] animate-in fade-in duration-1000 ${language === 'ar' ? 'font-arabic px-2 text-4xl sm:text-6xl md:text-7xl' : 'text-3xl sm:text-5xl md:text-6xl'}`}>
            {cur.heroTitle}
          </h1>
          
          {/* Subtitle */}
          <p className="text-sm md:text-lg text-[#f8f5f0]/80 font-light max-w-2xl mx-auto mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
            {cur.heroDesc}
          </p>

          {/* Enhanced Search Bar Wrapper */}
          <div className="w-full max-w-xl mx-auto mb-10 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-400 drop-shadow-2xl">
            <SearchBar />
          </div>

          {/* Single CTA button */}
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-600">
            <Link href="/books" className="group inline-flex items-center gap-4 px-8 md:px-12 py-4 md:py-5 bg-gradient-to-r from-[#d2a679] to-[#e2c275] text-[#1c1512] font-black rounded-2xl hover:shadow-[0_20px_50px_rgba(210,166,121,0.3)] transition-all duration-500 transform hover:-translate-y-1 fx-glow-gold text-xs md:text-base uppercase tracking-widest">
              {language === 'ar' ? 'ابدأ الاستكشاف' : 'Explorer la Bibliothèque'}
              <ArrowRight size={20} className={`${isRTL ? 'rotate-180 group-hover:-translate-x-2' : 'group-hover:translate-x-2'} transition-transform duration-300`} />
            </Link>
          </div>
        </div>

        {/* Modern scroll indicator - smaller on mobile */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce hidden md:block">
          <div className="flex flex-col items-center gap-2">
            <span className="text-[#d2a679]/40 text-[10px] uppercase tracking-wider">
              {language === 'ar' ? 'استمر للأسفل' : 'Défiler'}
            </span>
            <div className="w-5 h-8 border border-[#d2a679]/30 rounded-full flex justify-center p-1.5">
              <div className="w-1 h-1.5 bg-[#d2a679]/60 rounded-full"></div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COLLECTION EXCLUSIVE - LIVRES REELS */}
      <section className="w-full py-10 md:py-20 px-4 md:px-6 bg-gradient-to-br from-[#2a1f1a] via-[#231a16] to-[#1f1814] relative overflow-hidden bg-pattern-gold-swirl">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 md:mb-10">
            <div className="inline-flex items-center gap-2 md:gap-3 px-3 py-1.5 md:px-4 md:py-2 bg-gradient-to-r from-[#d2a679]/20 to-[#e2c275]/20 border border-[#d2a679]/30 rounded-full mb-4 md:mb-6">
              <Star size={14} className="text-[#d2a679]" />
              <span className="text-[#d2a679] text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em]">Collection Exclusive</span>
            </div>

            <Reveal className="mb-4 md:mb-6">
              <h2 className={`text-2xl md:text-6xl font-serif font-bold text-[#f8f5f0] leading-tight ${language === 'ar' ? 'font-amiri' : ''}`}>
                {language === 'ar' ? 'مجموعتنا المميزة' : 'Notre Collection Exclusive'}
              </h2>
            </Reveal>
            
            <p className="text-[#d2a679]/80 text-sm md:text-xl font-serif leading-relaxed max-w-3xl mx-auto">
              {language === 'ar' ? 
                'أعمال أدبية نادرة ومختارة بعناية لتجربة قراءة فريدة' : 
                'Des œuvres littéraires rares et soigneusement sélectionnées pour une expérience de lecture unique'
              }
            </p>
          </div>

          {/* Featured Books Grid - 2x2 on Mobile */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 mb-8 md:mb-10">
            {(
              exclusiveBooks.length > 0
                ? exclusiveBooks
                : [
                    { id: "OL3593177W", title: "Pride and Prejudice", author: "Jane Austen", cover: "https://covers.openlibrary.org/b/id/8225623-M.jpg", category: "Classiques", rating: 4.8 },
                    { id: "OL27423W", title: "The Republic", author: "Plato", cover: "https://covers.openlibrary.org/b/id/7338636-M.jpg", category: "Philosophie", rating: 4.7 },
                    { id: "OL1792866W", title: "A Brief History of Time", author: "Stephen Hawking", cover: "https://covers.openlibrary.org/b/id/5798765-M.jpg", category: "Science", rating: 4.9 },
                    { id: "OL1727082W", title: "Harry Potter", author: "J.K. Rowling", cover: "https://covers.openlibrary.org/b/id/8225611-M.jpg", category: "Fantasy", rating: 4.8 }
                  ]
            ).map((book, idx) => (
              <div
                key={idx}
                className="group relative cursor-pointer"
                onClick={(e) => {
                  const bookId = (book as any)?.id;
                  if (!bookId) return;
                  e.preventDefault();
                  if (!session) {
                    router.push(`/login?callbackUrl=${encodeURIComponent(`/books/${bookId}`)}`);
                  } else {
                    router.push(`/books/${bookId}`);
                  }
                }}
              >
                <div className="relative h-56 md:h-80 rounded-xl md:rounded-2xl overflow-hidden shadow-2xl transform hover:scale-105 transition-all duration-500">
                  <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                  
                  {/* Badge */}
                  <div className="absolute top-2 left-2 md:top-4 md:left-4 bg-[#d2a679] text-[#1c1512] px-2 py-0.5 md:px-3 md:py-1 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest">
                    {book.category}
                  </div>
                  
                  {/* Rating */}
                  <div className="absolute top-2 right-2 md:top-4 md:right-4 flex items-center gap-1 bg-black/50 px-1.5 py-0.5 rounded-full">
                    <Star size={10} className="text-yellow-400 fill-current" />
                    <span className="text-white text-[10px] font-bold">{book.rating}</span>
                  </div>
                  
                  {/* Title on hover */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden md:block">
                    <h3 className="text-white font-bold text-sm mb-1">{book.title}</h3>
                    <p className="text-white/80 text-[10px]">{book.author}</p>
                  </div>
                </div>
                
                <div className="mt-3 text-center">
                  <h3 className="text-[#f8f5f0] font-bold text-xs md:text-lg mb-1 truncate">{book.title}</h3>
                  <p className="text-[#d2a679]/60 text-[10px] md:text-sm truncate">{book.author}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="text-center">
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/books" className="w-full sm:w-auto group px-8 py-3.5 bg-gradient-to-r from-[#d2a679] to-[#e2c275] text-[#1c1512] font-bold rounded-xl hover:shadow-2xl transition-all duration-500 flex items-center justify-center gap-3 text-sm">
                <BookOpen size={16} />
                {language === 'ar' ? 'اكتشف المزيد' : 'Découvrir Plus'}
                <ArrowRight size={16} className={`${isRTL ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'} transition-transform`} />
              </Link>
              <Link href="/register" className="w-full sm:w-auto px-8 py-3.5 glass-light border-2 border-[#d2a679]/30 text-[#d2a679] font-bold rounded-xl hover:bg-[#d2a679]/10 transition-all flex items-center justify-center gap-3 text-sm">
                <UserPlus size={16} />
                {language === 'ar' ? 'انضم الآن' : 'Rejoindre'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INSPIRATIONAL QUOTE SECTION - Compact */}
      <section className="w-full py-3 md:py-5 px-4 bg-gradient-to-r from-[#d2a679]/5 to-[#e2c275]/5 relative overflow-hidden">
        <div className="max-w-5xl mx-auto">
          <div className="glass-card border border-white/10 px-4 md:px-6 py-3 md:py-4">
            <div className="flex items-center gap-3 md:gap-5">
              {/* Photo de Marcel Proust — hidden on mobile */}
              <div className="hidden md:block w-16 shrink-0">
                <div className="relative aspect-square rounded-xl overflow-hidden border border-[#d2a679]/20">
                  <img
                    src="/images/proust.png"
                    alt="Marcel Proust"
                    className="w-full h-full object-cover sepia-[0.3]"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="absolute inset-0 hidden items-center justify-center bg-[#d2a679]/10">
                    <span className="text-[#d2a679] font-serif font-bold text-lg">MP</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 min-w-0 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                  <Quote size={16} className="text-[#d2a679]/35" />
                  <cite className="text-[#d2a679]/60 font-serif text-[11px]">
                    {language === 'ar' ? 'مارسيل بروست' : 'Marcel Proust'}
                  </cite>
                </div>
                <blockquote className={`text-sm md:text-lg font-serif font-bold text-[#f8f5f0] leading-snug ${language === 'ar' ? 'font-amiri' : ''}`}>
                  {language === 'ar' ?
                    '"الكتاب هو نافذة تطل من خلالها على العالم"' :
                    '"Un livre est une fenêtre par laquelle on s\'évade"'
                  }
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AUDIO STORIES SECTION - MODERN */}
      <section className="w-full py-10 md:py-24 px-4 md:px-6 bg-gradient-to-br from-[#231a16] to-[#2a1f1a] relative overflow-hidden bg-pattern-mesh">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
             <span className="text-[#d2a679] font-bold tracking-[0.4em] md:tracking-[0.6em] uppercase text-[8px] md:text-[10px] block mb-4">Audio Stories</span>

             <Reveal className="mb-4 md:mb-6">
               <h2 className={`text-2xl md:text-5xl font-serif font-bold text-[#f8f5f0] leading-tight ${language === 'ar' ? 'font-amiri' : ''}`}>{cur.audioTitle}</h2>
             </Reveal>
             <p className="text-[#d2a679]/70 text-sm md:text-lg max-w-2xl mx-auto">
               {language === 'ar' ? 'استمع إلى حكايات صوتية مذهلة تنقلك إلى عوالم أخرى' : 'Écoutez des histoires audio captivantes qui vous transporteront dans d\'autres mondes'}
             </p>
          </div>

          <div className="space-y-3 md:space-y-4">
            {audioEpisodesTeaser.slice(0, 5).map((episode) => (
              <button
                key={episode.id}
                onClick={() => setActiveAudio(episode)}
                className={`w-full text-left group relative overflow-hidden rounded-xl md:rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300 ${isRTL ? 'text-right' : ''}`}
              >
                <div className="absolute inset-0">
                  <img src={episode.img} alt={episode.title} className="w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/70"></div>
                </div>

                <div className={`relative z-10 flex items-center gap-3 md:gap-4 p-3 md:p-5 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#d2a679] text-[#1c1512] flex items-center justify-center shrink-0 shadow-xl">
                    <Play size={18} fill="currentColor" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className={`flex items-center justify-between gap-2 md:gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <p className={`text-[#f8f5f0] font-bold text-xs md:text-base truncate ${language === 'ar' ? 'font-amiri text-sm md:text-lg' : ''}`}>{episode.title}</p>
                      <span className="text-[#d2a679]/80 text-[10px] md:text-xs font-bold shrink-0">{episode.duration}</span>
                    </div>
                    <div className="mt-1.5 md:mt-2 h-1.5 md:h-2 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-[45%] bg-gradient-to-r from-[#d2a679] to-[#e2c275] opacity-80"></div>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-12 md:mt-16 text-center">
            <Link href="/auditorium" className="group inline-flex items-center gap-3 px-6 md:px-8 py-2.5 md:py-3 border border-[#d2a679]/30 text-[#d2a679] rounded-xl hover:bg-[#d2a679] hover:text-[#1c1512] transition-all duration-500 uppercase tracking-wider text-[10px] font-bold">
               {cur.audioSeeMore} <ArrowRight size={14} className={`${isRTL ? 'rotate-180 group-hover:-translate-x-2' : 'group-hover:translate-x-2'} transition-transform`} />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. CATEGORY SECTIONS - MOVING CAROUSELS */}
      {Object.entries(cur.sections).map(([id, title], idx) => (
        <section key={id} className={`w-full py-16 md:py-24 ${idx % 2 === 0 ? 'bg-[#2a1f1a] bg-pattern-dots' : 'bg-[#231a16] bg-pattern-lines'}`}>
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 md:mb-12 gap-4">
              <div className="space-y-1 md:space-y-2 text-center md:text-start">
                <span className="text-[#d2a679] text-[8px] md:text-[10px] uppercase tracking-[0.4em] md:tracking-[0.6em] font-black block">
                  {language === 'ar' ? 'مجموعة' : 'Collection'} 0{idx+1}
                </span>
                <Reveal>
                  <h2 className={`text-2xl md:text-5xl font-serif font-bold text-[#f8f5f0] tracking-tight ${language === 'ar' ? 'font-amiri' : ''}`}>
                    {title}
                  </h2>
                </Reveal>
              </div>
              <Link 
                href="/books" 
                className="group text-[#d2a679] text-[10px] font-bold uppercase tracking-[0.2em] md:tracking-[0.3em] flex items-center gap-2 hover:text-white transition-all"
              >
                {language === 'ar' ? 'عرض الكل' : 'Voir Tout'} 
                <ArrowRight size={14} className={`${isRTL ? 'rotate-180 group-hover:-translate-x-2' : 'group-hover:translate-x-2'} transition-transform`} />
              </Link>
            </div>
            
            {/* Moving Carousel */}
            <div className="relative overflow-hidden group">
              <div 
                className={`flex ${carouselReady ? "animate-scroll" : ""} ${isRTL ? 'flex-row-reverse' : ''}`}
                style={{ "--scroll-dir": isRTL ? "50%" : "-50%" } as any}
              >
                {loading ? (
                  Array(8).fill(0).map((_, i) => (
                    <div key={i} className="w-64 shrink-0 aspect-[3/4] bg-white/5 rounded-2xl animate-pulse mr-6"></div>
                  ))
                ) : (
                  [...(categoriesBooks[id] || []), ...(categoriesBooks[id] || [])].map((book, i) => (
                    <Link 
                      key={`${id}-${book.id}-${i}`} 
                      href={`/books/${book.id}`} 
                      className={`w-64 shrink-0 group/card ${isRTL ? 'ml-6' : 'mr-6'}`}
                    >
                      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg transition-all duration-300 group-hover/card:scale-105 group-hover/card:shadow-2xl">
                        <img 
                          src={book.cover} 
                          alt={book.title} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300">
                          <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover/card:translate-y-0 transition-transform duration-300">
                            <p className={`text-white font-bold text-sm mb-1 line-clamp-2 ${language === 'ar' ? 'font-amiri text-base' : ''}`}>
                              {book.title}
                            </p>
                            <p className="text-white/80 text-xs">{book.author}</p>
                          </div>
                        </div>
                        
                        {book.popularity > 1000 && (
                          <div className="absolute top-3 right-3 bg-[#d2a679] text-[#1c1512] px-2 py-1 rounded-full text-[9px] font-black uppercase">
                            ⭐
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-3 text-center">
                        <p className="text-[#f8f5f0] font-semibold text-sm line-clamp-1">{book.title}</p>
                        <p className="text-[#d2a679]/60 text-xs">{book.author}</p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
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

      {/* 6. FEATURES SECTION - ENGAGEMENT */}
      <section className="w-full py-32 px-6 bg-gradient-to-b from-[#2a1f1a] to-[#231a16] relative overflow-hidden bg-texture-paper">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <span className="text-[#d2a679] font-bold tracking-[0.6em] uppercase text-[10px] block mb-4">Why Choose Us</span>
            <Reveal className="mb-8">
              <h2 className={`text-4xl md:text-6xl font-serif font-bold text-[#f8f5f0] leading-tight ${language === 'ar' ? 'font-amiri' : ''}`}>
                {language === 'ar' ? 'تجربة قراءة استثنائية' : 'Une Expérience de Lecture Exceptionnelle'}
              </h2>
            </Reveal>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center group">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#d2a679] to-[#e2c275] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                <BookOpen size={32} className="text-[#1c1512]" />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#f8f5f0] mb-4">
                {language === 'ar' ? 'مكتبة ضخمة' : 'Bibliothèque Immense'}
              </h3>
              <p className="text-[#d2a679]/70">
                {language === 'ar' ? 'آلاف الكتب في متناول يدك' : 'Des milliers de livres à portée de main'}
              </p>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#d2a679] to-[#e2c275] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                <Headphones size={32} className="text-[#1c1512]" />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#f8f5f0] mb-4">
                {language === 'ar' ? 'كتب صوتية' : 'Livres Audio'}
              </h3>
              <p className="text-[#d2a679]/70">
                {language === 'ar' ? 'استمع إلى الكتب أينما كنت' : 'Écoutez les livres où que vous soyez'}
              </p>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#d2a679] to-[#e2c275] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                <Zap size={32} className="text-[#1c1512]" />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#f8f5f0] mb-4">
                {language === 'ar' ? 'سريع وسهل' : 'Rapide & Facile'}
              </h3>
              <p className="text-[#d2a679]/70">
                {language === 'ar' ? 'وصول فوري إلى الكتب' : 'Accès instantané aux livres'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. STATS SECTION */}
      <section className="w-full py-24 px-6 bg-gradient-to-r from-[#d2a679]/10 to-[#e2c275]/10 relative overflow-hidden bg-pattern-mesh">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-6xl font-bold text-[#d2a679] mb-2">50K+</div>
              <div className="text-sm text-[#d2a679]/70 uppercase tracking-wider">
                {language === 'ar' ? 'قراء نشطون' : 'Lecteurs Actifs'}
              </div>
            </div>
            <div>
              <div className="text-4xl md:text-6xl font-bold text-[#d2a679] mb-2">100K+</div>
              <div className="text-sm text-[#d2a679]/70 uppercase tracking-wider">
                {language === 'ar' ? 'كتاب متاح' : 'Livres Disponibles'}
              </div>
            </div>
            <div>
              <div className="text-4xl md:text-6xl font-bold text-[#d2a679] mb-2">24/7</div>
              <div className="text-sm text-[#d2a679]/70 uppercase tracking-wider">
                {language === 'ar' ? 'وصول مستمر' : 'Accès Continu'}
              </div>
            </div>
            <div>
              <div className="text-4xl md:text-6xl font-bold text-[#d2a679] mb-2">4.9⭐</div>
              <div className="text-sm text-[#d2a679]/70 uppercase tracking-wider">
                {language === 'ar' ? 'تقييم المستخدمين' : 'Note Utilisateurs'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="w-full py-32 bg-gradient-to-br from-[#2a1f1a] to-[#231a16] flex flex-col items-center text-center px-6 bg-pattern-gold-swirl">
         <Reveal className="mb-8">
           <h2 className={`text-3xl md:text-5xl font-serif font-bold text-[#f8f5f0] leading-tight ${language === 'ar' ? 'font-amiri' : ''}`}>
             {language === 'ar' ? 'ابدأ رحلة المعرفة' : 'Commencez Votre Voyage'}
           </h2>
         </Reveal>
         <p className="text-[#d2a679]/70 text-base md:text-lg mb-10 max-w-xl">
           {language === 'ar' ? 'انضم إلى آلاف القراء واكتشف عوالم الأدب' : 'Rejoignez des milliers de lecteurs et découvrez des mondes littéraires'}
         </p>
         <Link href="/register" className="px-10 py-4 bg-gradient-to-r from-[#d2a679] to-[#e2c275] text-[#1c1512] font-bold rounded-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1 uppercase tracking-wider text-sm">
            {language === 'ar' ? 'انضم الآن' : 'Rejoindre'}
         </Link>
      </section>
    </div>
  );
}
