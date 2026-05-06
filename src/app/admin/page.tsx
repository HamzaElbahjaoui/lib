"use client";

import { useState, useEffect } from "react";
import {
  Search, Book, BookOpen, Users, UserPlus, Trash2, Shield, User, Globe,
  CheckCircle, XCircle, BarChart3, TrendingUp, DollarSign, Clock, LayoutDashboard,
  BookmarkCheck, Filter, ChevronRight, Edit3, RefreshCw
} from "lucide-react";

type TabKey = "stats" | "reservations" | "books" | "librarians" | "users";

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
  status: "pending" | "approved" | "rejected" | "returned";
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
        {["all", "pending", "approved", "rejected", "returned"].map(f => (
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
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${r.status === "approved" ? "text-green-400 bg-green-400/10" : r.status === "pending" ? "text-yellow-400 bg-yellow-400/10" : "text-red-400 bg-red-400/10"}`}>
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
                    {r.status === "approved" && (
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
    const res = await fetch("/api/books");
    const data = await res.json();
    setLocalBooks(data.books || []);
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
    const res = await fetch("/api/books", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId, ...updates }),
    });
    if (res.ok) { fetchLocalBooks(); setEditingPrice(null); }
  };

  const addToCollection = async (book: any) => {
    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...book, disponible: true, stock: 1, prix: 0 }),
    });
    if (res.ok) { setMessage(`✅ "${book.titre}" ajouté.`); fetchLocalBooks(); }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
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

// ─── Onglets Librarians & Users (Styles harmonisés) ────────────────
function LibrariansTab() {
  const [form, setForm] = useState({ nom: "", email: "", password: "" });
  const [librarians, setLibrarians] = useState<AppUser[]>([]);
  const fetchLibrarians = async () => {
    const res = await fetch("/api/users");
    const data = await res.json();
    setLibrarians((data.users || []).filter((u: AppUser) => u.role === "LIBRARIAN"));
  };
  useEffect(() => { fetchLibrarians(); }, []);
  return (
    <div className="space-y-6">
      <div className="glass-card p-6 border-[#d2a679]/20">
        <h3 className="text-lg font-serif font-bold text-[#e2c275] mb-4">Recrutement Bibliothécaire</h3>
        <div className="flex gap-4">
          <input placeholder="Nom" className="flex-1 bg-black/20 border border-white/10 rounded-lg p-3 text-white" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} />
          <input placeholder="Email" className="flex-1 bg-black/20 border border-white/10 rounded-lg p-3 text-white" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          <button className="bg-[#d2a679] text-black px-6 rounded-lg font-bold">Enrôler</button>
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

// ─── Main Dashboard ───────────────────────────────────────────────
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabKey>("stats");

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "stats", label: "Analyses", icon: <LayoutDashboard size={18} /> },
    { key: "reservations", label: "Demandes", icon: <BookmarkCheck size={18} /> },
    { key: "books", label: "Gestion Rayons", icon: <BookOpen size={18} /> },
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
        {activeTab === "librarians" && <LibrariansTab />}
        {activeTab === "users" && <UsersTab />}
      </div>
    </div>
  );
}

function Loader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <RefreshCw size={40} className="text-[#d2a679] animate-spin" />
      <p className="text-[#d2a679] font-serif italic">Compilation des archives en cours...</p>
    </div>
  );
}
