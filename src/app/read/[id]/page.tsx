"use client";
import { use, useState, useEffect } from "react";
import { ArrowLeft, Download, Loader, AlertCircle, Image as ImgIcon, BookOpen, FileText, Feather } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { parseGutenbergText } from "@/lib/bookParser";
import { useSession } from "next-auth/react";

const SmartReader = dynamic(() => import("@/components/SmartReader"), { ssr: false });
const proxy = (u: string) => `/api/proxy?url=${encodeURIComponent(u)}`;

type ReadMode = "scan" | "smart" | "pdf" | "google";

interface Sources {
  titre: string;
  auteur: string;
  cover?: string;
  description?: string;
  ocaid?: string;
  pdfUrl?: string;
  epubUrl?: string;
  gutenbergTextUrl?: string;
  gutenbergId?: number;
  isGoogle?: boolean;
}

export default function ReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = decodeURIComponent(resolvedParams.id);
  const { data: session } = useSession();
  const [sources, setSources] = useState<Sources | null>(null);
  const [loading, setLoading] = useState(true);
  const [readMode, setReadMode] = useState<ReadMode | null>(null);
  const [parsed, setParsed] = useState<ReturnType<typeof parseGutenbergText> | null>(null);
  const [textLoading, setTextLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("Chargement des métadonnées...");
  const [error, setError] = useState<string | null>(null);

  // Loguer la vue du livre lorsque les métadonnées sont prêtes
  useEffect(() => {
    if (sources && sources.titre && sources.auteur) {
      fetch("/api/view-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: id,
          openLibraryKey: id.startsWith("ia:") || id.startsWith("gt:") || id.startsWith("gb:") ? id : undefined,
          titre: sources.titre,
          auteur: sources.auteur,
          couverture: sources.cover,
        }),
      }).catch(() => {}); // ignorer les erreurs de log
    }
  }, [sources, id]);

  useEffect(() => {
    let cancelled = false;

    async function discover() {
      const result: Sources = { titre: "", auteur: "" };

      // Platform local books: only allow DIGITAL with fichierNumerique
      if (id.startsWith("local-")) {
        const bookId = id.replace("local-", "");
        try {
          const res = await fetch(`/api/books?bookId=${encodeURIComponent(bookId)}`);
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data?.message || "Livre introuvable.");

          const b = data.book;
          const format = b?.format || "DIGITAL";
          const file = b?.fichierNumerique;
          if (format !== "DIGITAL" || !file) {
            if (!cancelled) {
              setError("Lecture indisponible pour cet ouvrage. (Physique ou fichier numérique manquant)");
              setLoading(false);
            }
            return;
          }

          result.titre = b?.titre || "Titre inconnu";
          result.auteur = b?.auteur || "Auteur inconnu";
          result.cover = b?.couverture || undefined;

          // For local platform books, serve PDF via /api/pdf/[id] to avoid iframe issues with data URLs
          if (typeof file === "string" && file.startsWith("data:")) {
            result.pdfUrl = `/api/pdf/${bookId}`;
          } else {
            result.pdfUrl = file;
          }
        } catch (e: any) {
          if (!cancelled) {
            setError(e.message || "Erreur lors du chargement.");
            setLoading(false);
          }
          return;
        }

        if (!cancelled) {
          setSources({ ...result });
          setLoading(false);
          setStatusMsg("");
        }
        return;
      }

      // Bypass OpenLibrary si c'est un identifiant Internet Archive direct (ex: mangas, livres arabes stricts)
      if (id.startsWith("ia:")) {
        const ocaid = id.replace("ia:", "");
        result.ocaid = ocaid;
        try {
          const iaRes = await fetch(proxy(`https://archive.org/metadata/${ocaid}`));
          const iaMeta = await iaRes.json();
          
          const col = iaMeta.metadata?.collection;
          const isBorrowable = (Array.isArray(col) && (col.includes("inlibrary") || col.includes("printdisabled") || col.includes("internetarchivebooks"))) || iaMeta.metadata?.["access-restricted-item"] === "true";
          
          if (isBorrowable) {
            // Cancel loading and mark as error to avoid showing the Limited Preview
            if (!cancelled) {
               setError("Cet ouvrage nécessite un compte Internet Archive pour être emprunté. Nous ne proposons que des livres 100% libres.");
               setLoading(false);
            }
            return;
          }

          result.titre = iaMeta.metadata?.title || "Titre inconnu";
          result.auteur = (Array.isArray(iaMeta.metadata?.creator) ? iaMeta.metadata.creator[0] : iaMeta.metadata?.creator) || "Auteur inconnu";
          result.cover = `https://archive.org/services/img/${ocaid}`;
          
          const files: any[] = iaMeta.files || [];
          const pdf = files.find((f: any) => f.name?.endsWith(".pdf"));
          const epub = files.find((f: any) => f.name?.endsWith(".epub"));
          const txt = files.find((f: any) => f.name?.endsWith(".txt"));
          if (pdf) result.pdfUrl = `https://archive.org/download/${ocaid}/${pdf.name}`;
          if (epub) result.epubUrl = `https://archive.org/download/${ocaid}/${epub.name}`;
          if (txt) result.gutenbergTextUrl = `https://archive.org/download/${ocaid}/${txt.name}`;
        } catch (_) {}
        
        if (!cancelled) {
          setSources({ ...result });
          setLoading(false);
          setStatusMsg("");
        }
        return;
      }

      // Bypass pour Gutendex
      if (id.startsWith("gt:")) {
        const gutId = id.replace("gt:", "");
        try {
          const gRes = await fetch(proxy(`https://gutendex.com/books/${gutId}`));
          const b = await gRes.json();
          result.titre = b.title;
          result.auteur = b.authors?.[0]?.name || "Auteur inconnu";
          result.cover = b.formats["image/jpeg"];
          result.gutenbergTextUrl = b.formats["text/plain; charset=utf-8"] || b.formats["text/plain"];
          result.epubUrl = b.formats["application/epub+zip"];
        } catch (_) {}
        
        if (!cancelled) {
          setSources({ ...result });
          setLoading(false);
          setStatusMsg("");
        }
        return;
      }

      // Bypass pour Google Books
      if (id.startsWith("gb:")) {
        const gbid = id.replace("gb:", "");
        try {
          const gRes = await fetch(proxy(`https://www.googleapis.com/books/v1/volumes/${gbid}`));
          const item = await gRes.json();
          result.titre = item.volumeInfo.title;
          result.auteur = item.volumeInfo.authors?.[0] || "Auteur inconnu";
          result.cover = item.volumeInfo.imageLinks?.thumbnail?.replace("http:", "https:");
          result.pdfUrl = `https://books.google.com/books?id=${gbid}&lpg=PP1&pg=PP1&output=embed`;
          result.isGoogle = true;
        } catch (_) {}
        
        if (!cancelled) {
          setSources({ ...result });
          setLoading(false);
          setStatusMsg("");
        }
        return;
      }

      // Step 1: Work metadata (OpenLibrary fallback)
      setStatusMsg("Analyse de l'œuvre sur OpenLibrary...");
      try {
        const wRes = await fetch(proxy(`https://openlibrary.org/works/${id}.json`));
        const work = await wRes.json();
        result.titre = work.title || "Titre inconnu";
        result.description = typeof work.description === "string"
          ? work.description : (work.description?.value || "");
        if (work.covers?.[0]) {
          result.cover = `https://covers.openlibrary.org/b/id/${work.covers[0]}-L.jpg`;
        }
        // Author
        if (work.authors?.[0]?.author?.key) {
          try {
            const aRes = await fetch(proxy(`https://openlibrary.org${work.authors[0].author.key}.json`));
            const aData = await aRes.json();
            result.auteur = aData.name || "Auteur inconnu";
          } catch (_) { result.auteur = "Auteur inconnu"; }
        }
      } catch (_) {
        if (!cancelled) { setLoading(false); setSources({ titre: "Livre", auteur: "Inconnu" }); }
        return;
      }

      if (cancelled) return;
      if (!cancelled) setSources({ ...result });

      // Step 2: Search Gutenberg (parallel)
      setStatusMsg("Recherche du texte sur Project Gutenberg...");
      const searchGutenberg = async () => {
        const terms = [
          result.titre.split(":")[0].trim().slice(0, 50),
          result.auteur.split(",")[0].trim().slice(0, 30),
        ];
        for (const term of terms) {
          if (!term || term.length < 3) continue;
          try {
            const gRes = await fetch(proxy(`https://gutendex.com/books/?search=${encodeURIComponent(term)}`));
            const gData = await gRes.json();
            for (const book of (gData.results || [])) {
              const txt = book.formats["text/plain; charset=utf-8"]
                || book.formats["text/plain; charset=iso-8859-1"]
                || book.formats["text/plain"];
              const pdf = book.formats["application/pdf"];
              if (txt) {
                result.gutenbergTextUrl = txt;
                result.gutenbergId = book.id;
              }
              if (pdf && !result.pdfUrl) result.pdfUrl = pdf;
              if (txt) break;
            }
            if (result.gutenbergTextUrl) break;
          } catch (_) {}
        }
      };

      // Step 3: Search Internet Archive (parallel, with direct IA fallback)
      const searchArchive = async () => {
        // 3a. Try OpenLibrary editions first
        try {
          const edRes = await fetch(proxy(`https://openlibrary.org/works/${id}/editions.json?limit=15`), { signal: AbortSignal.timeout(6000) });
          const edData = await edRes.json();
          for (const ed of (edData.entries || [])) {
            if (ed.ocaid) {
              result.ocaid = ed.ocaid;
              try {
                const iaRes = await fetch(proxy(`https://archive.org/metadata/${ed.ocaid}`), { signal: AbortSignal.timeout(5000) });
                const iaMeta = await iaRes.json();
                const files: any[] = iaMeta.files || [];
                const pdf = files.find((f: any) => f.name?.endsWith(".pdf"));
                const epub = files.find((f: any) => f.name?.endsWith(".epub"));
                if (pdf) result.pdfUrl = result.pdfUrl || `https://archive.org/download/${ed.ocaid}/${pdf.name}`;
                if (epub) result.epubUrl = `https://archive.org/download/${ed.ocaid}/${epub.name}`;
              } catch (_) {}
              break;
            }
          }
        } catch (_) {}

        // 3b. If no ocaid yet, search Internet Archive directly by title (via proxy for CORS)
        if (!result.ocaid && result.titre) {
          try {
            const q = `title:"${result.titre.split(":")[0].trim()}" AND mediatype:texts`;
            const iaSearchUrl = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl=identifier,title&rows=3&output=json`;
            const iaSearch = await fetch(proxy(iaSearchUrl), { signal: AbortSignal.timeout(8000) });
            const iaData = await iaSearch.json();
            const first = iaData?.response?.docs?.[0];
            if (first?.identifier) {
              result.ocaid = first.identifier;
              try {
                const metaRes = await fetch(proxy(`https://archive.org/metadata/${first.identifier}`), { signal: AbortSignal.timeout(6000) });
                const meta = await metaRes.json();
                const files: any[] = meta.files || [];
                const pdf = files.find((f: any) => f.name?.endsWith(".pdf"));
                const epub = files.find((f: any) => f.name?.endsWith(".epub"));
                if (pdf) result.pdfUrl = result.pdfUrl || `https://archive.org/download/${first.identifier}/${pdf.name}`;
                if (epub) result.epubUrl = `https://archive.org/download/${first.identifier}/${epub.name}`;
              } catch (_) {}
            }
          } catch (_) {}
        }
        // Update sources immediately after archive search so cards appear
        if (!cancelled) setSources({ ...result });
      };

      await Promise.allSettled([searchGutenberg(), searchArchive()]);

      if (!cancelled) {
        setSources({ ...result });
        setLoading(false);
        setStatusMsg("");
      }
    }

    discover();
    return () => { cancelled = true; };
  }, [id]);

  // Load text when Smart mode selected
  useEffect(() => {
    if (readMode !== "smart" || !sources?.gutenbergTextUrl || parsed) return;
    setTextLoading(true);
    fetch(proxy(sources.gutenbergTextUrl))
      .then(r => r.text())
      .then(raw => setParsed(parseGutenbergText(raw)))
      .catch(() => {})
      .finally(() => setTextLoading(false));
  }, [readMode, sources, parsed]);

  // ── Loading ──
  if (loading && !sources) return (
    <div className="min-h-screen bg-[#15100d] flex flex-col items-center justify-center gap-6">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 border-2 border-[#d2a679]/20 rounded-full animate-ping"/>
        <Loader className="absolute inset-0 m-auto text-[#d2a679] animate-spin" size={36}/>
      </div>
      <p className="text-[#d2a679] font-serif italic tracking-widest animate-pulse">{statusMsg}</p>
      <p className="text-[#d2a679]/40 text-xs">OpenLibrary · Internet Archive · Project Gutenberg</p>
    </div>
  );

  if (!sources) return null;

  const hasScan  = !!sources.ocaid;
  const hasSmart = !!sources.gutenbergTextUrl;
  const hasPdf   = !!sources.pdfUrl || !!sources.isGoogle;
  const hasAny   = hasScan || hasSmart || hasPdf;

  // ── Shared Header ──
  const Header = () => (
    <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3 bg-[#1c1512]/96 backdrop-blur border-b border-white/10 shadow-xl">
      <button onClick={() => setReadMode(null)} className="p-2 bg-white/5 text-[#d2a679] rounded-xl hover:bg-[#d2a679] hover:text-[#1c1512] transition-all">
        <ArrowLeft size={20}/>
      </button>
      <div className="flex-1 min-w-0">
        <h1 className="text-[#f4ece3] font-serif font-bold text-sm truncate">{sources.titre}</h1>
        <p className="text-[#d2a679]/50 text-[10px] uppercase tracking-widest">{sources.auteur}</p>
      </div>
      <button onClick={() => setReadMode(null)} className="text-[10px] font-bold px-3 py-1.5 border border-[#d2a679]/20 text-[#d2a679] rounded-full hover:bg-[#d2a679]/10 transition-all uppercase tracking-widest hidden sm:block">
        Changer de mode
      </button>
      <div className="flex gap-2 shrink-0">
        {sources.pdfUrl && <a href={sources.pdfUrl} download className="flex items-center gap-1 px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg text-[10px] font-bold uppercase hover:bg-blue-500/20"><Download size={12}/> PDF</a>}
        {sources.epubUrl && <a href={sources.epubUrl} target="_blank" className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg text-[10px] font-bold uppercase hover:bg-purple-500/20"><Download size={12}/> EPUB</a>}
      </div>
    </header>
  );

  // ── SCAN MODE ──
  if (readMode === "scan" && sources.ocaid) return (
    <div className="flex flex-col h-screen bg-[#1c1512]">
      <Header/>
      <iframe src={`https://archive.org/embed/${sources.ocaid}?ui=embed`} className="flex-1 w-full border-0" allowFullScreen/>
    </div>
  );

  // ── PDF/GOOGLE MODE ──
  if ((readMode === "pdf" || readMode === "google") && (sources.pdfUrl || sources.isGoogle)) return (
    <div className="flex flex-col h-screen bg-[#1c1512]">
      <Header/>
      <iframe src={sources.pdfUrl} className="flex-1 w-full border-0" allowFullScreen/>
    </div>
  );

  // ── SMART MODE ──
  if (readMode === "smart") {
    if (textLoading) return (
      <div className="min-h-screen bg-[#f5ede0] flex flex-col items-center justify-center gap-6">
        <Loader size={36} className="text-[#8b4513] animate-spin"/>
        <p className="text-[#8b4513] font-serif italic">Analyse des chapitres...</p>
      </div>
    );
    if (parsed) return (
      <div className="flex flex-col h-screen">
        <Header/>
        <div className="flex-1 overflow-hidden">
          <SmartReader parsed={parsed} bookTitle={sources.titre} bookAuthor={sources.auteur} cover={sources.cover} storageKey={`smart_${id}`}/>
        </div>
      </div>
    );
  }

  // ── MODE SELECTOR ──
  return (
    <div className="min-h-screen bg-[#1c1512] flex flex-col items-center justify-center px-6 py-16">
      <Link href={`/books/${id}`} className="absolute top-6 left-6 flex items-center gap-2 text-[#d2a679]/50 hover:text-[#d2a679] text-sm transition-colors">
        <ArrowLeft size={16}/> Retour
      </Link>

      {/* Book info */}
      <div className="text-center mb-12">
        {sources.cover && (
          <img src={sources.cover} alt={sources.titre} className="mx-auto w-36 rounded-xl shadow-2xl mb-6 border-4 border-white/10"/>
        )}
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#f4ece3] mb-3">{sources.titre}</h1>
        <p className="text-[#d2a679]/70 italic mb-2">{sources.auteur}</p>
        {loading && (
          <p className="text-[#d2a679]/40 text-xs flex items-center justify-center gap-2">
            <Loader size={12} className="animate-spin"/> Recherche des formats disponibles...
          </p>
        )}
      </div>

      {!hasAny && !loading && (
        <div className="text-center max-w-md">
          <AlertCircle size={48} className="text-red-400/60 mx-auto mb-4"/>
          <p className="text-[#d2a679]/70 mb-6">Aucun format numérique trouvé pour ce livre.</p>
          <a href={`https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(sources.titre)}`}
            target="_blank" className="px-6 py-3 bg-[#d2a679] text-[#1c1512] rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-[#e2c275] transition-all">
            Rechercher sur Gutenberg ↗
          </a>
        </div>
      )}

      {hasAny && (
        <>
          <p className="text-[#d2a679]/60 text-xs uppercase tracking-[0.5em] mb-8 font-bold">Choisissez votre mode de lecture</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-3xl">

            {hasScan && (
              <button onClick={() => setReadMode("scan")}
                className="group p-7 bg-white/5 border border-white/10 hover:border-green-500/50 hover:bg-green-500/5 rounded-3xl text-left transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
                <div className="text-4xl mb-5">📖</div>
                <h3 className="text-[#f4ece3] font-serif font-bold text-xl mb-2">Édition Originale</h3>
                <p className="text-[#d2a679]/50 text-sm leading-relaxed">Pages scannées avec illustrations, typographie d'époque. Powered by Internet Archive.</p>
                <div className="mt-5 inline-flex items-center gap-2 text-green-400 text-xs font-bold uppercase tracking-widest bg-green-500/10 px-3 py-1.5 rounded-full border border-green-500/20">
                  <ImgIcon size={12}/> Illustrations incluses
                </div>
              </button>
            )}

            {hasSmart && (
              <button onClick={() => setReadMode("smart")}
                className="group p-7 bg-white/5 border border-[#d2a679]/20 hover:border-[#d2a679]/60 hover:bg-[#d2a679]/5 rounded-3xl text-left transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl relative">
                <div className="absolute top-3 right-3 px-2 py-0.5 bg-[#d2a679] text-[#1c1512] text-[9px] font-bold uppercase rounded-full tracking-widest">Exclusif</div>
                <div className="text-4xl mb-5">✨</div>
                <h3 className="text-[#f4ece3] font-serif font-bold text-xl mb-2">Liseuse Intelligente</h3>
                <p className="text-[#d2a679]/50 text-sm leading-relaxed">Texte paginé par chapitres, TTS multilingue, traduction, IA, surlignage, annotations.</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {["🔊 Audio","🌍 Trad.","✨ IA","📝 Notes","🔍 Recherche"].map(f=>(
                    <span key={f} className="text-[9px] bg-[#d2a679]/10 text-[#d2a679] px-2 py-0.5 rounded-full border border-[#d2a679]/20">{f}</span>
                  ))}
                </div>
              </button>
            )}

            {hasPdf && (
              <button onClick={() => setReadMode("pdf")}
                className="group p-7 bg-white/5 border border-white/10 hover:border-blue-500/40 hover:bg-blue-500/5 rounded-3xl text-left transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
                <div className="text-4xl mb-5">📄</div>
                <h3 className="text-[#f4ece3] font-serif font-bold text-xl mb-2">Format PDF</h3>
                <p className="text-[#d2a679]/50 text-sm leading-relaxed">Lisez le PDF directement dans le navigateur ou téléchargez-le.</p>
                <div className="mt-5 inline-flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-widest bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20">
                  <Download size={12}/> Téléchargeable
                </div>
              </button>
            )}
          </div>

          {/* Downloads */}
          <div className="flex gap-4 mt-10 flex-wrap justify-center">
            {sources.pdfUrl && <a href={sources.pdfUrl} download className="flex items-center gap-2 px-5 py-2.5 border border-blue-500/30 text-blue-400 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-blue-500/10 transition-all"><Download size={14}/> PDF</a>}
            {sources.epubUrl && <a href={sources.epubUrl} target="_blank" className="flex items-center gap-2 px-5 py-2.5 border border-purple-500/30 text-purple-400 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-purple-500/10 transition-all"><Download size={14}/> EPUB</a>}
            {sources.gutenbergId && <a href={`https://www.gutenberg.org/ebooks/${sources.gutenbergId}`} target="_blank" className="flex items-center gap-2 px-5 py-2.5 border border-[#d2a679]/30 text-[#d2a679] rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#d2a679]/10 transition-all"><Download size={14}/> Gutenberg</a>}
          </div>
        </>
      )}

      <Link href={`/books/${id}`} className="mt-8 text-[#d2a679]/40 text-sm hover:text-[#d2a679] transition-colors">← Retour à la fiche du livre</Link>
    </div>
  );
}
