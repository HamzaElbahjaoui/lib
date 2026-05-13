"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { BookOpen, Trash2, Loader, Feather, ExternalLink, Library } from "lucide-react";
import Link from "next/link";

interface LibraryItem {
  _id: string;
  bookId?: string;
  openLibraryKey?: string;
  titre: string;
  auteur: string;
  couverture?: string;
  format?: "PHYSICAL" | "DIGITAL";
  readUrl?: string;
  addedAt: string;
}

export default function MaBibliotheque() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/my-library")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [status]);

  const removeItem = async (id: string) => {
    setRemovingId(id);
    try {
      const res = await fetch("/api/my-library", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ libraryId: id }),
      });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i._id !== id));
      }
    } catch (_) {}
    setRemovingId(null);
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader size={36} className="text-[#d2a679] animate-spin" />
        <p className="text-[#d2a679] font-serif italic">Chargement de votre bibliothèque...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 pb-32">
      <div className="flex items-center gap-4 mb-12">
        <Library size={32} className="text-[#d2a679]" />
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#f4ece3]">Ma Bibliothèque</h1>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="w-24 h-24 bg-[#3c2a21] rounded-full flex items-center justify-center mb-8 border border-[#d2a679]/10 shadow-inner">
            <Feather size={48} className="text-[#8b4513] opacity-20" />
          </div>
          <h3 className="text-2xl font-serif text-[#d2a679] mb-4">Votre bibliothèque est vide.</h3>
          <p className="text-[#d2a679]/40 text-sm mb-12 max-w-sm font-serif italic">
            Explorez le catalogue et ajoutez vos premiers ouvrages à votre bibliothèque personnelle.
          </p>
          <Link
            href="/books"
            className="bg-[#d2a679] text-[#1c1512] px-12 py-4 rounded-xl font-bold hover:bg-[#e2c275] transition-all shadow-xl hover:-translate-y-1 active:scale-95 uppercase tracking-widest text-[10px]"
          >
            Explorer le catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {items.map((item) => {
            const readId = item.bookId ? `local-${item.bookId}` : item.openLibraryKey;
            return (
              <div
                key={item._id}
                className="group glass-card border-[#d2a679]/10 hover:border-[#d2a679]/30 transition-all p-4 flex flex-col"
              >
                <div className="relative aspect-[3/4.5] rounded-xl overflow-hidden mb-4 bg-[#15100d]">
                  {item.couverture ? (
                    <img src={item.couverture} alt={item.titre} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#d2a679]/20">
                      <BookOpen size={48} />
                    </div>
                  )}
                </div>

                <h4 className="text-[#f4ece3] font-serif font-bold text-sm mb-1 line-clamp-2 leading-tight">
                  {item.titre}
                </h4>
                <p className="text-[#d2a679]/60 text-xs font-serif italic mb-4">{item.auteur}</p>

                <div className="mt-auto flex gap-2">
                  {item.readUrl && (
                    <Link
                      href={item.readUrl}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-[#d2a679] text-[#1c1512] text-[10px] font-bold uppercase tracking-widest hover:bg-[#e2c275] transition-all"
                    >
                      <ExternalLink size={14} /> Lire
                    </Link>
                  )}
                  <button
                    onClick={() => removeItem(item._id)}
                    disabled={removingId === item._id}
                    className="px-3 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    {removingId === item._id ? <Loader size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
