"use client";

import { useState } from "react";
import { Book as BookIcon, Search, Feather, Coffee, X, Sparkles } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

interface BookResult {
  openLibraryKey: string;
  titre: string;
  auteur: string;
  coverImage: string | null;
  firstPublished?: number;
  subjects?: string[];
}

export default function BooksPage() {
  const { t, language, isRTL } = useLanguage();
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<BookResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const popularCategories = [
    { label: language === 'ar' ? 'الأدب الفرنسي' : language === 'en' ? 'French Literature' : "Littérature Française", query: "french_literature" },
    { label: language === 'ar' ? 'الأدب الكلاسيكي' : language === 'en' ? 'Classic Literature' : "Classic Literature", query: "classic_literature" },
    { label: language === 'ar' ? 'الأدب العربي' : language === 'en' ? 'Arabic Literature' : "Littérature Arabe", query: "arabic_literature" },
    { label: language === 'ar' ? 'الخيال العلمي' : language === 'en' ? 'Sci-Fi' : "Science-Fiction", query: "science_fiction" },
    { label: language === 'ar' ? 'التاريخ' : language === 'en' ? 'History' : "Histoire", query: "history" },
    { label: language === 'ar' ? 'الفلسفة' : language === 'en' ? 'Philosophy' : "Philosophie", query: "philosophy" },
    { label: language === 'ar' ? 'الشعر' : language === 'en' ? 'Poetry' : "Poésie", query: "poetry" },
    { label: language === 'ar' ? 'روايات' : language === 'en' ? 'Novels' : "Romans", query: "romance" },
  ];

  const searchBooks = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(searchQuery)}&limit=20&fields=key,title,author_name,cover_i,first_publish_year,subject`
      );
      const data = await res.json();

      const formatted: BookResult[] = (data.docs || [])
        .filter((doc: any) => doc.key)
        .map((doc: any) => ({
          openLibraryKey: doc.key.replace("/works/", ""),
          titre: doc.title,
          auteur: doc.author_name?.[0] || "Auteur inconnu",
          coverImage: doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
            : null,
          firstPublished: doc.first_publish_year,
          subjects: doc.subject?.slice(0, 3) || [],
        }));

      setBooks(formatted);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadCategory = async (subject: string) => {
    setLoading(true);
    setSearched(true);
    setQuery("");
    try {
      const res = await fetch(
        `https://openlibrary.org/subjects/${subject}.json?limit=20`
      );
      const data = await res.json();
      const formatted: BookResult[] = (data.works || []).map((work: any) => ({
        openLibraryKey: work.key.replace("/works/", ""),
        titre: work.title,
        auteur: work.authors?.[0]?.name || "Auteur inconnu",
        coverImage: work.cover_id
          ? `https://covers.openlibrary.org/b/id/${work.cover_id}-M.jpg`
          : null,
        subjects: work.subject?.slice(0, 3) || [],
      }));
      setBooks(formatted);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchBooks(query);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 pb-32">
      {/* Header */}
      <div className="mb-12 border-b border-[#3c2a21] pb-10">
        <h1 className="text-4xl md:text-6xl font-serif font-bold text-[#f4ece3] mb-4 italic">
          {language === 'ar' ? 'الأرشيف العالمي' : language === 'en' ? 'Global Archives' : 'Les Archives Mondiales'}
        </h1>
        <p className="text-[#d2a679] font-serif italic text-lg opacity-60">
          {language === 'ar' ? 'ملايين المجلدات بين يديك، عبر المكتبة المفتوحة.' : language === 'en' ? 'Millions of works at your fingertips, via Open Library.' : "Des millions d'ouvrages à portée de main, via Open Library."}
        </p>
      </div>

      {/* Barre de recherche */}
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 mb-12">
        <div className="relative flex-1">
          <Search
            className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-[#d2a679]/50`}
            size={20}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className={`bg-[#1c1512] border border-[#d2a679]/20 rounded-xl py-4 ${isRTL ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-[#f4ece3] focus:outline-none focus:border-[#e2c275] w-full transition-all shadow-inner font-serif`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 text-[#d2a679]/30 hover:text-[#d2a679]`}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="bg-[#d2a679] hover:bg-[#e2c275] text-[#1c1512] px-10 py-4 rounded-xl font-bold transition-all shadow-lg uppercase tracking-widest text-xs"
        >
          {language === 'ar' ? 'بحث' : language === 'en' ? 'Search' : 'Rechercher'}
        </button>
      </form>

      {/* Catégories rapides */}
      {!searched && (
        <div className="mb-12 animate-in fade-in slide-in-from-bottom-2 duration-700">
          <p className="text-[#d2a679]/50 text-xs mb-6 font-serif italic uppercase tracking-widest">
            {language === 'ar' ? 'أو تصفح حسب الفئة:' : language === 'en' ? 'Or explore by category:' : 'Ou explorez par catégorie :'}
          </p>
          <div className="flex flex-wrap gap-3">
            {popularCategories.map((cat) => (
              <button
                key={cat.query}
                onClick={() => loadCategory(cat.query)}
                className="px-6 py-2.5 bg-[#3c2a21]/50 border border-[#d2a679]/10 text-[#d2a679] rounded-full text-xs font-serif font-bold hover:bg-[#d2a679] hover:text-[#1c1512] transition-all"
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* État : chargement */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-32 space-y-6">
          <div className="relative">
            <Coffee size={48} className="text-[#d2a679] animate-pulse" />
            <Sparkles size={20} className="absolute -top-2 -right-2 text-[#e2c275] animate-spin-slow" />
          </div>
          <div className="text-[#e2c275] font-serif italic text-xl">
            {t("loading")}
          </div>
        </div>
      )}

      {/* Résultats */}
      {!loading && searched && books.length === 0 && (
        <div className="glass-card p-20 text-center max-w-2xl mx-auto mt-10 border-[#d2a679]/10">
          <Feather size={64} className="mx-auto text-[#8b4513] mb-8 opacity-30" />
          <h3 className="text-3xl font-serif font-bold text-[#f4ece3] mb-4">
            {language === 'ar' ? 'لا توجد نتائج' : language === 'en' ? 'No Results' : 'Aucun Résultat'}
          </h3>
          <p className="text-[#d2a679]/60 italic font-serif leading-relaxed">
            {language === 'ar' ? 'لم يعثر الأرشيف على أي شيء يطابق بحثك. حاول استخدام كلمات مفتاحية أخرى.' : 'Les archives n\'ont rien trouvé pour cette recherche. Essayez avec un autre terme.'}
          </p>
        </div>
      )}

      {!loading && !searched && (
        <div className="glass-card p-20 text-center max-w-3xl mx-auto mt-10 border-[#d2a679]/10 shadow-2xl">
          <div className="w-20 h-20 bg-[#3c2a21] rounded-full flex items-center justify-center mx-auto mb-8 border border-[#d2a679]/20 shadow-inner">
             <Feather size={32} className="text-[#d2a679]" />
          </div>
          <h3 className="text-3xl font-serif font-bold text-[#f4ece3] mb-4">
            {language === 'ar' ? 'استكشف ما لا نهاية' : language === 'en' ? 'Explore Infinity' : 'Explorez l\'Infini'}
          </h3>
          <p className="text-[#d2a679]/70 text-lg font-serif italic leading-relaxed">
            {language === 'ar' ? 'اكتب اسم مؤلف، عنواناً، أو موضوعاً لفتح أبواب ملايين المجلدات.' : 'Tapez le nom d\'un auteur, d\'un titre ou d\'un sujet pour ouvrir les portes de millions d\'ouvrages.'}
          </p>
        </div>
      )}

      {/* Grille de résultats */}
      {!loading && books.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 animate-in fade-in duration-1000">
          {books.map((book) => (
            <Link
              href={`/books/${book.openLibraryKey}`}
              key={book.openLibraryKey}
              className="group flex flex-col perspective-1000"
            >
              <div className="relative h-64 sm:h-80 rounded-xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-white/5 group-hover:-translate-y-2 transition-all duration-500">
                {book.coverImage ? (
                  <img
                    src={book.coverImage}
                    alt={book.titre}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-[#2b1f1a] flex flex-col items-center justify-center text-[#d2a679]/40 p-6">
                    <BookIcon size={40} className="mb-4 opacity-20" />
                    <span className="text-xs text-center font-serif line-clamp-4 leading-relaxed">
                      {book.titre}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c1512] via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-5">
                   <span className="text-[#e2c275] text-[10px] font-mono mb-1">{book.firstPublished}</span>
                   <p className="text-white font-serif font-bold text-sm line-clamp-2 leading-tight">{book.titre}</p>
                </div>
              </div>
              <div className="mt-4 px-2">
                <h3 className="text-sm font-serif font-bold text-[#f4ece3] line-clamp-1 mb-1">{book.titre}</h3>
                <p className="text-[10px] text-[#d2a679]/50 italic font-serif uppercase tracking-wider">{book.auteur}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
