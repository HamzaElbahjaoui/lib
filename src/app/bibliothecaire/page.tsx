"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  BookOpen, Upload, Trash2, Edit3, CheckCircle, XCircle,
  DollarSign, Package, Image as ImageIcon, FileText, Loader
} from "lucide-react";
import Link from "next/link";
// @ts-ignore
import { getDocument, GlobalWorkerOptions, version as pdfjsVersion } from "pdfjs-dist/legacy/build/pdf";

interface Book {
  _id: string;
  titre: string;
  auteur: string;
  couverture?: string;
  categorie?: string;
  format?: "PHYSICAL" | "DIGITAL";
  disponible: boolean;
  stock: number;
  prix?: number;
  fichierNumerique?: string;
  description?: string;
  createdAt: string;
}

export default function BibliothecaireSpace() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [form, setForm] = useState({
    titre: "",
    auteur: "",
    description: "",
    couverture: "",
    categorie: "Nos livres",
    format: "DIGITAL" as "PHYSICAL" | "DIGITAL",
    stock: 1,
    prix: 0,
    fichierNumerique: "",
  });
  const [uploadingFile, setUploadingFile] = useState(false);

  const [updateTarget, setUpdateTarget] = useState<Book | null>(null);
  const [updateDesc, setUpdateDesc] = useState("");
  const [updatingFile, setUpdatingFile] = useState(false);

  useEffect(() => {
    // Configure PDF.js worker (client side)
    // Use CDN worker to avoid file:// URLs blocked by the browser.
    try {
      GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsVersion}/pdf.worker.min.js`;
    } catch (_) {}
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      const role = (session?.user as any)?.role;
      if (role !== "ADMIN" && role !== "LIBRARIAN") {
        router.push("/");
        return;
      }
      fetchBooks();
    }
  }, [status, session, router]);

  const fetchBooks = async () => {
    try {
      const res = await fetch("/api/books");
      const data = await res.json();
      setBooks(data.books || []);
    } catch (err) {
      console.error("Error fetching books:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = updateTarget;
    const file = e.target.files?.[0];
    if (!target || !file) return;

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setMessage("Seuls les fichiers PDF sont acceptés.");
      setIsError(true);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Le fichier est trop volumineux (max 5MB).");
      setIsError(true);
      return;
    }

    setUpdatingFile(true);
    setMessage("");
    try {
      const arrayBuffer = await file.arrayBuffer();
      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Erreur lors de la lecture du fichier."));
        reader.onloadend = () => resolve(String(reader.result || ""));
        reader.readAsDataURL(file);
      });

      let coverFromPdf: string | null = null;
      try {
        console.log("[PDF PATCH] Starting cover generation...");
        const pdf = await getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 1.2 });
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (ctx) {
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          coverFromPdf = canvas.toDataURL("image/jpeg", 0.85);
          console.log("[PDF PATCH] Cover generated, length:", coverFromPdf.length);
        } else {
          console.error("[PDF PATCH] No 2D context");
        }
      } catch (e) {
        console.error("[PDF PATCH] Cover generation failed:", e);
      }

      const res = await fetch("/api/books", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: target._id,
          fichierNumerique: dataUrl,
          couverture: coverFromPdf || target.couverture || "",
          description: updateDesc,
          format: "DIGITAL",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur lors de la mise à jour.");

      setMessage("PDF mis à jour et couverture régénérée.");
      setIsError(false);
      setUpdateTarget(null);
      setUpdateDesc("");
      fetchBooks();
    } catch (err: any) {
      setMessage(err.message || "Erreur lors de la mise à jour.");
      setIsError(true);
    } finally {
      setUpdatingFile(false);
      e.target.value = "";
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setMessage("Seuls les fichiers PDF sont acceptés.");
      setIsError(true);
      return;
    }

    // Limit to 5MB for base64
    if (file.size > 5 * 1024 * 1024) {
      setMessage("Le fichier est trop volumineux (max 5MB).");
      setIsError(true);
      return;
    }

    setUploadingFile(true);
    try {
      const arrayBuffer = await file.arrayBuffer();

      // 1) Save PDF as base64 data URL for reading
      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Erreur lors de la lecture du fichier."));
        reader.onloadend = () => resolve(String(reader.result || ""));
        reader.readAsDataURL(file);
      });

      // 2) Generate cover from first page for PDFs
      let coverFromPdf: string | null = null;
      try {
        console.log("[PDF] Starting cover generation...");
        const pdf = await getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 1.2 });
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (ctx) {
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          coverFromPdf = canvas.toDataURL("image/jpeg", 0.85);
          console.log("[PDF] Cover generated, length:", coverFromPdf.length);
        } else {
          console.error("[PDF] No 2D context");
        }
      } catch (e) {
        console.error("[PDF] Cover generation failed:", e);
      }

      setForm((prev) => ({
        ...prev,
        fichierNumerique: dataUrl,
        couverture: prev.couverture || coverFromPdf || prev.couverture,
      }));
    } catch (err) {
      setMessage("Erreur lors de la lecture du fichier.");
      setIsError(true);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titre || !form.auteur) {
      setMessage("Titre et auteur sont obligatoires.");
      setIsError(true);
      return;
    }

    if (form.format === "DIGITAL" && !form.fichierNumerique) {
      setMessage("Pour un livre numérique, le PDF est obligatoire.");
      setIsError(true);
      return;
    }

    if (form.format === "PHYSICAL" && (!Number.isFinite(form.stock) || form.stock < 1)) {
      setMessage("Pour un livre physique, la quantité (stock) doit être au moins 1.");
      setIsError(true);
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          categorie: "Nos livres",
          isPlatform: true,
          disponible: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setMessage(`Livre "${form.titre}" ajouté avec succès.`);
      setIsError(false);
      setForm({
        titre: "",
        auteur: "",
        description: "",
        couverture: "",
        categorie: "Nos livres",
        format: "DIGITAL",
        stock: 1,
        prix: 0,
        fichierNumerique: "",
      });
      fetchBooks();
    } catch (err: any) {
      setMessage(err.message || "Erreur lors de l'ajout.");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  const deleteBook = async (bookId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce livre ?")) return;
    try {
      const res = await fetch("/api/books", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      if (res.ok) {
        setMessage("Livre supprimé.");
        setIsError(false);
        fetchBooks();
      }
    } catch (err) {
      setMessage("Erreur lors de la suppression.");
      setIsError(true);
    }
  };

  const toggleDisponible = async (book: Book) => {
    try {
      const res = await fetch("/api/books", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId: book._id, disponible: !book.disponible }),
      });
      if (res.ok) fetchBooks();
    } catch (err) {
      console.error("Error updating book:", err);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="animate-spin text-[#d2a679]" size={48} />
      </div>
    );
  }

  const role = (session?.user as any)?.role;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-serif font-bold text-white mb-2 italic">Espace Bibliothécaire</h1>
          <p className="text-[#d2a679]/60 font-serif italic">Gestion des ouvrages et fichiers numériques</p>
        </div>
        {role === "ADMIN" && (
          <Link href="/admin" className="text-[#d2a679] hover:text-[#e2c275] text-sm font-bold uppercase tracking-widest transition-all">
            ← Retour au Bureau de l'Archiviste
          </Link>
        )}
      </div>

      {message && (
        <div className={`glass-card p-4 mb-8 border ${isError ? "border-red-500/30 bg-red-500/5" : "border-green-500/30 bg-green-500/5"}`}>
          <p className={`font-semibold ${isError ? "text-red-400" : "text-green-400"}`}>{message}</p>
        </div>
      )}

      {/* Formulaire d'ajout */}
      <div className="glass-card p-8 border-[#d2a679]/20 mb-12">
        <h2 className="text-xl font-serif font-bold text-[#e2c275] mb-6 flex items-center gap-2">
          <BookOpen size={20} /> Ajouter un ouvrage local
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Titre *</label>
              <input
                type="text"
                value={form.titre}
                onChange={(e) => setForm({ ...form, titre: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
                placeholder="Titre du livre"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Auteur *</label>
              <input
                type="text"
                value={form.auteur}
                onChange={(e) => setForm({ ...form, auteur: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
                placeholder="Nom de l'auteur"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
                placeholder="Résumé / description de l'ouvrage"
                rows={4}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Type d'ouvrage</label>
              <select
                value={form.format}
                onChange={(e) => setForm({ ...form, format: e.target.value as any })}
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
              >
                <option value="DIGITAL">Numérique (consultation)</option>
                <option value="PHYSICAL">Physique (réservation + stock)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Catégorie</label>
              <select
                value={form.categorie}
                onChange={(e) => setForm({ ...form, categorie: e.target.value })}
                disabled
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
              >
                <option value="Nos livres">Nos livres</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">URL Couverture</label>
              <input
                type="url"
                value={form.couverture}
                onChange={(e) => setForm({ ...form, couverture: e.target.value })}
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 flex items-center gap-2">
                <Package size={14} /> Stock
              </label>
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                disabled={form.format !== "PHYSICAL"}
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 flex items-center gap-2">
                <DollarSign size={14} /> Prix (€)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={form.prix}
                onChange={(e) => setForm({ ...form, prix: Number(e.target.value) })}
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
              />
            </div>
          </div>

          {/* Fichier numérique */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 flex items-center gap-2">
              <FileText size={14} /> Fichier numérique (PDF)
            </label>
            <div className="flex gap-4 items-start">
              <div className="flex-1">
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileUpload}
                  className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#d2a679] file:text-black hover:file:bg-[#e2c275] transition-all"
                />
                {uploadingFile && (
                  <p className="text-xs text-[#d2a679] mt-2">Lecture du fichier en cours...</p>
                )}
                {form.fichierNumerique && !uploadingFile && (
                  <p className="text-xs text-green-400 mt-2">✓ Fichier chargé</p>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="url"
                  value={form.fichierNumerique.startsWith("data:") ? "" : form.fichierNumerique}
                  onChange={(e) => setForm({ ...form, fichierNumerique: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
                  placeholder="Ou collez une URL externe (PDF)"
                />
              </div>
            </div>
            <p className="text-[10px] text-gray-500 mt-2">
              Max 5MB pour l'upload direct. Pour les fichiers plus lourds, utilisez une URL externe (Google Drive, Dropbox, etc.).
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || uploadingFile}
            className="bg-[#d2a679] hover:bg-[#e2c275] text-black px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <Upload size={18} />
            {loading ? "Ajout en cours..." : "Ajouter à la collection"}
          </button>
        </form>
      </div>

      {/* Liste des livres */}
      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#1c1512]">
          <h3 className="text-lg font-serif font-bold text-[#e2c275]">Rayonnage Local</h3>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{books.length} Livres</span>
        </div>

        {updateTarget && (
          <div className="p-6 border-b border-white/5 bg-black/20">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">
              Mettre à jour le PDF
            </p>
            <p className="text-white font-bold text-sm mb-4 truncate">
              {updateTarget.titre}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                value={updateDesc}
                onChange={(e) => setUpdateDesc(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#d2a679] transition-all"
                placeholder="Description (optionnel)"
                rows={3}
              />
              <div>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleUpdatePdf}
                  disabled={updatingFile}
                  className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#d2a679] file:text-black hover:file:bg-[#e2c275] transition-all disabled:opacity-50"
                />
                <p className="text-[10px] text-gray-500 mt-2">
                  Upload un PDF (max 5MB) pour attacher le fichier et générer la couverture automatiquement.
                </p>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setUpdateTarget(null);
                  setUpdateDesc("");
                }}
                className="text-[10px] px-4 py-2 rounded-full font-bold uppercase bg-white/5 text-gray-300 hover:bg-white/10 transition-all"
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        <div className="divide-y divide-white/5">
          {books.length === 0 && (
            <div className="p-20 text-center text-gray-500 italic font-serif">
              Aucun livre dans la collection locale.
            </div>
          )}
          {books.map((book) => (
            <div key={book._id} className="p-4 flex items-center gap-6 hover:bg-white/5 transition-colors">
              <div className="w-10 h-14 rounded overflow-hidden border border-white/10 shrink-0">
                {book.couverture ? (
                  <img src={book.couverture} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-black/40 flex items-center justify-center">
                    <ImageIcon size={16} className="text-gray-600" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm truncate">{book.titre}</p>
                <p className="text-xs text-gray-500">{book.auteur}</p>
                <p className="text-[10px] text-[#d2a679]/60">{book.categorie || "Général"}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-mono text-[#e2c275]">{book.prix?.toFixed(2) || "0.00"} €</p>
                  <p className="text-[10px] text-gray-500">Stock: {book.stock}</p>
                </div>
                {book.fichierNumerique && (
                  <span className="text-[10px] px-2 py-1 rounded-full bg-blue-500/10 text-blue-400 font-bold uppercase">
                    Numérique
                  </span>
                )}
                <button
                  onClick={() => toggleDisponible(book)}
                  className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase ${
                    book.disponible
                      ? "bg-green-400/10 text-green-400"
                      : "bg-red-400/10 text-red-400"
                  }`}
                >
                  {book.disponible ? "Disponible" : "Indisponible"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUpdateTarget(book);
                    setUpdateDesc(book.description || "");
                  }}
                  className="text-[10px] px-3 py-1 rounded-full font-bold uppercase bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-all"
                >
                  Mettre à jour PDF
                </button>
                <button
                  onClick={() => deleteBook(book._id)}
                  className="text-red-400/70 hover:text-red-400 p-2 hover:bg-red-400/10 rounded-full transition-all"
                  title="Supprimer"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
