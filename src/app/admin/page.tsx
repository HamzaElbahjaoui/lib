"use client";

import { useState, useEffect } from "react";
import {
  Search, Book, BookOpen, Users, UserPlus, Trash2, Shield, User, Globe,
  CheckCircle, XCircle, BarChart3, TrendingUp, DollarSign, Clock, LayoutDashboard,
  BookmarkCheck, Filter, ChevronRight, Edit3, RefreshCw, Plus, Sparkles, Star
} from "lucide-react";
import Link from "next/link";

type TabKey = "stats" | "reservations" | "books" | "carousel" | "exclusive" | "librarians" | "users";

interface LocalBook {
  _id: string;
  titre: string;
  auteur: string;
  couverture?: string;
  openLibraryKey: string;
  categorie?: string;
  disponible: boolean;
  stock: number;
  prix?: number;
}

interface AppUser {
  _id: string;
  nom: string;
  email: string;
  role: "ADMIN" | "LIBRARIAN" | "USER";
  isVerified: boolean;
  createdAt: string;
}

interface Reservation {
  _id: string;
  userNom: string;
  userEmail: string;
  titre: string;
  auteur: string;
  status: "pending" | "approved" | "rejected" | "returned" | "pending_pickup" | "loaned";
  prix: number;
  createdAt: string;
  openLibraryKey: string;
}

// ─── Onglet Statistiques ──────────────────────────────────────────
function StatsTab() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(r => r.json())
      .then(d => { setStats(d); setLoading(false); });
  }, []);

  if (loading) return <div className="py-20 text-center"><Loader /></div>;

  const statusBars = (stats?.byStatus || [])
    .map((s: any) => ({ key: s._id, count: Number(s.count || 0) }))
    .sort((a: any, b: any) => b.count - a.count);
  const maxStatus = Math.max(1, ...statusBars.map((s: any) => s.count));

  const catBars = (stats?.byCat || [])
    .map((c: any) => ({ key: c._id || "Général", count: Number(c.count || 0) }))
    .slice(0, 8);
  const maxCat = Math.max(1, ...catBars.map((c: any) => c.count));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Cartes de synthèse */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-6 border-[#d2a679]/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400"><BookOpen size={24} /></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Demandes</span>
          </div>
          <p className="text-3xl font-bold text-white font-mono">{stats?.total || 0}</p>
          <p className="text-xs text-gray-400 mt-1">Réservations totales</p>
        </div>
        <div className="glass-card p-6 border-[#d2a679]/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-400"><DollarSign size={24} /></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Revenus</span>
          </div>
          <p className="text-3xl font-bold text-white font-mono">{(stats?.totalRevenu || 0).toFixed(2)} €</p>
          <p className="text-xs text-gray-400 mt-1">Montant encaissé</p>
        </div>
        <div className="glass-card p-6 border-[#d2a679]/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-yellow-500/10 rounded-xl text-yellow-400"><Clock size={24} /></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">En attente</span>
          </div>
          <p className="text-3xl font-bold text-white font-mono">{stats?.byStatus?.find((s: any) => s._id === "pending")?.count || 0}</p>
          <p className="text-xs text-gray-400 mt-1">À traiter</p>
        </div>
        <div className="glass-card p-6 border-[#d2a679]/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400"><TrendingUp size={24} /></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Taux</span>
          </div>
          <p className="text-3xl font-bold text-white font-mono">
            {stats?.total > 0 ? Math.round((stats?.byStatus?.find((s: any) => s._id === "approved")?.count || 0) / stats.total * 100) : 0}%
          </p>
          <p className="text-xs text-gray-400 mt-1">Approbation</p>
        </div>
        <div className="glass-card p-6 border-[#d2a679]/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400"><BookOpen size={24} /></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Vues</span>
          </div>
          <p className="text-3xl font-bold text-white font-mono">{stats?.totalViews || 0}</p>
          <p className="text-xs text-gray-400 mt-1">Livres consultés</p>
        </div>

        <div className="glass-card p-6 border-[#d2a679]/10">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400"><Users size={24} /></div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Visiteurs</span>
          </div>
          <p className="text-3xl font-bold text-white font-mono">{stats?.visitorsTotal || 0}</p>
          <p className="text-xs text-gray-400 mt-1">Total (uniques)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Livres */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-serif font-bold text-[#e2c275] mb-6 flex items-center gap-2">
            <BarChart3 size={20} /> Ouvrages les plus demandés
          </h3>
          <div className="space-y-4">
            {stats?.topBooks?.map((b: any, i: number) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-10 h-14 bg-black/40 rounded overflow-hidden shrink-0 border border-white/5">
                  <img src={b.couverture} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-bold truncate group-hover:text-[#d2a679] transition-colors">{b.titre}</p>
                  <p className="text-[10px] text-gray-500 uppercase">{b.count} réservations</p>
                </div>
                <div className="h-1 bg-[#d2a679]/20 flex-1 max-w-[100px] rounded-full overflow-hidden">
                  <div className="h-full bg-[#d2a679]" style={{ width: `${(b.count / stats.topBooks[0].count) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Livres Consultés */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-serif font-bold text-[#e2c275] mb-6 flex items-center gap-2">
            <BookOpen size={20} /> Livres les plus consultés
          </h3>
          <div className="space-y-4">
            {stats?.topConsultedBooks?.map((b: any, i: number) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-10 h-14 bg-black/40 rounded overflow-hidden shrink-0 border border-white/5">
                  <img src={b.couverture} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-bold truncate group-hover:text-[#d2a679] transition-colors">{b.titre}</p>
                  <p className="text-[10px] text-gray-500 uppercase">{b.count} vues</p>
                </div>
                <div className="h-1 bg-[#d2a679]/20 flex-1 max-w-[100px] rounded-full overflow-hidden">
                  <div className="h-full bg-[#d2a679]" style={{ width: `${(b.count / stats.topConsultedBooks[0].count) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Par Catégorie */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-serif font-bold text-[#e2c275] mb-6 flex items-center gap-2">
            <Filter size={20} /> Intérêts du public par genre
          </h3>
          <div className="space-y-3">
            {stats?.byCat?.map((c: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <span className="text-sm text-gray-300">{c._id || "Général"}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-[#d2a679] font-bold">{c.count}</span>
                  <span className="text-[10px] text-gray-500">({(c.totalRevenu || 0).toFixed(2)} €)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-serif font-bold text-[#e2c275] mb-6 flex items-center gap-2">
            <BarChart3 size={20} /> Statuts des demandes
          </h3>
          <div className="flex items-end gap-3 h-44">
            {statusBars.map((s: any) => (
              <div key={s.key} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-white/5 rounded-lg overflow-hidden h-32 flex items-end">
                  <div
                    className="w-full bg-[#d2a679]"
                    style={{ height: `${Math.round((s.count / maxStatus) * 100)}%` }}
                  />
                </div>
                <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold truncate w-full text-center">{s.key}</div>
                <div className="text-xs font-mono text-[#e2c275]">{s.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-serif font-bold text-[#e2c275] mb-6 flex items-center gap-2">
          <Filter size={20} /> Tendances par genre (Top 8)
        </h3>
        <div className="space-y-3">
          {catBars.map((c: any) => (
            <div key={c.key} className="flex items-center gap-4">
              <div className="w-40 text-xs text-gray-300 truncate">{c.key}</div>
              <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-[#d2a679]" style={{ width: `${Math.round((c.count / maxCat) * 100)}%` }} />
              </div>
              <div className="w-12 text-right text-xs font-mono text-[#e2c275]">{c.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Onglet Réservations ──────────────────────────────────────────
function ReservationsTab() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const fetchReservations = async () => {
    const res = await fetch("/api/reservations");
    const data = await res.json();
    setReservations(data.reservations || []);
    setLoading(false);
  };

  useEffect(() => { fetchReservations(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/reservations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reservationId: id, status }),
    });
    if (res.ok) fetchReservations();
  };

  const filtered = filter === "all" ? reservations : reservations.filter(r => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {["all", "pending", "pending_pickup", "approved", "loaned", "rejected", "returned"].map(f => (
          <button
            key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all border ${filter === f ? "bg-[#d2a679] text-[#1c1512] border-[#d2a679]" : "bg-white/5 text-gray-400 border-white/10 hover:border-[#d2a679]/40"}`}
          >
            {f === "all" ? "Toutes" : f}
          </button>
        ))}
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/40 text-[#d2a679] text-[10px] uppercase tracking-[0.2em] font-bold border-b border-[#d2a679]/10">
              <th className="p-4">Utilisateur</th>
              <th className="p-4">Ouvrage</th>
              <th className="p-4">Statut</th>
              <th className="p-4">Tarif</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-white/5">
            {filtered.map(r => (
              <tr key={r._id} className="hover:bg-white/5 transition-colors group">
                <td className="p-4">
                  <p className="text-white font-bold">{r.userNom}</p>
                  <p className="text-[10px] text-gray-500">{r.userEmail}</p>
                </td>
                <td className="p-4">
                  <p className="text-gray-300 font-serif line-clamp-1">{r.titre}</p>
                  <p className="text-[10px] text-gray-500">{r.auteur}</p>
                </td>
                <td className="p-4">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    r.status === "approved"
                      ? "text-green-400 bg-green-400/10"
                      : r.status === "pending"
                        ? "text-yellow-400 bg-yellow-400/10"
                        : r.status === "pending_pickup"
                          ? "text-amber-400 bg-amber-400/10"
                          : r.status === "loaned"
                            ? "text-blue-400 bg-blue-400/10"
                            : r.status === "returned"
                              ? "text-gray-300 bg-white/10"
                              : "text-red-400 bg-red-400/10"
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="p-4 font-mono text-[#e2c275]">{r.prix.toFixed(2)} €</td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2">
                    {r.status === "pending" && (
                      <>
                        <button onClick={() => updateStatus(r._id, "approved")} className="p-2 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors" title="Approuver"><CheckCircle size={16} /></button>
                        <button onClick={() => updateStatus(r._id, "rejected")} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Refuser"><XCircle size={16} /></button>
                      </>
                    )}
                    {r.status === "pending_pickup" && (
                      <>
                        <button onClick={() => updateStatus(r._id, "loaned")} className="p-2 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors" title="Marquer comme prêté"><CheckCircle size={16} /></button>
                        <button onClick={() => updateStatus(r._id, "rejected")} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Annuler"><XCircle size={16} /></button>
                      </>
                    )}
                    {r.status === "approved" && (
                      <button onClick={() => updateStatus(r._id, "returned")} className="p-2 text-gray-400 hover:bg-white/10 rounded-lg transition-colors" title="Marquer comme rendu"><RefreshCw size={16} /></button>
                    )}
                    {r.status === "loaned" && (
                      <button onClick={() => updateStatus(r._id, "returned")} className="p-2 text-gray-400 hover:bg-white/10 rounded-lg transition-colors" title="Marquer comme rendu"><RefreshCw size={16} /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="p-20 text-center text-gray-500 italic font-serif">Aucune demande trouvée dans cette catégorie.</div>}
      </div>
    </div>
  );
}

// ─── Onglet Livres (Version Améliorée avec Tarification) ──────────
function BooksTab() {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [localBooks, setLocalBooks] = useState<LocalBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editingPrice, setEditingPrice] = useState<{id: string, prix: number} | null>(null);

  const fetchLocalBooks = async () => {
    try {
      const res = await fetch("/api/books");
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Erreur lors du chargement des livres.");
      setLocalBooks(data.books || []);
    } catch (err: any) {
      setError(err.message || "Erreur lors du chargement des livres.");
    }
  };

  useEffect(() => { fetchLocalBooks(); }, []);

  const searchOpenLibrary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=10&fields=key,title,author_name,cover_i,subject`);
      const data = await res.json();
      const books = (data.docs || []).map((d: any) => ({
        openLibraryKey: d.key.replace("/works/", ""),
        titre: d.title,
        auteur: d.author_name?.[0] || "Inconnu",
        couverture: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
        categorie: d.subject?.[0] || "Général",
      }));
      setSearchResults(books);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const updateBook = async (bookId: string, updates: any) => {
    setMessage("");
    setError("");
    const res = await fetch("/api/books", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId, ...updates }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.message || "Erreur lors de la mise à jour du livre.");
      return;
    }
    setMessage(data?.message || "Livre mis à jour.");
    fetchLocalBooks();
    setEditingPrice(null);
  };

  const addToCollection = async (book: any) => {
    setMessage("");
    setError("");
    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...book, disponible: true, stock: 1, prix: 0 }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.message || "Erreur lors de l'ajout du livre.");
      return;
    }
    setMessage(data?.message || `"${book.titre}" ajouté.`);
    fetchLocalBooks();
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      {error && (
        <div className="glass-card p-4 border border-red-500/30 bg-red-500/5">
          <p className="text-red-400 font-semibold">{error}</p>
        </div>
      )}
      {message && (
        <div className="glass-card p-4 border border-green-500/30 bg-green-500/5">
          <p className="text-green-400 font-semibold">{message}</p>
        </div>
      )}

      <div className="glass-card p-6 border-[#d2a679]/20 bg-[#2b1f1a]/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-serif font-bold text-[#e2c275]">Ajout / Upload de livres locaux</h3>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mt-1">
            Pour ajouter un livre local avec fichier (PDF/EPUB/TXT), utilisez l'espace Bibliothécaire.
          </p>
        </div>
        <Link
          href="/bibliothecaire"
          className="bg-[#d2a679] hover:bg-[#e2c275] text-black px-6 py-3 rounded-xl font-bold transition-all text-center"
        >
          Ouvrir l'Espace Bibliothécaire
        </Link>
      </div>
      <div className="glass-card p-6 border-[#d2a679]/20 bg-[#2b1f1a]/50">
        <h2 className="text-xl font-serif font-bold text-[#e2c275] mb-5 flex items-center gap-2">
          <Globe size={20} /> Acquisition d'ouvrages
        </h2>
        <form onSubmit={searchOpenLibrary} className="flex gap-3">
          <input
            type="text" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher sur Open Library (titre, auteur...)"
            className="flex-1 bg-black/20 border border-[#d2a679]/20 rounded-xl py-3 px-5 text-white focus:outline-none focus:border-[#d2a679] transition-all"
          />
          <button type="submit" disabled={loading} className="bg-[#d2a679] hover:bg-[#e2c275] text-[#1c1512] px-8 rounded-xl font-bold transition-all disabled:opacity-50">
            {loading ? "Recherche..." : "Chercher"}
          </button>
        </form>
      </div>

      {searchResults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {searchResults.map((book: any, idx) => {
            const alreadyIn = localBooks.some(lb => lb.openLibraryKey === book.openLibraryKey);
            return (
              <div key={idx} className="glass-card flex p-4 gap-4 border-white/5 hover:border-[#d2a679]/30 transition-all">
                <div className="w-16 h-24 bg-black/40 rounded overflow-hidden border border-white/10 shrink-0">
                  <img src={book.couverture} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <h4 className="text-white font-bold text-xs truncate">{book.titre}</h4>
                  <p className="text-[10px] text-[#d2a679]/60">{book.auteur}</p>
                  <button
                    onClick={() => addToCollection(book)}
                    disabled={alreadyIn}
                    className={`text-[10px] py-1.5 rounded uppercase tracking-widest font-bold border ${alreadyIn ? "border-green-500/30 text-green-400" : "border-[#d2a679]/40 text-[#d2a679] hover:bg-[#d2a679] hover:text-black"}`}
                  >
                    {alreadyIn ? "En collection" : "Ajouter"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#1c1512]">
          <h3 className="text-lg font-serif font-bold text-[#e2c275]">Rayonnage Local</h3>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{localBooks.length} Livres</span>
        </div>
        <div className="divide-y divide-white/5">
          {localBooks.map(book => (
            <div key={book._id} className="p-4 flex items-center gap-6 hover:bg-white/5 transition-colors">
              <div className="w-10 h-14 rounded overflow-hidden border border-white/10 shrink-0">
                <img src={book.couverture} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm truncate">{book.titre}</p>
                <p className="text-xs text-gray-500">{book.auteur}</p>
              </div>
              
              {/* Tarification */}
              <div className="flex items-center gap-3">
                {editingPrice?.id === book._id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number" step="0.01" value={editingPrice.prix}
                      onChange={e => setEditingPrice({...editingPrice, prix: Number(e.target.value)})}
                      className="w-20 bg-black/40 border border-[#d2a679] rounded px-2 py-1 text-xs text-white"
                    />
                    <button onClick={() => updateBook(book._id, { prix: editingPrice.prix })} className="text-green-400"><CheckCircle size={16} /></button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setEditingPrice({id: book._id, prix: book.prix || 0})}>
                    <span className="text-sm font-mono text-[#e2c275]">{book.prix?.toFixed(2) || "0.00"} €</span>
                    <Edit3 size={12} className="text-gray-600 group-hover:text-[#d2a679] opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
                )}
              </div>

              <button
                onClick={() => updateBook(book._id, { disponible: !book.disponible })}
                className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase ${book.disponible ? "bg-green-400/10 text-green-400" : "bg-red-400/10 text-red-400"}`}
              >
                {book.disponible ? "Disponible" : "Indisponible"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Onglet Carrousel Accueil (Live Management) ──────────────────
function CarouselTab() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const [activeSection, setActiveSection] = useState("classic_literature");
  const [localBooks, setLocalBooks] = useState<LocalBook[]>([]);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [olResults, setOlResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [autoSuggestions, setAutoSuggestions] = useState<any[]>([]);

  const sectionOptions = [
    { id: "classic_literature", label: "Classiques Littéraires", icon: <Book size={14}/> },
    { id: "philosophy", label: "Philosophie & Pensée", icon: <Globe size={14}/> },
    { id: "history", label: "Histoire du Monde", icon: <Clock size={14}/> },
    { id: "science", label: "Sciences & Nature", icon: <TrendingUp size={14}/> },
    { id: "poetry", label: "Poésie & Vers", icon: <Sparkles size={14}/> },
    { id: "art", label: "Arts & Design", icon: <Edit3 size={14}/> },
    { id: "biography", label: "Biographies", icon: <User size={14}/> },
    { id: "manga", label: "Mangas Populaires", icon: <BookOpen size={14}/> },
    { id: "comics", label: "Comics & BD", icon: <LayoutDashboard size={14}/> },
  ];

  const fetchItems = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/carousel", { cache: 'no-store' });
    const data = await res.json();
    if (res.ok) setItems(data.items || []);
    setLoading(false);
  };

  const fetchLocalBooks = async () => {
    const res = await fetch("/api/books", { cache: 'no-store' });
    const data = await res.json();
    if (res.ok) setLocalBooks(data.books || []);
  };

  const fetchAutoSuggestions = async (section: string) => {
    try {
      const url = `https://openlibrary.org/subjects/${encodeURIComponent(section)}.json?limit=18`;
      const res = await fetch(`/api/proxy?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      const works = Array.isArray(data?.works) ? data.works : [];
      const formatted = works.map((w: any) => ({
        openLibraryKey: (w.key || "").replace("/works/", ""),
        titre: w.title,
        auteur: w.authors?.[0]?.name || "Auteur inconnu",
        couverture: w.cover_id ? `https://covers.openlibrary.org/b/id/${w.cover_id}-M.jpg` : null,
        categorie: section,
        isAuto: true
      }));
      setAutoSuggestions(formatted);
    } catch (e) {
      console.error(e);
      setAutoSuggestions([]);
    }
  };

  const handleFixAll = async () => {
    setLoading(true);
    let successCount = 0;
    for (const book of autoSuggestions) {
      const body = {
        bookId: book.openLibraryKey,
        openLibraryKey: book.openLibraryKey,
        titre: book.titre,
        auteur: book.auteur,
        couverture: book.couverture,
        categorie: book.categorie,
        sectionId: activeSection
      };
      const res = await fetch("/api/admin/carousel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) successCount++;
    }
    setMessage(`${successCount} livres ont été ajoutés à votre gestion manuelle.`);
    setIsError(false);
    fetchItems();
  };

  useEffect(() => { 
    fetchItems(); 
    fetchLocalBooks(); 
  }, []);

  useEffect(() => {
    if (items.filter(it => it.sectionId === activeSection).length === 0) {
      fetchAutoSuggestions(activeSection);
    } else {
      setAutoSuggestions([]);
    }
  }, [activeSection, items]);

  const handleUniversalSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setIsSearching(true);
    setOlResults([]);
    try {
      const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(searchTerm)}&limit=12&fields=key,title,author_name,cover_i,subject`);
      const data = await res.json();
      const books = (data.docs || []).map((d: any) => ({
        openLibraryKey: (d.key || "").replace("/works/", "").replace("/books/", ""),
        titre: d.title,
        auteur: d.author_name?.[0] || "Inconnu",
        couverture: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
        categorie: d.subject?.[0] || "Général",
      })).filter((b: any) => b.openLibraryKey && b.titre);
      setOlResults(books);
    } catch (err) { console.error(err); } 
    finally { setIsSearching(false); }
  };

  const addToCarousel = async (book: any, isLocal: boolean) => {
    setMessage("");
    const body = {
      bookId: isLocal ? book._id : book.openLibraryKey,
      openLibraryKey: book.openLibraryKey,
      titre: book.titre,
      auteur: book.auteur,
      couverture: book.couverture,
      categorie: book.categorie,
      sectionId: activeSection
    };

    const res = await fetch("/api/admin/carousel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setMessage(`"${book.titre}" sauvegardé dans cette catégorie.`);
      setIsError(false);
      fetchItems();
    } else {
      const data = await res.json();
      setMessage(data.message || "Erreur lors de la sauvegarde");
      setIsError(true);
    }
  };

  const removeItem = async (itemId: string) => {
    const res = await fetch("/api/admin/carousel", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId }),
    });
    if (res.ok) fetchItems();
  };

  const activeItems = items.filter(it => it.sectionId === activeSection);
  const filteredLocal = localBooks.filter(b => 
    b.titre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.auteur.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 6);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      
      {/* Category Navigation */}
      <div className="glass-card p-1 rounded-2xl flex flex-wrap gap-1 bg-[#1c1512]/50 border-white/5">
        {sectionOptions.map(sec => (
          <button
            key={sec.id}
            onClick={() => setActiveSection(sec.id)}
            className={`flex-1 min-w-[140px] px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${activeSection === sec.id ? 'bg-[#d2a679] text-[#1c1512] shadow-xl scale-[1.02]' : 'text-[#d2a679]/40 hover:text-[#d2a679] hover:bg-white/5'}`}
          >
            {sec.icon} {sec.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Panel: Active Content or Live Suggestions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8 border-[#d2a679]/10 relative overflow-hidden">
             <div className="flex items-center justify-between mb-10">
               <div>
                 <h3 className="text-2xl font-serif font-bold text-[#e2c275]">{sectionOptions.find(s=>s.id===activeSection)?.label}</h3>
                 <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold mt-1">
                   {activeItems.length > 0 ? "Votre sélection manuelle" : "Suggestions automatiques (Live sur l'accueil)"}
                 </p>
               </div>
               <div className="flex items-center gap-3">
                 {autoSuggestions.length > 0 && (
                   <button 
                     onClick={handleFixAll}
                     className="flex items-center gap-2 bg-[#d2a679] text-black px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg"
                   >
                     <Shield size={14}/> Prendre le contrôle
                   </button>
                 )}
                 <button onClick={fetchItems} className="p-2 text-[#d2a679]/40 hover:text-[#d2a679] transition-all"><RefreshCw size={16} className={loading ? 'animate-spin' : ''}/></button>
                 <span className="bg-[#d2a679]/10 text-[#d2a679] px-4 py-1 rounded-full text-[10px] font-black">{activeItems.length || autoSuggestions.length} LIVRES</span>
               </div>
             </div>

             {loading && items.length === 0 ? (
               <div className="py-20 text-center"><RefreshCw className="animate-spin text-[#d2a679] mx-auto" /></div>
             ) : (
               <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                 {(activeItems.length > 0 ? activeItems : autoSuggestions).map((item, idx) => (
                   <div key={item._id || idx} className={`group relative glass-card p-3 border-white/5 transition-all ${item.isAuto ? 'opacity-70 hover:opacity-100 grayscale hover:grayscale-0' : 'border-[#d2a679]/20'}`}>
                      <div className="relative aspect-[3/4.5] rounded-lg overflow-hidden mb-4 shadow-xl">
                        {item.couverture ? (
                          <img src={item.couverture} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        ) : (
                          <div className="w-full h-full bg-black/40 flex items-center justify-center text-[10px] text-gray-600 p-4 text-center">{item.titre}</div>
                        )}
                        
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center p-4">
                           {item.isAuto ? (
                             <button 
                               onClick={() => addToCarousel(item, false)}
                               className="bg-[#d2a679] text-black px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2"
                             >
                               <Plus size={14}/> Fixer à l'accueil
                             </button>
                           ) : (
                             <button 
                               onClick={() => removeItem(item._id)}
                               className="bg-red-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2"
                             >
                               <Trash2 size={14}/> Supprimer
                             </button>
                           )}
                        </div>

                        {item.isAuto && (
                          <div className="absolute top-2 left-2 bg-[#d2a679] text-black text-[8px] font-black px-2 py-0.5 rounded uppercase">Suggestion</div>
                        )}
                      </div>
                      <h4 className="text-white font-bold text-xs truncate mb-1">{item.titre}</h4>
                      <p className="text-[10px] text-[#d2a679]/60 truncate">{item.auteur}</p>
                   </div>
                 ))}
               </div>
             )}
          </div>
        </div>

        {/* Right Panel: Add New Content */}
        <div className="space-y-6">
          <div className="glass-card p-6 border-[#d2a679]/10">
            <h3 className="text-sm font-black uppercase tracking-widest text-[#d2a679] mb-6">Ajouter manuellement</h3>
            
            <form onSubmit={handleUniversalSearch} className="relative mb-8">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input 
                type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                placeholder="Titre, auteur, fonds..."
                className="w-full bg-black/30 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#d2a679] transition-all"
              />
            </form>

            {message && (
              <div className={`p-4 rounded-xl mb-6 text-[10px] font-bold uppercase tracking-widest border ${isError ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-green-500/10 border-green-500/20 text-green-400'}`}>
                {message}
              </div>
            )}

            <div className="space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
               {searchTerm && filteredLocal.length > 0 && (
                 <div>
                   <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-3">Fonds Local</p>
                   {filteredLocal.map(b => (
                     <div key={b._id} className="flex items-center gap-3 p-2 mb-2 rounded-xl bg-white/5 border border-white/5 hover:border-[#d2a679]/30 transition-all">
                       <div className="w-10 h-14 bg-black rounded overflow-hidden shrink-0">
                         {b.couverture ? <img src={b.couverture} alt="" className="w-full h-full object-cover" /> : null}
                       </div>
                       <div className="flex-1 min-w-0">
                         <h5 className="text-white font-bold text-[10px] truncate">{b.titre}</h5>
                         <p className="text-[9px] text-gray-500">{b.auteur}</p>
                       </div>
                       <button onClick={() => addToCarousel(b, true)} className="p-2 bg-[#d2a679]/10 text-[#d2a679] rounded-lg hover:bg-[#d2a679] hover:text-black transition-all"><Plus size={16} /></button>
                     </div>
                   ))}
                 </div>
               )}

               {olResults.length > 0 && (
                 <div>
                   <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-3">Archives Mondiales</p>
                   {olResults.map((b, idx) => (
                     <div key={idx} className="flex items-center gap-3 p-2 mb-2 rounded-xl bg-white/5 border border-white/5 hover:border-[#d2a679]/30 transition-all">
                       <div className="w-10 h-14 bg-black rounded overflow-hidden shrink-0">
                         {b.couverture ? <img src={b.couverture} alt="" className="w-full h-full object-cover" /> : null}
                       </div>
                       <div className="flex-1 min-w-0">
                         <h5 className="text-white font-bold text-[10px] truncate">{b.titre}</h5>
                         <p className="text-[9px] text-gray-500">{b.auteur}</p>
                       </div>
                       <button onClick={() => addToCarousel(b, false)} className="p-2 bg-[#d2a679]/10 text-[#d2a679] rounded-lg hover:bg-[#d2a679] hover:text-black transition-all"><Plus size={16} /></button>
                     </div>
                   ))}
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


// ─── Onglets Librarians & Users (Styles harmonisés) ────────────────
function LibrariansTab() {
  const [form, setForm] = useState({ nom: "", email: "", password: "" });
  const [librarians, setLibrarians] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const fetchLibrarians = async () => {
    const res = await fetch("/api/users");
    const data = await res.json();
    setLibrarians((data.users || []).filter((u: AppUser) => u.role === "LIBRARIAN"));
  };
  useEffect(() => { fetchLibrarians(); }, []);

  const handleEnroll = async () => {
    if (!form.nom || !form.email || !form.password) {
      setMessage("Veuillez remplir tous les champs.");
      setIsError(true);
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage(`Bibliothécaire "${form.nom}" enrôlé avec succès.`);
      setIsError(false);
      setForm({ nom: "", email: "", password: "" });
      fetchLibrarians();
    } catch (err: any) {
      setMessage(err.message || "Erreur lors de l'enrôlement.");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className={`glass-card p-4 border ${isError ? "border-red-500/30 bg-red-500/5" : "border-green-500/30 bg-green-500/5"}`}>
          <p className={`font-semibold ${isError ? "text-red-400" : "text-green-400"}`}>{message}</p>
        </div>
      )}
      <div className="glass-card p-6 border-[#d2a679]/20">
        <h3 className="text-lg font-serif font-bold text-[#e2c275] mb-4">Recrutement Bibliothécaire</h3>
        <div className="flex flex-col md:flex-row gap-4">
          <input placeholder="Nom" className="flex-1 bg-black/20 border border-white/10 rounded-lg p-3 text-white" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} />
          <input placeholder="Email" type="email" className="flex-1 bg-black/20 border border-white/10 rounded-lg p-3 text-white" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          <input placeholder="Mot de passe" type="password" className="flex-1 bg-black/20 border border-white/10 rounded-lg p-3 text-white" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          <button onClick={handleEnroll} disabled={loading} className="bg-[#d2a679] hover:bg-[#e2c275] text-black px-6 rounded-lg font-bold transition-all disabled:opacity-50">
            {loading ? "Enrôlement..." : "Enrôler"}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {librarians.map(l => (
          <div key={l._id} className="glass-card p-4 flex items-center justify-between">
            <div><p className="text-white font-bold">{l.nom}</p><p className="text-xs text-gray-500">{l.email}</p></div>
            <Shield className="text-[#d2a679]" size={20} />
          </div>
        ))}
      </div>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const fetchUsers = async () => {
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers((data.users || []).filter((u: AppUser) => u.role === "USER"));
  };
  useEffect(() => { fetchUsers(); }, []);
  return (
    <div className="glass-card overflow-hidden">
      <div className="divide-y divide-white/5">
        {users.map(u => (
          <div key={u._id} className="p-4 flex items-center justify-between hover:bg-white/5">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#d2a679]/10 border border-[#d2a679]/20 flex items-center justify-center text-[#d2a679]"><User size={20} /></div>
              <div><p className="text-white font-bold">{u.nom}</p><p className="text-xs text-gray-500">{u.email}</p></div>
            </div>
            <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase ${u.isVerified ? "text-green-400 bg-green-400/10" : "text-gray-500 bg-gray-500/10"}`}>
              {u.isVerified ? "Vérifié" : "En attente"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Onglet Collection Exclusive ──────────────────────────────────
function ExclusiveTab() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCategoryLabel, setEditCategoryLabel] = useState("");
  const [editRating, setEditRating] = useState(4.8);

  const [localBooks, setLocalBooks] = useState<LocalBook[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [olResults, setOlResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [categoryLabel, setCategoryLabel] = useState("Classiques");
  const [rating, setRating] = useState(4.8);

  const getDetailsHref = (book: any, isLocal: boolean) => {
    if (isLocal) return `/books/local-${book._id}`;
    return `/books/${book.openLibraryKey}`;
  };

  const fetchItems = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/exclusive", { cache: 'no-store' });
    const data = await res.json();
    if (res.ok) setItems(data.items || []);
    setLoading(false);
  };

  const fetchLocalBooks = async () => {
    const res = await fetch("/api/books", { cache: 'no-store' });
    const data = await res.json();
    if (res.ok) setLocalBooks(data.books || []);
  };

  useEffect(() => {
    fetchItems();
    fetchLocalBooks();
  }, []);

  const handleUniversalSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setIsSearching(true);
    setOlResults([]);
    try {
      const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(searchTerm)}&limit=12&fields=key,title,author_name,cover_i,subject`);
      const data = await res.json();
      const books = (data.docs || []).map((d: any) => ({
        openLibraryKey: (d.key || "").replace("/works/", "").replace("/books/", ""),
        titre: d.title,
        auteur: d.author_name?.[0] || "Inconnu",
        couverture: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
        categorie: d.subject?.[0] || "Général",
      })).filter((b: any) => b.openLibraryKey && b.titre);
      setOlResults(books);
    } catch (err) { console.error(err); }
    finally { setIsSearching(false); }
  };

  const addExclusive = async (book: any, isLocal: boolean) => {
    setMessage("");
    const body = {
      bookId: isLocal ? book._id : book.openLibraryKey,
      openLibraryKey: book.openLibraryKey,
      titre: book.titre,
      auteur: book.auteur,
      couverture: book.couverture,
      categoryLabel,
      rating,
    };

    const res = await fetch("/api/admin/exclusive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setMessage(`"${book.titre}" ajouté à la collection exclusive.`);
      setIsError(false);
      fetchItems();
    } else {
      const data = await res.json();
      setMessage(data.message || "Erreur lors de l'ajout");
      setIsError(true);
    }
  };

  const removeItem = async (itemId: string) => {
    const res = await fetch("/api/admin/exclusive", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId }),
    });
    if (res.ok) fetchItems();
  };

  const saveEdit = async () => {
    if (!editingId) return;
    const res = await fetch("/api/admin/exclusive", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemId: editingId,
        categoryLabel: editCategoryLabel,
        rating: editRating,
      }),
    });

    if (res.ok) {
      setEditingId(null);
      setMessage("Modifications enregistrées.");
      setIsError(false);
      fetchItems();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data.message || "Erreur lors de la mise à jour");
      setIsError(true);
    }
  };

  const filteredLocal = localBooks.filter(b =>
    b.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.auteur.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 6);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Panel: Active Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8 border-[#d2a679]/10 relative overflow-hidden">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-2xl font-serif font-bold text-[#e2c275]">Collection Exclusive</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold mt-1">
                  {items.length > 0 ? "Votre sélection manuelle" : "Aucun livre sélectionné"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={fetchItems} className="p-2 text-[#d2a679]/40 hover:text-[#d2a679] transition-all"><RefreshCw size={16} className={loading ? 'animate-spin' : ''}/></button>
                <span className="bg-[#d2a679]/10 text-[#d2a679] px-4 py-1 rounded-full text-[10px] font-black">{items.length} LIVRES</span>
              </div>
            </div>

            {loading && items.length === 0 ? (
              <div className="py-20 text-center"><RefreshCw className="animate-spin text-[#d2a679] mx-auto" /></div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {items.map((item) => (
                  <div key={item._id} className="group relative glass-card p-3 border-white/5 transition-all border-[#d2a679]/20">
                    <Link
                      href={`/books/${item.openLibraryKey || item.bookId}`}
                      className="block relative aspect-[3/4.5] rounded-lg overflow-hidden mb-4 shadow-xl"
                    >
                      {item.couverture ? (
                        <img src={item.couverture} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full bg-black/40 flex items-center justify-center text-[10px] text-gray-600 p-4 text-center">{item.titre}</div>
                      )}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center p-4">
                        <div className="flex flex-col gap-2 w-full max-w-[220px]">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setEditingId(item._id);
                              setEditCategoryLabel(item.categoryLabel || "");
                              setEditRating(Number(item.rating || 0) || 4.8);
                              setMessage("");
                            }}
                            className="bg-[#d2a679] text-black px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-2"
                          >
                            <Edit3 size={14}/> Modifier
                          </button>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              removeItem(item._id);
                            }}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-2"
                          >
                            <Trash2 size={14}/> Supprimer
                          </button>
                        </div>
                      </div>
                    </Link>
                    <h4 className="text-white font-bold text-xs truncate mb-1">{item.titre}</h4>
                    <p className="text-[10px] text-[#d2a679]/60 truncate">{item.auteur}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[9px] bg-[#d2a679]/10 text-[#d2a679] px-2 py-0.5 rounded uppercase font-bold">{item.categoryLabel}</span>
                      <span className="text-[9px] bg-yellow-500/10 text-yellow-400 px-2 py-0.5 rounded uppercase font-bold">{item.rating}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Add New Content */}
        <div className="space-y-6">
          <div className="glass-card p-6 border-[#d2a679]/10">
            <h3 className="text-sm font-black uppercase tracking-widest text-[#d2a679] mb-6">Ajouter manuellement</h3>

            <div className="space-y-4 mb-6">
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold block mb-1">Catégorie affichée</label>
                <input
                  type="text" value={categoryLabel} onChange={e => setCategoryLabel(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:border-[#d2a679] transition-all"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold block mb-1">Note</label>
                <input
                  type="number" step={0.1} min={0} max={5} value={rating} onChange={e => setRating(Number(e.target.value))}
                  className="w-full bg-black/30 border border-white/10 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:border-[#d2a679] transition-all"
                />
              </div>
            </div>

            <form onSubmit={handleUniversalSearch} className="relative mb-8">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                placeholder="Titre, auteur, fonds..."
                className="w-full bg-black/30 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#d2a679] transition-all"
              />
            </form>

            {message && (
              <div className={`p-4 rounded-xl mb-6 text-[10px] font-bold uppercase tracking-widest border ${isError ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-green-500/10 border-green-500/20 text-green-400'}`}>
                {message}
              </div>
            )}

            <div className="space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
               {searchTerm && filteredLocal.length > 0 && (
                 <div>
                   <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-3">Fonds Local</p>
                   {filteredLocal.map(b => (
                     <div key={b._id} className="flex items-center gap-3 p-2 mb-2 rounded-xl bg-white/5 border border-white/5 hover:border-[#d2a679]/30 transition-all">
                       <Link href={getDetailsHref(b, true)} className="flex items-center gap-3 flex-1 min-w-0">
                         <div className="w-10 h-14 bg-black rounded overflow-hidden shrink-0">
                           {b.couverture ? <img src={b.couverture} alt="" className="w-full h-full object-cover" /> : null}
                         </div>
                         <div className="flex-1 min-w-0">
                           <h5 className="text-white font-bold text-[10px] truncate">{b.titre}</h5>
                           <p className="text-[9px] text-gray-500">{b.auteur}</p>
                         </div>
                       </Link>
                       <button onClick={() => addExclusive(b, true)} className="p-2 bg-[#d2a679]/10 text-[#d2a679] rounded-lg hover:bg-[#d2a679] hover:text-black transition-all"><Plus size={16} /></button>
                     </div>
                   ))}
                 </div>
               )}

               {olResults.length > 0 && (
                 <div>
                   <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-3">Archives Mondiales</p>
                   {olResults.map((b, idx) => (
                     <div key={idx} className="flex items-center gap-3 p-2 mb-2 rounded-xl bg-white/5 border border-white/5 hover:border-[#d2a679]/30 transition-all">
                       <Link href={getDetailsHref(b, false)} className="flex items-center gap-3 flex-1 min-w-0">
                         <div className="w-10 h-14 bg-black rounded overflow-hidden shrink-0">
                           {b.couverture ? <img src={b.couverture} alt="" className="w-full h-full object-cover" /> : null}
                         </div>
                         <div className="flex-1 min-w-0">
                           <h5 className="text-white font-bold text-[10px] truncate">{b.titre}</h5>
                           <p className="text-[9px] text-gray-500">{b.auteur}</p>
                         </div>
                       </Link>
                       <button onClick={() => addExclusive(b, false)} className="p-2 bg-[#d2a679]/10 text-[#d2a679] rounded-lg hover:bg-[#d2a679] hover:text-black transition-all"><Plus size={16} /></button>
                     </div>
                   ))}
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabKey>("stats");

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "stats", label: "Analyses", icon: <LayoutDashboard size={18} /> },
    { key: "reservations", label: "Demandes", icon: <BookmarkCheck size={18} /> },
    { key: "books", label: "Gestion Rayons", icon: <BookOpen size={18} /> },
    { key: "carousel", label: "Carrousel", icon: <LayoutDashboard size={18} /> },
    { key: "exclusive", label: "Collection Exclusive", icon: <Star size={18} /> },
    { key: "librarians", label: "Érudits", icon: <Shield size={18} /> },
    { key: "users", label: "Lecteurs", icon: <Users size={18} /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-serif font-bold text-white mb-2 italic">Bureau de l'Archiviste</h1>
          <p className="text-[#d2a679]/60 font-serif italic">Gouvernance de la Bibliothèque Impériale</p>
        </div>
        <div className="flex gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${
                activeTab === tab.key
                  ? "bg-[#d2a679] text-black shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {tab.icon}
              <span className="hidden lg:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-[500px]">
        {activeTab === "stats" && <StatsTab />}
        {activeTab === "reservations" && <ReservationsTab />}
        {activeTab === "books" && <BooksTab />}
        {activeTab === "carousel" && <CarouselTab />}
        {activeTab === "exclusive" && <ExclusiveTab />}
        {activeTab === "librarians" && <LibrariansTab />}
        {activeTab === "users" && <UsersTab />}
      </div>
    </div>
  );
}

function Loader({ className, size }: { className?: string; size?: number }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${className || ""}`}>
      <RefreshCw size={size || 40} className="text-[#d2a679] animate-spin" />
      <p className="text-[#d2a679] font-serif italic">Compilation des archives en cours...</p>
    </div>
  );
}
