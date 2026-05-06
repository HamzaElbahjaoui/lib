"use client";

import { use, useState, useEffect } from "react";
import { Book as BookIcon, ArrowLeft, BookmarkPlus, Feather, FileText, Loader, CheckCircle, Clock } from "lucide-react";
import Link from "next/link";

const proxy = (url: string) => `/api/proxy?url=${encodeURIComponent(url)}`;

export default function BookDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reserving, setReserving] = useState(false);
  const [reserved, setReserved] = useState(false);
  const [reserveMsg, setReserveMsg] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        // Fetch work details from Open Library
        const res = await fetch(proxy(`https://openlibrary.org/works/${id}.json`));
        if (!res.ok) throw new Error("Ouvrage introuvable.");
        const work = await res.json();

        // Get author name
        let auteur = "Auteur inconnu";
        if (work.authors?.[0]?.author?.key) {
          try {
            const authRes = await fetch(proxy(`https://openlibrary.org${work.authors[0].author.key}.json`));
            if (authRes.ok) {
              const authData = await authRes.json();
              auteur = authData.name || authData.personal_name || "Auteur inconnu";
            }
          } catch (_) {}
        }

        // Get cover
        const coverId = work.covers?.[0];
        const coverImage = coverId
          ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
          : null;

        // Get description
        const description =
          typeof work.description === "object"
            ? work.description.value
            : work.description || null;

        setBook({
          titre: work.title,
          auteur,
          coverImage,
          description,
          subjects: work.subjects?.slice(0, 6) || [],
          openLibraryKey: id,
        });
      } catch (e: any) {
        setError(e.message || "Erreur lors du chargement.");
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  const handleReserve = async () => {
    if (!book) return;
    setReserving(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titre: book.titre,
          auteur: book.auteur,
          couverture: book.coverImage || "",
          openLibraryKey: id,
          categorie: book.subjects?.[0] || "Général",
          disponible: true,
          stock: 1,
          prix: 0,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReserved(true);
        setReserveMsg("✅ Réservé avec succès !");
      } else {
        setReserveMsg(data.message || "Erreur.");
      }
    } catch (_) {
      setReserveMsg("Erreur de connexion.");
    } finally {
      setReserving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader size={36} className="text-[#d2a679] animate-spin" />
        <p className="text-[#d2a679] font-serif italic">Consultation des archives Open Library...</p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center py-32 space-y-6">
        <Feather size={48} className="text-[#8b4513] opacity-40" />
        <div className="text-[#d2a679] font-serif text-xl text-center">{error || "Ouvrage introuvable."}</div>
        <Link href="/books" className="text-[#e2c275] underline font-serif">Retour au catalogue</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Link href="/books" className="text-[#d2a679] hover:text-[#e2c275] flex items-center gap-2 mb-8 transition-colors font-serif italic">
        <ArrowLeft size={18} /> Retour aux rayonnages
      </Link>

      <div className="glass-card flex flex-col md:flex-row p-8 md:p-12 gap-10 border-[#d2a679]/20 shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
        
        {/* Colonne Image */}
        <div className="w-full md:w-72 shrink-0 flex flex-col gap-5">
          <div className="w-full aspect-[2/3] bg-[#15100d] rounded-lg overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-[#3c2a21] flex items-center justify-center">
            {book.coverImage ? (
              <img src={book.coverImage} alt={book.titre} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#d2a679] bg-[#2b1f1a] p-4">
                <BookIcon size={64} className="mb-4 opacity-40" />
                <span className="text-center font-serif text-sm">{book.titre}</span>
              </div>
            )}
          </div>

          {/* Bouton Salle de Lecture */}
          <Link
            href={`/read/${id}`}
            className="w-full bg-[#d2a679] hover:bg-[#e2c275] text-[#1c1512] py-4 rounded-lg font-serif font-bold text-base flex items-center justify-center gap-3 transition-all shadow-lg border border-[#e2c275]/50 hover:scale-[1.02]"
          >
            <FileText size={20} />
            Ouvrir la Salle de Lecture
          </Link>

          {/* Bouton Réserver */}
          {book.prix > 0 ? (
            <div className="w-full py-4 rounded-lg text-amber-200 font-serif font-bold text-xs flex flex-col items-center justify-center gap-1 bg-amber-500/10 border border-amber-500/30 text-center px-2">
              <Clock size={18} className="mb-1" />
              <span>Bientôt disponible à l'achat</span>
              <span className="text-[10px] opacity-60 font-sans uppercase">Le système de paiement arrive</span>
            </div>
          ) : reserved ? (
            <div className="w-full py-3 rounded-lg text-green-400 font-serif font-bold text-sm flex items-center justify-center gap-2 bg-green-500/10 border border-green-500/30">
              <CheckCircle size={18} /> {reserveMsg}
            </div>
          ) : (
            <button
              onClick={handleReserve}
              disabled={reserving}
              className="w-full py-3 rounded-lg font-serif font-bold text-sm flex items-center justify-center gap-2 transition-all bg-[#3c2a21] hover:bg-[#8b4513] text-[#f4ece3] border border-[#8b4513]/50 disabled:opacity-50"
            >
              {reserving ? <Loader size={18} className="animate-spin" /> : <BookmarkPlus size={18} />}
              {reserving ? "Réservation..." : "Réserver cet ouvrage"}
            </button>
          )}
        </div>

        {/* Colonne Infos */}
        <div className="flex-1 flex flex-col">
          {/* Sujets */}
          {book.subjects.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {book.subjects.map((s: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-[#8b4513]/20 border border-[#8b4513]/40 rounded-full text-xs font-serif text-[#e2c275] uppercase tracking-wide">
                  {s}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#f4ece3] leading-tight mb-4">
            {book.titre}
          </h1>
          <h2 className="text-xl text-[#d2a679] font-serif italic mb-10 border-b border-[#3c2a21] pb-6">
            Par {book.auteur}
          </h2>

          <div className="flex-1">
            <h3 className="text-lg font-serif font-bold text-[#e2c275] mb-4 flex items-center gap-2">
              <Feather size={18} /> Synopsis
            </h3>
            <p className="text-[#f4ece3]/80 leading-loose text-base font-light text-justify">
              {book.description ||
                "Aucun résumé n'est disponible pour cet ouvrage sur Open Library. Plongez directement dans sa lecture pour en découvrir les secrets."}
            </p>
          </div>

          <div className="mt-10 pt-8 border-t border-[#3c2a21]">
            <p className="text-[#d2a679]/50 text-xs uppercase tracking-widest mb-2 font-sans">Identifiant Open Library</p>
            <p className="text-[#f4ece3]/60 font-mono text-sm">{id}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
