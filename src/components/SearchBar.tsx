"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Book, Clock, TrendingUp, X, Loader } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

interface Suggestion {
  id: string;
  title: string;
  author: string;
  cover?: string;
  type: "book" | "suggestion" | "trending";
  category?: string;
}

export default function SearchBar() {
  const { language, isRTL } = useLanguage();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const popularSearches = {
    fr: [
      "Les Misérables", "Le Petit Prince", "Harry Potter", "Albert Camus", 
      "Marcel Proust", "Victor Hugo", "Philosophie", "Histoire de France"
    ],
    ar: [
      "ألف ليلة وليلة", "القرآن الكريم", "نجيب محفوظ", "أبو العلاء المعري",
      "المعلقات", "ابن خلدون", "فلسفة", "تاريخ الأدب"
    ],
    en: [
      "Shakespeare", "The Great Gatsby", "To Kill a Mockingbird", "Jane Austen",
      "George Orwell", "Philosophy", "World History", "Classic Literature"
    ]
  };

  const trendingBooks = [
    { id: "1", title: "Les Misérables", author: "Victor Hugo", cover: "https://covers.openlibrary.org/b/id/8225613-M.jpg", category: "Classiques" },
    { id: "2", title: "1984", author: "George Orwell", cover: "https://covers.openlibrary.org/b/id/7222264-M.jpg", category: "Science-Fiction" },
    { id: "3", title: "Le Petit Prince", author: "Antoine de Saint-Exupéry", cover: "https://covers.openlibrary.org/b/id/29797158-M.jpg", category: "Classiques" },
    { id: "4", title: "Harry Potter", author: "J.K. Rowling", cover: "https://covers.openlibrary.org/b/id/8225611-M.jpg", category: "Fantasy" },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/proxy?url=${encodeURIComponent(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=5&fields=key,title,author_name,cover_i,subject`)}`);
        const data = await res.json();
        
        const bookSuggestions: Suggestion[] = (data.docs || []).map((doc: any) => ({
          id: doc.key.replace("/works/", ""),
          title: doc.title,
          author: doc.author_name?.[0] || "Auteur inconnu",
          cover: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : undefined,
          type: "book" as const,
          category: doc.subject?.[0] || "Général"
        }));

        const searchSuggestions: Suggestion[] = popularSearches[language as keyof typeof popularSearches]
          .filter(search => search.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 3)
          .map((search, idx) => ({
            id: `suggestion-${idx}`,
            title: search,
            author: "Suggestion de recherche",
            type: "suggestion" as const
          }));

        setSuggestions([...bookSuggestions, ...searchSuggestions]);
      } catch (error) {
        console.error("Error fetching suggestions:", error);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timeoutId);
  }, [query, language]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      window.location.href = `/books?q=${encodeURIComponent(query.trim())}`;
    }
  };

  const handleSuggestionClick = (suggestion: Suggestion) => {
    if (suggestion.type === "book") {
      window.location.href = `/books/${suggestion.id}`;
    } else {
      setQuery(suggestion.title);
      setShowSuggestions(false);
      window.location.href = `/books?q=${encodeURIComponent(suggestion.title)}`;
    }
  };

  return (
    <div ref={searchRef} className={`relative w-full max-w-3xl ${isRTL ? 'rtl' : 'ltr'}`}>
      <form onSubmit={handleSearch} className="relative">
        <div className="relative group">
          <Search 
            className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-[#d2a679]/60 group-focus-within:text-[#d2a679] transition-all duration-300`} 
            size={20} 
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder={language === 'ar' ? "ابحث عن كتاب، مؤلف، أو موضوع..." : language === 'en' ? "Search for books, authors, or topics..." : "Rechercher un livre, un auteur, un thème..."}
            className={`w-full glass-light border border-[#d2a679]/20 text-[#f8f5f0] ${isRTL ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 rounded-2xl focus:outline-none focus:border-[#d2a679]/50 focus:ring-2 focus:ring-[#d2a679]/20 transition-all duration-300 placeholder-[#d2a679]/40`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 text-[#d2a679]/40 hover:text-[#d2a679] transition-colors`}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </form>

      {/* Suggestions Dropdown */}
      {showSuggestions && (query.length >= 2 || suggestions.length > 0) && (
        <div className="absolute top-full mt-2 w-full glass-light border border-[#d2a679]/20 rounded-2xl shadow-2xl z-50 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader className="animate-spin text-[#d2a679]" size={24} />
              <span className="ml-3 text-[#d2a679]/60">Recherche en cours...</span>
            </div>
          ) : suggestions.length > 0 ? (
            <div className="py-2">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className={`flex items-center gap-4 px-4 py-3 hover:bg-[#d2a679]/10 cursor-pointer transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}
                >
                  {suggestion.type === "book" && suggestion.cover ? (
                    <img 
                      src={suggestion.cover} 
                      alt={suggestion.title} 
                      className="w-10 h-14 rounded object-cover border border-[#d2a679]/20"
                    />
                  ) : (
                    <div className={`w-10 h-14 rounded flex items-center justify-center ${suggestion.type === 'book' ? 'bg-[#d2a679]/10' : suggestion.type === 'suggestion' ? 'bg-blue-500/10' : 'bg-green-500/10'} border border-[#d2a679]/20`}>
                      {suggestion.type === 'book' && <Book size={16} className="text-[#d2a679]" />}
                      {suggestion.type === 'suggestion' && <Search size={16} className="text-blue-400" />}
                      {suggestion.type === 'trending' && <TrendingUp size={16} className="text-green-400" />}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`text-[#f8f5f0] font-medium truncate ${isRTL ? 'text-right' : 'text-left'}`}>
                      {suggestion.title}
                    </p>
                    <p className={`text-[#d2a679]/60 text-sm truncate ${isRTL ? 'text-right' : 'text-left'}`}>
                      {suggestion.author}
                    </p>
                    {suggestion.category && (
                      <span className="inline-block text-[10px] text-[#d2a679]/40 bg-[#d2a679]/10 px-2 py-1 rounded mt-1">
                        {suggestion.category}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : query.length >= 2 ? (
            <div className="text-center py-8 text-[#d2a679]/60">
              <Search size={32} className="mx-auto mb-2 opacity-40" />
              <p>Aucun résultat trouvé</p>
            </div>
          ) : null}
        </div>
      )}

      {/* Trending Searches */}
      {!query && !showSuggestions && (
        <div className={`mt-6 flex flex-col md:flex-row items-center gap-3 md:gap-4 px-2 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
          <span className="text-[#d2a679] text-[10px] md:text-xs font-black uppercase tracking-[0.2em] whitespace-nowrap opacity-60">
            {language === 'ar' ? 'الأكثر بحثاً :' : language === 'en' ? 'Trending :' : 'Populaires :'}
          </span>
          <div className={`flex flex-wrap gap-2 justify-center ${isRTL ? 'md:justify-end' : 'md:justify-start'}`}>
            {popularSearches[language as keyof typeof popularSearches].slice(0, 4).map((search, idx) => (
              <button
                key={idx}
                onClick={() => setQuery(search)}
                className="text-[10px] md:text-xs text-[#d2a679]/80 hover:text-[#1c1512] bg-[#d2a679]/5 hover:bg-[#d2a679] border border-[#d2a679]/20 px-4 py-1.5 rounded-full transition-all duration-300 font-medium shadow-sm hover:shadow-lg active:scale-95"
              >
                {search}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
