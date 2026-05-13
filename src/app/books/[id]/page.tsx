"use client";

import { use, useState, useEffect } from "react";
import { Book as BookIcon, ArrowLeft, BookmarkPlus, Feather, FileText, Loader, CheckCircle, Clock, LogIn } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const proxy = (url: string) => `/api/proxy?url=${encodeURIComponent(url)}`;

export default function BookDetails({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = decodeURIComponent(resolvedParams.id);
  const { data: session, status } = useSession();
  const router = useRouter();
  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reserving, setReserving] = useState(false);
  const [reserved, setReserved] = useState(false);
  const [reserveMsg, setReserveMsg] = useState("");
  const [isRestricted, setIsRestricted] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "">("");
  const [addingToLibrary, setAddingToLibrary] = useState(false);
  const [inLibrary, setInLibrary] = useState(false);
  
  const NSFW_KEYWORDS = [
    "hentai", "sexy", "erotic", "erotica", "nudity", "adult", "sexual", "porn", "ecchi", "yuri", "yaoi", "smut", 
    "masturbation", "bdsm", "fisting", "anal", "piercings", "orgasm", "penis", "vagina", "sexual", "dick", "cock",
    "fetish", "bondage", "shibari", "sexually", "nude", "explicit"
  ];

  const isContentNSFW = (data: any) => {
     const text = `${data.titre} ${data.subjects?.join(" ")} ${data.description}`.toLowerCase();
     return NSFW_KEYWORDS.some(k => text.includes(k));
  };

  useEffect(() => {
    async function loadBook() {
      try {
        if (id.startsWith("local-")) {
          const bookId = id.replace("local-", "");
          const res = await fetch(`/api/books?bookId=${encodeURIComponent(bookId)}`);
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data?.message || "Livre introuvable.");

          const b = data.book;
          setBook({
            _id: b._id,
            isPlatform: true,
            format: b.format || "DIGITAL",
            stock: Number(b.stock || 0),
            prix: Number(b.prix || 0),
            fichierNumerique: b.fichierNumerique || null,
            titre: b.titre,
            auteur: b.auteur,
            coverImage: b.couverture || null,
            description: b.description || null,
            subjects: b.categorie ? [b.categorie] : ["Nos livres"],
          });

          if ((b.format || "DIGITAL") === "DIGITAL") {
            const hasFile = !!b.fichierNumerique;
            setIsRestricted(!hasFile);
          }

          setLoading(false);
          return;
        }

        if (id.startsWith("ia:")) {
          const ocaid = id.replace("ia:", "");
          const iaRes = await fetch(proxy(`https://archive.org/metadata/${ocaid}`));
          if (!iaRes.ok) throw new Error("Document introuvable sur Internet Archive.");
          const iaMeta = await iaRes.json();
          
          const bookData = {
            titre: iaMeta.metadata?.title || "",
            subjects: Array.isArray(iaMeta.metadata?.subject) ? iaMeta.metadata.subject : (iaMeta.metadata?.subject ? [iaMeta.metadata.subject] : []),
            description: Array.isArray(iaMeta.metadata?.description) ? iaMeta.metadata.description[0] : (iaMeta.metadata?.description || "")
          };

          if (isContentNSFW(bookData)) throw new Error("Contenu bloqué : Cet ouvrage ne respecte pas notre charte éthique.");

          const restricted = iaMeta.metadata?.["access-restricted-item"] === "true" || iaMeta.metadata?.["access-restricted-item"] === true || (Array.isArray(iaMeta.metadata?.collection) && iaMeta.metadata.collection.includes("inlibrary"));
          setIsRestricted(!!restricted);

          let desc = iaMeta.metadata?.description || "Aucune description disponible pour cette archive.";
          if (Array.isArray(desc)) desc = desc[0];
          desc = desc.replace(/<[^>]*>?/gm, '');

          setBook({
            titre: iaMeta.metadata?.title || "Titre inconnu",
            auteur: (Array.isArray(iaMeta.metadata?.creator) ? iaMeta.metadata.creator[0] : iaMeta.metadata?.creator) || "Auteur inconnu",
            coverImage: `https://archive.org/services/img/${ocaid}`,
            description: desc,
            subjects: Array.isArray(iaMeta.metadata?.subject) ? iaMeta.metadata.subject.slice(0,6) : (iaMeta.metadata?.subject ? [iaMeta.metadata.subject] : ["Archive"]),
            openLibraryKey: id,
          });
          setLoading(false);
          return;
        }

        if (id.startsWith("gt:")) {
          const gutId = id.replace("gt:", "");
          const gRes = await fetch(proxy(`https://gutendex.com/books/${gutId}`));
          if (!gRes.ok) throw new Error("Document introuvable sur Project Gutenberg.");
          const b = await gRes.json();
          setBook({
            titre: b.title,
            auteur: b.authors?.[0]?.name || "Auteur inconnu",
            coverImage: b.formats["image/jpeg"],
            description: "Cet ouvrage est issu du Project Gutenberg et est disponible gratuitement en texte intégral.",
            subjects: b.subjects?.slice(0, 6) || ["Classique"],
            openLibraryKey: id,
          });
          setLoading(false);
          return;
        }

        if (id.startsWith("gb:")) {
          const gbid = id.replace("gb:", "");
          const gbRes = await fetch(proxy(`https://www.googleapis.com/books/v1/volumes/${gbid}`));
          if (!gbRes.ok) throw new Error("Document introuvable sur Google Books.");
          const item = await gbRes.json();
          const info = item.volumeInfo;
          
          setBook({
            titre: info.title,
            auteur: info.authors?.[0] || "Auteur inconnu",
            coverImage: info.imageLinks?.thumbnail?.replace("http:", "https:"),
            description: info.description?.replace(/<[^>]*>?/gm, '') || "Cet ouvrage est disponible gratuitement via Google Books.",
            subjects: info.categories || ["E-book"],
            openLibraryKey: id,
          });
          setLoading(false);
          return;
        }

        // Fetch work details from Open Library
        let workRes = await fetch(proxy(`https://openlibrary.org/works/${id}.json`));
        if (!workRes.ok) {
           // Try as Edition if Work fails
           workRes = await fetch(proxy(`https://openlibrary.org/books/${id}.json`));
        }
        
        if (!workRes.ok) throw new Error("Ouvrage introuvable sur toutes nos sources.");
        const work = await workRes.json();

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

        // Double check restricted status from Search API (most reliable for access info)
        const searchRes = await fetch(proxy(`https://openlibrary.org/search.json?q=key:${id}&fields=ebook_access`));
        const searchData = await searchRes.json();
        const access = searchData.docs?.[0]?.ebook_access;
        if (access && access !== "public") {
          setIsRestricted(true);
        }
      } catch (e: any) {
        setError(e.message || "Erreur lors du chargement.");
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  const handleAddToLibrary = async () => {
    setAddingToLibrary(true);
    try {
      const res = await fetch("/api/my-library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: id.startsWith("local-") ? (book._id || id.replace("local-", "")) : undefined,
          openLibraryKey: id.startsWith("local-") ? undefined : id,
          titre: book.titre,
          auteur: book.auteur,
          couverture: book.coverImage || "",
          format: book.format || "DIGITAL",
          source: id.startsWith("local-") ? "PLATFORM" : "EXTERNAL",
          readUrl: !isRestricted ? `/read/${id}` : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setInLibrary(true);
        setReserveMsg("✅ Ajouté à votre bibliothèque !");
      } else {
        setReserveMsg(data.message || "Erreur.");
      }
    } catch (_) {
      setReserveMsg("Erreur de connexion.");
    } finally {
      setAddingToLibrary(false);
    }
  };

  const handleReserve = async () => {
    if (!id.startsWith("local-") || book?.format !== "PHYSICAL") {
      setReserveMsg("La réservation n'est disponible que pour les livres physiques.");
      return;
    }
    setReserving(true);
    setReserveMsg("");
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titre: book.titre,
          auteur: book.auteur,
          couverture: book.coverImage || "",
          bookId: book._id || id.replace("local-", ""),
          categorie: "Nos livres",
          paymentMethod: paymentMethod || undefined,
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

  if (status === "loading") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader size={36} className="text-[#d2a679] animate-spin" />
        <p className="text-[#d2a679] font-serif italic">Vérification de votre session...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center py-32 space-y-6">
        <BookIcon size={48} className="text-[#8b4513] opacity-40" />
        <div className="text-[#d2a679] font-serif text-xl text-center max-w-md">
          Veuillez vous connecter pour accéder à nos ouvrages.
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => router.push(`/login?callbackUrl=${encodeURIComponent(`/books/${id}`)}`)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#d2a679] to-[#e2c275] text-[#1c1512] font-bold rounded-xl hover:shadow-2xl transition-all"
          >
            <LogIn size={18} /> Se connecter
          </button>
          <Link href="/register" className="px-6 py-3 border border-[#d2a679]/30 text-[#d2a679] font-bold rounded-xl hover:bg-[#d2a679]/10 transition-all flex items-center">
            Créer un compte
          </Link>
        </div>
        <Link href="/books" className="text-[#e2c275] underline font-serif">Retour au catalogue</Link>
      </div>
    );
  }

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

          {/* Boutons d'Action Premium */}
          <div className="flex flex-col gap-4">
            {!isRestricted ? (
              <Link
                href={`/read/${id}`}
                className="w-full bg-[#d2a679] hover:bg-[#f4ece3] text-[#1c1512] py-5 rounded-2xl font-serif font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-[0_15px_40px_rgba(210,166,121,0.2)] hover:-translate-y-1 duration-300"
              >
                <FileText size={22} />
                Ouvrir la Salle de Lecture
              </Link>
            ) : (
              <div className="w-full bg-[#1c1512] border border-[#d2a679]/20 p-6 rounded-2xl flex flex-col items-center gap-4 text-center">
                 <Clock size={32} className="text-[#d2a679] animate-pulse" />
                 <div>
                    {id.startsWith("local-") ? (
                      <>
                        <p className="font-serif font-bold text-[#f4ece3] text-lg mb-1">Fichier numérique indisponible</p>
                        <p className="text-[10px] text-[#d2a679]/60 uppercase tracking-[0.2em] leading-relaxed">
                          Le PDF n'est pas encore associé à cet ouvrage. Contactez la bibliothèque ou réessayez plus tard.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-serif font-bold text-[#f4ece3] text-lg mb-1">Ouvrage en cours d'indexation</p>
                        <p className="text-[10px] text-[#d2a679]/60 uppercase tracking-[0.2em] leading-relaxed">
                          Cet ouvrage nécessite un accès spécial. Nous préparons la version gratuite pour vous.
                        </p>
                      </>
                    )}
                 </div>
                 <button className="text-[#d2a679] text-[10px] font-bold uppercase tracking-widest px-6 py-2 border border-[#d2a679]/20 rounded-full hover:bg-[#d2a679]/10 transition-all">
                    Me notifier dès disponibilité
                 </button>
              </div>
            )}

            <button
              onClick={handleAddToLibrary}
              disabled={addingToLibrary || inLibrary}
              className={`w-full py-5 rounded-2xl font-serif font-bold text-sm flex items-center justify-center gap-3 transition-all border ${inLibrary ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'border-[#d2a679]/20 text-[#d2a679] hover:bg-[#d2a679]/5'}`}
            >
              {addingToLibrary ? <Loader className="animate-spin" size={20} /> : inLibrary ? <CheckCircle size={20} /> : <BookmarkPlus size={20} />}
              {addingToLibrary ? "Ajout en cours..." : inLibrary ? "Dans ma Bibliothèque" : "Ajouter à ma bibliothèque"}
            </button>
          </div>

          {/* Bouton Réserver */}
          {id.startsWith("local-") && book?.format === "PHYSICAL" && (
            <div className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10">
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-2">Quantité restante</p>
              <p className="text-[#e2c275] font-mono text-sm">{Number(book.stock || 0)}</p>
            </div>
          )}

          {id.startsWith("local-") && book?.format === "PHYSICAL" && (
            <>
              {reserved ? (
                <div className="w-full py-3 rounded-lg text-green-400 font-serif font-bold text-sm flex items-center justify-center gap-2 bg-green-500/10 border border-green-500/30">
                  <CheckCircle size={18} /> {reserveMsg}
                </div>
              ) : (
                <div className="space-y-3">
                  {Number(book?.prix || 0) > 0 && (
                    <div className="w-full px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                      <p className="text-[10px] text-amber-200 uppercase tracking-widest font-bold mb-2">Paiement requis</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("CASH")}
                          className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border ${paymentMethod === "CASH" ? "bg-[#d2a679] text-[#1c1512] border-[#d2a679]" : "border-amber-500/30 text-amber-200 hover:bg-amber-500/10"}`}
                        >
                          Cash
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("CARD")}
                          className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border ${paymentMethod === "CARD" ? "bg-[#d2a679] text-[#1c1512] border-[#d2a679]" : "border-amber-500/30 text-amber-200 hover:bg-amber-500/10"}`}
                        >
                          Carte
                        </button>
                      </div>
                      {paymentMethod === "CASH" && (
                        <p className="mt-2 text-[10px] text-amber-200/80 uppercase tracking-widest font-bold">
                          Délai: 2 jours pour récupérer le livre
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    onClick={handleReserve}
                    disabled={reserving || (Number(book?.prix || 0) > 0 && !paymentMethod)}
                    className="w-full py-3 rounded-lg font-serif font-bold text-sm flex items-center justify-center gap-2 transition-all bg-[#3c2a21] hover:bg-[#8b4513] text-[#f4ece3] border border-[#8b4513]/50 disabled:opacity-50"
                  >
                    {reserving ? <Loader size={18} className="animate-spin" /> : <BookmarkPlus size={18} />}
                    {reserving ? "Réservation..." : "Réserver cet ouvrage"}
                  </button>
                </div>
              )}
            </>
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
