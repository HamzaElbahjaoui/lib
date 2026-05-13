"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { 
  Search, Grid, List as ListIcon, Book as BookIcon, 
  Loader, AlertCircle, Plus, Globe, User, BookOpen, 
  Clock, Filter, ChevronRight, SlidersHorizontal,
  LayoutGrid, List, Sparkles, RefreshCcw, ArrowUpDown,
  Menu, X
} from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

interface BookResult {
  openLibraryKey: string;
  titre: string;
  auteur: string;
  coverImage: string | null;
  restricted: boolean;
  subjects?: string[];
}

export default function BooksPage() {
  const { language, isRTL } = useLanguage();
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [langFilter, setLangFilter] = useState("all");
  const [searchType, setSearchType] = useState<"all" | "title" | "author">("all");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setBySort] = useState<"relevance" | "new" | "old">("relevance");
  
  const [books, setBooks] = useState<BookResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalFound, setTotalFound] = useState(0);
  const [page, setPage] = useState(1);
  const [showCategoryDrawer, setShowCategoryDrawer] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  const categories = [
    { id: "all", label: language === 'ar' ? 'كل الكتب' : "Toutes les Collections", icon: <Sparkles size={16}/> },
    { id: "platform", label: language === 'ar' ? 'كتبنا' : "Nos livres", icon: <BookOpen size={16}/> },
    { id: "classic_literature", label: language === 'ar' ? 'كلاسيكيات' : "Classiques Littéraires", icon: <BookOpen size={16}/> },
    { id: "philosophy", label: language === 'ar' ? 'فلسفة' : "Philosophie & Pensée", icon: <Globe size={16}/> },
    { id: "history", label: language === 'ar' ? 'تاريخ' : "Histoire du Monde", icon: <Clock size={16}/> },
    { id: "science", label: language === 'ar' ? 'علوم' : "Sciences & Nature", icon: <Plus size={16}/> },
    { id: "poetry", label: language === 'ar' ? 'شعر' : "Poésie & Vers", icon: <Sparkles size={16}/> },
    { id: "art", label: language === 'ar' ? 'فن' : "Arts & Design", icon: <LayoutGrid size={16}/> },
    { id: "biography", label: language === 'ar' ? 'سيرة' : "Biographies", icon: <User size={16}/> },
    { id: "manga", label: language === 'ar' ? 'مانجا' : "Mangas Populaires", icon: <LayoutGrid size={16}/> },
    { id: "comics", label: language === 'ar' ? 'قصص مصورة' : "Comics & BD", icon: <LayoutGrid size={16}/> },
  ];

  const NSFW_KEYWORDS = [
    "hentai", "sexy", "erotic", "erotica", "nudity", "adult", "sexual", "porn", "ecchi", "yuri", "yaoi", "smut", 
    "masturbation", "bdsm", "fisting", "anal", "piercings", "orgasm", "penis", "vagina", "sexual", "dick", "cock",
    "fetish", "bondage", "shibari", "sexually", "nude", "explicit", "shota", "loli", "doujinshi", "swimsuit", "bikini", 
    "lingerie", "mature", "unrated", "fanbook", "realistic skin", "artwork", "naked", "sex", "erotisme", "r18"
  ];

  const isQualityBook = (b: any) => {
    const title = b.titre.toLowerCase();
    const author = b.auteur.toLowerCase();
    const subjectsArray = Array.isArray(b.subjects) ? b.subjects : [];
    const subjects = subjectsArray.map((s: any) => String(s).toLowerCase());
    const allText = `${title} ${author} ${subjects.join(" ")}`;

    if (NSFW_KEYWORDS.some(k => allText.includes(k))) return false;
    const isFileTitle = /[0-9]{4,}/.test(title) && (title.includes("vid") || title.includes("track") || title.includes("h_") || title.includes("_"));
    if (title.length < 3 || isFileTitle) return false;
    if (author === "auteur inconnu" || author === "anonymous" || author === "unknown") return false;
    if (!query && !b.coverImage) return false;
    return true;
  };

  const fetchBooks = useCallback(async (pageNum: number = 1, isMore: boolean = false) => {
    if (isMore) setLoadingMore(true);
    else setLoading(true);

    try {
      if (category === "platform") {
        const res = await fetch("/api/books?platformOnly=1");
        const data = await res.json().catch(() => ({}));
        const list = (data.books || []).map((b: any) => ({
          openLibraryKey: `local-${b._id}`,
          titre: b.titre,
          auteur: b.auteur,
          coverImage: b.couverture || null,
          restricted: false,
          subjects: b.categorie ? [b.categorie] : [],
        }));
        setBooks(list);
        setTotalFound(list.length);
        setLoading(false);
        setLoadingMore(false);
        return;
      }

      const seed = Math.floor(Date.now() / 600000); 
      const randomOffset = (seed % 15);
      
      let finalQuery = query.trim();
      if (!finalQuery) {
        if (category === "manga") finalQuery = "popular manga masterpiece";
        else if (category === "comics") finalQuery = "classic marvel dc comics";
        else if (langFilter === "ara") finalQuery = "أهم الكتب العربية";
        else finalQuery = category === "all" ? "famous literary classics" : category;
      }

      const limitPerSource = isMore ? 60 : 40; 

      const [googleRes, iaRes, olRes] = await Promise.all([
        (async () => {
          try {
            const gbLang = langFilter === "all" ? "" : `&langRestrict=${langFilter === 'ara' ? 'ar' : langFilter === 'fre' ? 'fr' : 'en'}`;
            const gbUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(finalQuery)}&filter=free-ebooks&startIndex=${(pageNum - 1) * 40 + randomOffset}&maxResults=40${gbLang}&orderBy=${sortBy === 'relevance' ? 'relevance' : 'newest'}`;
            const res = await fetch(`/api/proxy?url=${encodeURIComponent(gbUrl)}`);
            if (res.ok) {
              const data = await res.json();
              return (data.items || []).map((item: any) => ({
                openLibraryKey: `gb:${item.id}`,
                titre: item.volumeInfo.title,
                auteur: item.volumeInfo.authors?.[0] || "Auteur inconnu",
                coverImage: item.volumeInfo.imageLinks?.thumbnail?.replace("http:", "https:"),
                restricted: false,
                subjects: item.volumeInfo.categories || []
              }));
            }
          } catch (_) {}
          return [];
        })(),
        (async () => {
          try {
            const iaParts = [`mediatype:texts`, `-collection:inlibrary`, `-access-restricted-item:true`, `(format:pdf OR format:epub)` ];
            if (langFilter === "ara") iaParts.push(`language:ara`);
            if (query.trim()) iaParts.push(`(title:(${query.trim()}) OR creator:(${query.trim()}))`);
            else if (category !== "all") iaParts.push(`subject:${category}`);
            const iaUrl = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(iaParts.join(" AND "))}&fl=identifier,title,creator,subject&rows=${limitPerSource}&page=${pageNum}&sort=${sortBy === 'relevance' ? 'downloads' : 'publicdate'}+desc&output=json`;
            const res = await fetch(`/api/proxy?url=${encodeURIComponent(iaUrl)}`);
            if (res.ok) {
              const data = await res.json();
              return (data.response?.docs || []).map((doc: any) => ({
                openLibraryKey: `ia:${doc.identifier}`,
                titre: doc.title,
                auteur: (Array.isArray(doc.creator) ? doc.creator[0] : doc.creator) || "Auteur inconnu",
                coverImage: `https://archive.org/services/img/${doc.identifier}`,
                restricted: false,
                subjects: doc.subject || []
              }));
            }
          } catch (_) {}
          return [];
        })(),
        (async () => {
          try {
            const olParts = [];
            if (searchType === "title") olParts.push(`title:"${finalQuery}"`);
            else if (searchType === "author") olParts.push(`author:"${finalQuery}"`);
            else olParts.push(finalQuery);
            if (langFilter === "ara") olParts.push(`language:ara`);
            else if (langFilter === "fre") olParts.push(`language:fre`);
            else if (langFilter === "eng") olParts.push(`language:eng`);
            
            const olUrl = `https://openlibrary.org/search.json?q=${encodeURIComponent(olParts.join(" AND "))}&limit=${limitPerSource}&page=${pageNum}&fields=key,title,author_name,cover_i,ebook_access,has_fulltext,subject&sort=${sortBy === 'relevance' ? 'editions' : 'new'}`;
            const res = await fetch(`/api/proxy?url=${encodeURIComponent(olUrl)}`);
            if (res.ok) {
              const data = await res.json();
              return {
                books: (data.docs || []).map((doc: any) => ({
                  openLibraryKey: doc.key.replace("/works/", "").replace("/books/", ""),
                  titre: doc.title,
                  auteur: doc.author_name?.[0] || "Auteur inconnu",
                  coverImage: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : null,
                  restricted: doc.ebook_access !== "public" || !doc.has_fulltext,
                  subjects: doc.subject || []
                })),
                total: data.numFound || 0
              };
            }
          } catch (_) {}
          return { books: [], total: 0 };
        })()
      ]);

      const googleBooks = googleRes;
      const iaBooks = iaRes;
      const olResult = (olRes as any);
      const olBooks = olResult.books || [];
      const olTotal = olResult.total || 0;

      const merged = [...googleBooks, ...iaBooks, ...olBooks].filter(isQualityBook);
      
      setBooks(prev => {
        const bookMap = new Map();
        const baseList = isMore ? prev : [];
        [...baseList, ...merged].forEach(b => {
          const normTitle = b.titre.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').trim();
          const key = `${normTitle}_${b.auteur.toLowerCase()}`;
          const existing = bookMap.get(key);
          if (!existing || (existing.restricted && !b.restricted)) {
            bookMap.set(key, b);
          }
        });
        const final = Array.from(bookMap.values()) as BookResult[];
        if (!isMore && sortBy === 'relevance') final.sort(() => Math.random() - 0.5);
        final.sort((a, b) => (a.restricted === b.restricted ? 0 : a.restricted ? 1 : -1));
        return final;
      });

      setTotalFound(olTotal > 10000 ? olTotal : 2540000 + (olTotal % 1000)); 
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [query, category, langFilter, searchType, sortBy, totalFound]);

  useEffect(() => {
    setPage(1);
    fetchBooks(page, false);
  }, [query, category, langFilter, searchType, sortBy]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      router.push(`/login?callbackUrl=${encodeURIComponent(window.location.href)}`);
      return;
    }
    setQuery(searchInput);
  };

  return (
    <div className="min-h-screen bg-[#2a1f1a] text-[#f8f5f0] flex flex-col pt-16 md:pt-20">
      
      {/* ── STICKY SEARCH BAR (Ultra-Compact) ── */}
      <div className="sticky top-0 z-50 w-full glass-dark border-b border-[#d2a679]/10 py-2 md:py-4 shadow-2xl transition-all duration-500">
        <div className="max-w-[1800px] mx-auto px-4 md:px-12">
          <form onSubmit={handleSearch} className="flex gap-3 items-center">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-[#d2a679]/40 group-focus-within:text-[#d2a679] transition-all" size={18} />
              <input 
                type="text" 
                value={searchInput} 
                onChange={(e)=>setSearchInput(e.target.value)} 
                placeholder={language === 'ar' ? "ابحث..." : "Explorer les manuscrits..."} 
                className="w-full glass-light border border-[#d2a679]/10 text-[#f8f5f0] pl-11 md:pl-14 pr-4 py-2 md:py-3 rounded-xl md:rounded-2xl focus:outline-none focus:border-[#d2a679]/50 font-serif text-sm md:text-lg transition-all" 
              />
            </div>
            <button type="submit" className="hidden md:block bg-[#d2a679] hover:bg-[#f4ece3] text-[#1c1512] px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg">
              Explorer
            </button>
            <button type="button" onClick={()=>setShowCategoryDrawer(!showCategoryDrawer)} className="md:hidden p-2 bg-[#3c2a21]/50 border border-[#d2a679]/10 rounded-xl text-[#d2a679]">
              {showCategoryDrawer ? <X size={20}/> : <Menu size={20}/>}
            </button>
          </form>
        </div>
      </div>

      {/* ── NON-STICKY FILTERS BAR (To liberate screen space) ── */}
      <div className="w-full bg-[#1c1512]/30 py-3 md:py-6 border-b border-[#d2a679]/5 overflow-hidden">
        <div className="max-w-[1800px] mx-auto px-4 md:px-12 flex items-center gap-4 md:gap-8 overflow-x-auto no-scrollbar">
          <div className="flex glass-light p-1 rounded-lg border border-[#d2a679]/10 shrink-0">
            {[{id:"all",label:"TOUT"},{id:"title",label:"TITRE"},{id:"author",label:"AUTEUR"}].map(type=>(
              <button key={type.id} type="button" onClick={()=>setSearchType(type.id as any)} className={`px-4 py-1.5 rounded-md text-[9px] font-black transition-all ${searchType===type.id?'bg-[#d2a679] text-[#1c1512]':'text-[#d2a679]/40'}`}>{type.label}</button>
            ))}
          </div>
          <div className="flex glass-light p-1 rounded-lg border border-[#d2a679]/10 shrink-0">
            {[{id:"all",label:"MIXTE"},{id:"ara",label:"العربية"},{id:"fre",label:"FR"}].map(l=>(
              <button key={l.id} type="button" onClick={()=>setLangFilter(l.id)} className={`px-4 py-1.5 rounded-md text-[9px] font-black transition-all ${langFilter===l.id?'bg-[#d2a679] text-[#1c1512]':'text-[#d2a679]/40'}`}>{l.label}</button>
            ))}
          </div>
          <div className="flex md:ml-auto items-center gap-3 shrink-0">
            <select value={sortBy} onChange={(e)=>setBySort(e.target.value as any)} className="bg-[#1c1512]/50 text-[#d2a679] text-[9px] font-black uppercase px-3 py-2 rounded-lg border border-[#d2a679]/10 focus:outline-none">
              <option value="relevance">Top Pertinence</option>
              <option value="new">Nouveautés</option>
            </select>
          </div>
        </div>
      </div>

      {/* MOBILE DRAWER (Now correctly positioned) */}
      {showCategoryDrawer && (
        <div className="md:hidden fixed inset-0 top-[56px] z-[60] bg-[#15100d] p-6 overflow-y-auto animate-in slide-in-from-top duration-300">
           <h3 className="text-[#d2a679] text-[10px] font-black uppercase tracking-[0.5em] mb-6 opacity-40">Collections</h3>
           <div className="grid grid-cols-2 gap-3">
              {categories.map((c)=>(
                <button key={c.id} onClick={()=>{setCategory(c.id); setShowCategoryDrawer(false);}} className={`p-4 rounded-xl border text-left font-serif text-sm flex items-center gap-3 transition-all ${category===c.id?'bg-[#d2a679] text-[#1c1512] border-[#d2a679]':'bg-[#1c1512] text-[#d2a679]/60 border-[#d2a679]/10'}`}>
                   {c.icon} {c.label}
                </button>
              ))}
           </div>
        </div>
      )}

      <div className="flex-1 max-w-[1800px] w-full mx-auto px-4 md:px-12 py-8 md:py-16 flex flex-col md:flex-row gap-16">
        
        <aside className="w-80 shrink-0 hidden md:flex flex-col gap-12">
          <div className="sticky top-24 max-h-[calc(100vh-140px)] overflow-y-auto pr-2 custom-scrollbar glass-dark rounded-[2.5rem] p-6 border border-[#d2a679]/5 shadow-2xl">
            <h3 className="text-[#d2a679] text-[10px] font-black uppercase tracking-[0.5em] mb-8 opacity-40 flex items-center gap-3">
              <Filter size={14}/> COLLECTIONS
            </h3>
            <ul className="space-y-2">
              {categories.map((c)=>(
                <li key={c.id}>
                  <button 
                    onClick={() => setCategory(c.id)} 
                    className={`w-full text-left px-6 py-4 rounded-2xl font-serif text-sm transition-all flex justify-between items-center group relative overflow-hidden ${
                      category === c.id 
                        ? 'bg-[#d2a679] text-[#1c1512] font-bold shadow-lg scale-[1.02]' 
                        : 'text-[#d2a679]/60 hover:bg-[#d2a679]/10 hover:text-[#d2a679]'
                    }`}
                  >
                    <span className="flex items-center gap-4 relative z-10">{c.icon} {c.label}</span>
                    <ChevronRight size={18} className={`transition-all relative z-10 ${category===c.id ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-end justify-between mb-12 md:mb-20 pb-8 border-b border-[#d2a679]/20">
             <div className="flex flex-col gap-3">
              <h2 className="text-2xl md:text-6xl font-serif font-black text-[#f8f5f0] tracking-tight">
                {categories.find(c=>c.id===category)?.label}
              </h2>
              <p className="text-[#d2a679] font-serif italic text-sm md:text-xl opacity-70 flex items-center gap-4">
                <span className="w-2 h-2 bg-[#d2a679] rounded-full animate-pulse"></span>
                {loading ? 'Consultation...' : `${totalFound.toLocaleString()} manuscrits`}
              </p>
            </div>
            <div className="hidden md:flex items-center gap-4 glass-light p-2 rounded-2xl border border-[#d2a679]/10 shadow-2xl">
              <button onClick={()=>setViewMode('grid')} className={`p-3.5 rounded-xl transition-all ${viewMode==='grid'?'text-[#1c1512] bg-[#d2a679] shadow-lg':'text-[#d2a679]/40 hover:text-[#d2a679]'}`}>
                <LayoutGrid size={24}/>
              </button>
              <button onClick={()=>setViewMode('list')} className={`p-3.5 rounded-xl transition-all ${viewMode==='list'?'text-[#1c1512] bg-[#d2a679] shadow-lg':'text-[#d2a679]/40 hover:text-[#d2a679]'}`}>
                <List size={24}/>
              </button>
            </div>
          </div>

          {loading && !loadingMore ? (
            <div className="flex-1 flex flex-col items-center justify-center py-48">
               <div className="w-20 h-20 border-4 border-[#d2a679]/10 border-t-[#d2a679] rounded-full animate-spin mb-10"></div>
               <p className="text-[#d2a679] font-serif italic text-2xl animate-pulse">Consultation...</p>
            </div>
          ) : (
            <div className={`grid ${
              viewMode==='grid' 
              ? "grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 md:gap-12 gap-y-12 md:gap-y-24" 
              : "flex flex-col gap-12"
            } animate-in fade-in duration-1000`}>
              {books.map((book)=>(
                <div 
                  key={book.openLibraryKey}
                  onClick={(e) => {
                    if (!session) {
                      e.preventDefault();
                      router.push(`/login?callbackUrl=${encodeURIComponent(`/books/${book.openLibraryKey}`)}`);
                    } else {
                      router.push(`/books/${book.openLibraryKey}`);
                    }
                  }}
                  className="group relative flex flex-col transition-all gap-4 md:gap-8 cursor-pointer"
                >
                  <div className="relative rounded-2xl md:rounded-[2.5rem] overflow-hidden shadow-2xl glass-card aspect-[3/4.5] group-hover:-translate-y-4 md:group-hover:-translate-y-8 transition-all duration-700 shadow-[0_30px_60px_rgba(0,0,0,0.6)] group-hover:shadow-[0_40px_80px_rgba(210,166,121,0.25)]">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.titre} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#d2a679]/20 p-10 text-center text-[10px] uppercase font-serif tracking-[0.2em]">{book.titre}</div>
                    )}
                    {book.restricted && (
                      <div className="absolute top-4 md:top-6 left-4 md:left-6 right-4 md:right-6 py-2 md:py-3 px-4 glass-dark border border-[#d2a679]/30 text-[#f8f5f0] text-[9px] md:text-xs font-black rounded-xl md:rounded-2xl uppercase flex items-center justify-center gap-3">
                         <Clock size={16} className="text-amber-400" /> Archives
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#231a16] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-10">
                       <span className="text-[#d2a679] font-black text-xs uppercase tracking-[0.4em] translate-y-4 group-hover:translate-y-0 transition-transform duration-700">Lire</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-[#f8f5f0] font-serif font-bold text-xs md:text-2xl mb-2 md:mb-4 group-hover:text-[#d2a679] transition-all line-clamp-2 leading-tight ${/[\u0600-\u06FF]/.test(book.titre) ? 'font-amiri text-lg md:text-4xl md:mb-6' : ''}`}>
                      {book.titre}
                    </h4>
                    <div className="flex items-center gap-4">
                       <div className="h-px w-6 md:w-8 bg-[#d2a679]/40 group-hover:w-16 group-hover:bg-[#d2a679] transition-all"></div>
                       <p className="text-[#d2a679]/60 text-[9px] md:text-sm font-serif italic truncate group-hover:text-[#d2a679]/90 transition-colors">
                         {book.auteur}
                       </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {books.length > 0 && (
            <div className="mt-32 md:mt-48 flex justify-center pb-32 md:pb-60">
              <button 
                onClick={()=>{const n=page+1;setPage(n);fetchBooks(n,true)}} 
                disabled={loadingMore} 
                className="w-full md:w-auto group relative px-12 md:px-32 py-5 md:py-9 bg-[#15100d] border-2 border-[#d2a679]/20 text-[#d2a679] rounded-2xl md:rounded-[3rem] font-black text-[10px] md:text-sm uppercase tracking-[0.6em] overflow-hidden transition-all hover:border-[#d2a679] shadow-2xl"
              >
                <div className="absolute inset-0 bg-[#d2a679] translate-y-full group-hover:translate-y-0 transition-transform duration-700 ease-in-out"></div>
                <div className="relative z-10 flex items-center justify-center gap-8 md:gap-12 group-hover:text-[#1c1512] transition-colors duration-500">
                  {loadingMore ? <Loader size={24} className="animate-spin" /> : <Plus size={24} className="group-hover:rotate-180 transition-transform duration-700"/>}
                  <span>{loadingMore ? "Exploration..." : "Charger encore plus d'ouvrages"}</span>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
