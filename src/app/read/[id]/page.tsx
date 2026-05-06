"use client";

import { use, useState, useEffect, useCallback, useRef } from "react";
import {
  ArrowLeft, ZoomIn, ZoomOut, Feather, BookOpen, Loader, AlertCircle,
  RefreshCw, Bookmark, BookmarkCheck, MessageSquare, X, ChevronLeft,
  ChevronRight, Hash, Highlighter,
} from "lucide-react";
import Link from "next/link";

const proxy = (url: string) => `/api/proxy?url=${encodeURIComponent(url)}`;
const PARAS_PER_PAGE = 12;

interface Annotation {
  id: string;
  paraIdx: number;
  text: string;
  color: string;
  note: string;
  createdAt: string;
}

async function findGutenbergText(title: string, auteur: string): Promise<{ textUrl: string; foundTitle: string } | null> {
  const searchTerms = [
    title.split(":")[0].trim(),
    title.split("(")[0].trim(),
    title.split(" ").slice(0, 4).join(" "),
    auteur.split(",")[0].trim(),
    `${title.split(" ")[0]} ${auteur.split(",")[0].trim()}`,
  ];
  for (const term of searchTerms) {
    if (!term || term.length < 3) continue;
    try {
      const res = await fetch(proxy(`https://gutendex.com/books/?search=${encodeURIComponent(term)}`));
      const data = await res.json();
      for (const book of data.results || []) {
        const textUrl =
          book.formats["text/plain; charset=utf-8"] ||
          book.formats["text/plain; charset=iso-8859-1"] ||
          book.formats["text/plain"];
        if (textUrl) return { textUrl, foundTitle: book.title };
      }
    } catch (_) {}
  }
  return null;
}

const COLORS = ["#f6d860", "#b8f0b8", "#f0b8b8", "#b8d4f0", "#e8b8f0"];

export default function ReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const storageKey = `reader_${id}`;

  const [bookInfo, setBookInfo] = useState<{ titre: string; auteur: string } | null>(null);
  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(18);
  const [foundIn, setFoundIn] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [bookmarkedPage, setBookmarkedPage] = useState<number | null>(null);
  const [selectedPara, setSelectedPara] = useState<number | null>(null);
  const [noteText, setNoteText] = useState("");
  const [noteColor, setNoteColor] = useState(COLORS[0]);
  const [showPanel, setShowPanel] = useState(false);
  const [gutenbergUrl, setGutenbergUrl] = useState("");
  const topRef = useRef<HTMLDivElement>(null);

  // Charger depuis localStorage
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const data = JSON.parse(saved);
      if (data.annotations) setAnnotations(data.annotations);
      if (data.bookmarkedPage !== undefined) setBookmarkedPage(data.bookmarkedPage);
      if (data.currentPage !== undefined) setCurrentPage(data.currentPage);
      if (data.fontSize) setFontSize(data.fontSize);
    }
  }, [storageKey]);

  // Sauvegarder dans localStorage
  const saveToStorage = useCallback((updates: object) => {
    const existing = JSON.parse(localStorage.getItem(storageKey) || "{}");
    localStorage.setItem(storageKey, JSON.stringify({ ...existing, ...updates }));
  }, [storageKey]);

  useEffect(() => {
    async function load() {
      try {
        const olRes = await fetch(proxy(`https://openlibrary.org/works/${id}.json`));
        if (!olRes.ok) throw new Error("Ouvrage introuvable.");
        const work = await olRes.json();
        let auteur = "Auteur inconnu";
        if (work.authors?.[0]?.author?.key) {
          try {
            const ar = await fetch(proxy(`https://openlibrary.org${work.authors[0].author.key}.json`));
            if (ar.ok) { auteur = (await ar.json()).name || "Auteur inconnu"; }
          } catch (_) {}
        }
        setBookInfo({ titre: work.title, auteur });

        const result = await findGutenbergText(work.title, auteur);
        if (!result) {
          setError(`Le texte de "${work.title}" n'est pas disponible en accès libre.`);
          setGutenbergUrl(`https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(work.title)}`);
          setLoading(false);
          return;
        }
        setFoundIn(result.foundTitle);
        const textRes = await fetch(proxy(result.textUrl));
        if (!textRes.ok) throw new Error("Impossible de télécharger le texte.");
        const rawText = await textRes.text();

        let startIdx = 0;
        const startMarkers = ["*** START OF THE PROJECT GUTENBERG", "*** START OF THIS PROJECT GUTENBERG"];
        for (const m of startMarkers) {
          const idx = rawText.toUpperCase().indexOf(m);
          if (idx !== -1) { startIdx = rawText.indexOf("\n", idx) + 1; break; }
        }
        let endIdx = rawText.length;
        const endMarkers = ["*** END OF THE PROJECT GUTENBERG", "*** END OF THIS PROJECT GUTENBERG"];
        for (const m of endMarkers) {
          const idx = rawText.toUpperCase().indexOf(m);
          if (idx !== -1) { endIdx = idx; break; }
        }
        const paras = rawText.slice(startIdx, endIdx)
          .split(/\n{2,}/)
          .map(p => p.trim().replace(/\r?\n/g, " ").replace(/\s+/g, " "))
          .filter(p => p.length > 40);
        setParagraphs(paras);
      } catch (e: any) {
        setError(e.message || "Erreur de chargement.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const totalPages = Math.ceil(paragraphs.length / PARAS_PER_PAGE);
  const pageParas = paragraphs.slice(currentPage * PARAS_PER_PAGE, (currentPage + 1) * PARAS_PER_PAGE);
  const globalOffset = currentPage * PARAS_PER_PAGE;

  const goToPage = (p: number) => {
    const page = Math.max(0, Math.min(totalPages - 1, p));
    setCurrentPage(page);
    saveToStorage({ currentPage: page });
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleBookmark = () => {
    const val = bookmarkedPage === currentPage ? null : currentPage;
    setBookmarkedPage(val);
    saveToStorage({ bookmarkedPage: val });
  };

  const addAnnotation = () => {
    if (selectedPara === null || !noteText.trim()) return;
    const ann: Annotation = {
      id: Date.now().toString(),
      paraIdx: selectedPara,
      text: pageParas[selectedPara - globalOffset] || "",
      color: noteColor,
      note: noteText.trim(),
      createdAt: new Date().toLocaleString("fr-FR"),
    };
    const updated = [...annotations, ann];
    setAnnotations(updated);
    saveToStorage({ annotations: updated });
    setNoteText("");
    setSelectedPara(null);
  };

  const deleteAnnotation = (id: string) => {
    const updated = annotations.filter(a => a.id !== id);
    setAnnotations(updated);
    saveToStorage({ annotations: updated });
  };

  const changeFontSize = (delta: number) => {
    const next = Math.max(12, Math.min(32, fontSize + delta));
    setFontSize(next);
    saveToStorage({ fontSize: next });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4ece3] flex flex-col items-center justify-center gap-6">
        <Loader size={44} className="text-[#8b4513] animate-spin" />
        <p className="text-[#3c2a21] font-serif text-xl italic">Consultation des archives...</p>
        <p className="text-[#8b4513]/50 text-sm">Project Gutenberg & Internet Archive</p>
      </div>
    );
  }

  if (error || !bookInfo) {
    return (
      <div className="min-h-screen bg-[#f4ece3] flex flex-col items-center justify-center py-20 px-6">
        <div className="max-w-lg text-center">
          <AlertCircle size={56} className="mx-auto text-[#8b4513] mb-6 opacity-50" />
          <h2 className="text-2xl font-serif font-bold text-[#3c2a21] mb-4">Manuscrit Non Numérisé</h2>
          <p className="text-[#8b4513] leading-relaxed mb-6">{error}</p>
          <div className="flex flex-col gap-3">
            {gutenbergUrl && (
              <a href={gutenbergUrl} target="_blank" className="w-full py-3 px-6 bg-[#3c2a21] text-[#d2a679] rounded-lg font-serif font-semibold hover:bg-[#8b4513] transition-colors flex items-center justify-center gap-2">
                <RefreshCw size={16} /> Chercher sur Gutenberg
              </a>
            )}
            <Link href={`/books/${id}`} className="text-[#8b4513]/60 text-sm underline font-serif">← Retour à la fiche</Link>
          </div>
        </div>
      </div>
    );
  }

  const progress = totalPages > 1 ? Math.round((currentPage / (totalPages - 1)) * 100) : 100;

  return (
    <div className="min-h-screen bg-[#f4ece3] text-[#2b1f1a] flex flex-col">
      {/* Barre outils */}
      <div ref={topRef} className="sticky top-0 z-40 bg-[#f0e6d8]/97 backdrop-blur border-b border-[#d2a679]/40 px-4 py-2.5 flex items-center gap-2 shadow-sm">
        <Link href={`/books/${id}`} className="text-[#8b4513] hover:text-[#3c2a21] p-2 rounded-full hover:bg-[#d2a679]/20 transition-colors shrink-0">
          <ArrowLeft size={18} />
        </Link>

        <div className="flex-1 min-w-0 hidden sm:block">
          <p className="font-serif font-bold text-xs text-[#3c2a21] truncate">{bookInfo.titre}</p>
          <p className="text-[10px] text-[#8b4513]/60">{bookInfo.auteur}</p>
        </div>

        {/* Barre de progression */}
        <div className="flex-1 flex items-center gap-2 px-2">
          <div className="flex-1 h-1.5 bg-[#d2a679]/30 rounded-full overflow-hidden">
            <div className="h-full bg-[#8b4513] rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-[10px] text-[#8b4513]/70 font-mono shrink-0">{progress}%</span>
        </div>

        {/* Contrôles */}
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => changeFontSize(-2)} className="p-1.5 text-[#8b4513] hover:bg-[#d2a679]/20 rounded transition-colors" title="Réduire">
            <ZoomOut size={16} />
          </button>
          <span className="text-xs font-mono text-[#8b4513] w-10 text-center">{fontSize}px</span>
          <button onClick={() => changeFontSize(2)} className="p-1.5 text-[#8b4513] hover:bg-[#d2a679]/20 rounded transition-colors" title="Agrandir">
            <ZoomIn size={16} />
          </button>

          <div className="w-px h-5 bg-[#d2a679]/30 mx-1" />

          <button onClick={toggleBookmark} className={`p-1.5 rounded transition-colors ${bookmarkedPage === currentPage ? "text-[#e2c275] bg-[#8b4513]/20" : "text-[#8b4513] hover:bg-[#d2a679]/20"}`} title={bookmarkedPage === currentPage ? "Supprimer le marque-page" : "Marquer cette page"}>
            {bookmarkedPage === currentPage ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
          </button>

          {bookmarkedPage !== null && bookmarkedPage !== currentPage && (
            <button onClick={() => goToPage(bookmarkedPage)} className="p-1.5 text-[#e2c275] hover:bg-[#d2a679]/20 rounded transition-colors" title={`Aller au marque-page (page ${bookmarkedPage + 1})`}>
              <Hash size={16} />
            </button>
          )}

          <button onClick={() => setShowPanel(!showPanel)} className={`p-1.5 rounded transition-colors relative ${showPanel ? "text-[#e2c275] bg-[#8b4513]/20" : "text-[#8b4513] hover:bg-[#d2a679]/20"}`} title="Annotations">
            <MessageSquare size={16} />
            {annotations.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-[#8b4513] text-white text-[8px] rounded-full flex items-center justify-center font-bold">
                {annotations.length}
              </span>
            )}
          </button>

          <span className="text-[10px] text-[#8b4513]/60 font-mono hidden md:block">
            <BookOpen size={12} className="inline mr-1" />{paragraphs.length} §
          </span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Contenu principal */}
        <div className={`flex-1 overflow-y-auto transition-all duration-300 ${showPanel ? "pr-0 md:pr-80" : ""}`}>
          <div className="max-w-3xl mx-auto px-5 py-10 w-full" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>

            {/* Titre (seulement page 0) */}
            {currentPage === 0 && (
              <div className="text-center mb-14">
                <h1 className="text-3xl md:text-5xl font-extrabold text-[#3c2a21] mb-6 leading-tight">{bookInfo.titre}</h1>
                <p className="text-lg italic text-[#8b4513] border-b border-[#d2a679]/30 pb-8">Par {bookInfo.auteur}</p>
              </div>
            )}

            {/* Numéro de page */}
            <div className="flex items-center gap-3 mb-8 text-[#8b4513]/40 text-xs">
              <div className="flex-1 h-px bg-[#d2a679]/20" />
              <span className="font-mono font-bold tracking-widest">— Page {currentPage + 1} / {totalPages} —</span>
              <div className="flex-1 h-px bg-[#d2a679]/20" />
            </div>

            {/* Paragraphes */}
            <div className="space-y-5 text-justify leading-relaxed" style={{ fontSize: `${fontSize}px` }}>
              {pageParas.map((para, localIdx) => {
                const globalIdx = globalOffset + localIdx;
                const isHeading = /^(chapter|chapitre|livre |part |partie |book |CHAPTER|CHAPITRE|LIVRE)\b/i.test(para) && para.length < 100;
                const hasAnnotation = annotations.some(a => a.paraIdx === globalIdx);
                const ann = annotations.find(a => a.paraIdx === globalIdx);

                if (isHeading) {
                  return (
                    <h2 key={globalIdx} className="text-xl font-bold text-[#3c2a21] mt-12 mb-4 border-b border-[#d2a679]/30 pb-2">
                      {para}
                    </h2>
                  );
                }
                return (
                  <div key={globalIdx} className="relative group">
                    <p
                      className="indent-8 relative"
                      style={{ backgroundColor: ann ? ann.color + "44" : "transparent", borderLeft: ann ? `3px solid ${ann.color}` : "3px solid transparent", paddingLeft: ann ? "0.75rem" : "0" }}
                    >
                      {para}
                    </p>
                    {/* Outils d'annotation au survol */}
                    <div className="absolute -left-10 top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setSelectedPara(globalIdx); setShowPanel(true); }}
                        className="p-1 text-[#d2a679] hover:text-[#8b4513] hover:bg-[#d2a679]/20 rounded"
                        title="Annoter ce passage"
                      >
                        <Feather size={13} />
                      </button>
                      {hasAnnotation && (
                        <button
                          onClick={() => deleteAnnotation(ann!.id)}
                          className="p-1 text-red-400/60 hover:text-red-500 rounded"
                          title="Supprimer l'annotation"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Navigation pages */}
            <div className="mt-16 mb-8 flex items-center justify-between gap-4">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 0}
                className="flex items-center gap-2 px-6 py-3 bg-[#3c2a21] text-[#d2a679] rounded-lg font-serif font-semibold hover:bg-[#8b4513] disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:-translate-x-1"
              >
                <ChevronLeft size={18} /> Page précédente
              </button>

              {/* Saisie directe de page */}
              <div className="flex items-center gap-2">
                <span className="text-[#8b4513]/60 text-sm font-serif">Aller à :</span>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  defaultValue={currentPage + 1}
                  key={currentPage}
                  onBlur={e => goToPage(Number(e.target.value) - 1)}
                  onKeyDown={e => e.key === "Enter" && goToPage(Number((e.target as HTMLInputElement).value) - 1)}
                  className="w-16 text-center bg-[#f0e6d8] border border-[#d2a679]/40 rounded px-2 py-1 text-sm text-[#3c2a21] font-mono"
                />
                <span className="text-[#8b4513]/60 text-sm">/ {totalPages}</span>
              </div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="flex items-center gap-2 px-6 py-3 bg-[#d2a679] text-[#1c1512] rounded-lg font-serif font-semibold hover:bg-[#e2c275] disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:translate-x-1"
              >
                Page suivante <ChevronRight size={18} />
              </button>
            </div>

            <div className="mt-4 mb-12 flex items-center justify-center gap-4 text-[#d2a679]">
              <div className="h-px w-16 bg-[#d2a679]" />
              <Feather size={20} />
              <div className="h-px w-16 bg-[#d2a679]" />
            </div>
          </div>
        </div>

        {/* Panneau annotations */}
        {showPanel && (
          <div className="fixed right-0 top-14 bottom-0 w-80 bg-[#f0e6d8] border-l border-[#d2a679]/40 shadow-2xl flex flex-col z-30 overflow-hidden">
            <div className="p-4 border-b border-[#d2a679]/30 flex items-center justify-between bg-[#3c2a21]">
              <h3 className="text-[#e2c275] font-serif font-bold flex items-center gap-2">
                <MessageSquare size={16} /> Annotations
              </h3>
              <button onClick={() => setShowPanel(false)} className="text-[#d2a679] hover:text-white p-1 rounded">
                <X size={16} />
              </button>
            </div>

            {/* Nouvelle annotation */}
            {selectedPara !== null && (
              <div className="p-4 border-b border-[#d2a679]/30 bg-[#f4ece3]">
                <p className="text-xs text-[#8b4513] font-serif italic mb-3 line-clamp-2">
                  Passage sélectionné (§{selectedPara + 1}) : "{(paragraphs[selectedPara] || "").substring(0, 60)}..."
                </p>
                {/* Choix de couleur */}
                <div className="flex gap-2 mb-3">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setNoteColor(c)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-125 ${noteColor === c ? "border-[#3c2a21] scale-125" : "border-transparent"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  placeholder="Votre remarque ou commentaire..."
                  className="w-full bg-white border border-[#d2a679]/40 rounded p-2 text-sm text-[#2b1f1a] resize-none focus:outline-none focus:border-[#8b4513]"
                  rows={3}
                />
                <div className="flex gap-2 mt-2">
                  <button onClick={addAnnotation} className="flex-1 bg-[#8b4513] text-white py-2 rounded text-xs font-semibold hover:bg-[#3c2a21] transition-colors">
                    Enregistrer
                  </button>
                  <button onClick={() => setSelectedPara(null)} className="px-3 bg-gray-200 text-gray-600 py-2 rounded text-xs hover:bg-gray-300 transition-colors">
                    Annuler
                  </button>
                </div>
              </div>
            )}

            {/* Liste annotations */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {annotations.length === 0 ? (
                <div className="text-center py-12">
                  <Feather size={32} className="mx-auto text-[#d2a679] mb-3 opacity-50" />
                  <p className="text-[#8b4513]/60 text-sm font-serif italic">
                    Survolez un paragraphe et cliquez sur la plume pour annoter.
                  </p>
                </div>
              ) : (
                annotations
                  .slice()
                  .sort((a, b) => a.paraIdx - b.paraIdx)
                  .map(ann => (
                    <div key={ann.id} className="rounded-lg border overflow-hidden" style={{ borderColor: ann.color }}>
                      <div className="px-3 py-1.5 flex items-center justify-between" style={{ backgroundColor: ann.color + "55" }}>
                        <span className="text-xs font-mono text-[#3c2a21] font-bold">§{ann.paraIdx + 1}</span>
                        <button
                          onClick={() => goToPage(Math.floor(ann.paraIdx / PARAS_PER_PAGE))}
                          className="text-xs text-[#8b4513] underline hover:text-[#3c2a21]"
                        >
                          Aller à la page
                        </button>
                        <button onClick={() => deleteAnnotation(ann.id)} className="text-red-400 hover:text-red-600 p-0.5">
                          <X size={12} />
                        </button>
                      </div>
                      <div className="p-3 bg-white/60">
                        <p className="text-xs text-[#3c2a21] font-serif italic mb-2 line-clamp-2 border-l-2 pl-2" style={{ borderColor: ann.color }}>
                          "{ann.text.substring(0, 80)}..."
                        </p>
                        <p className="text-sm text-[#2b1f1a]">{ann.note}</p>
                        <p className="text-[10px] text-gray-400 mt-1">{ann.createdAt}</p>
                      </div>
                    </div>
                  ))
              )}
            </div>

            {/* Marque-page */}
            {bookmarkedPage !== null && (
              <div className="p-3 border-t border-[#d2a679]/30 bg-[#3c2a21]/10">
                <button onClick={() => goToPage(bookmarkedPage)} className="w-full flex items-center gap-2 text-[#8b4513] hover:text-[#3c2a21] transition-colors text-sm font-serif">
                  <BookmarkCheck size={14} className="text-[#e2c275]" />
                  Reprendre à la page {bookmarkedPage + 1}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
