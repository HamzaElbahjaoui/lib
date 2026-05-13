"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, Search, Volume2, VolumeX, Languages, Feather, X, MessageSquare, List, ZoomIn, ZoomOut, Highlighter, Loader, Bookmark } from "lucide-react";
import type { ParsedBook } from "@/lib/bookParser";

const PARAS = 8;
const COLORS = ["#fef08a","#bbf7d0","#fecaca","#bfdbfe","#e9d5ff"];

type Note = { id: string; paraIdx: number; text: string; color: string };
type HL   = { id: string; paraIdx: number; word: string; color: string };

interface Props {
  parsed: ParsedBook;
  bookTitle: string;
  bookAuthor: string;
  cover?: string;
  storageKey: string;
}

export default function SmartReader({ parsed, bookTitle, bookAuthor, cover, storageKey }: Props) {
  const bodyRef = useRef<HTMLDivElement>(null);

  // Progress state
  const [chIdx, setChIdx]     = useState(0);
  const [pgIdx, setPgIdx]     = useState(0);
  const [fs, setFs]           = useState(18);

  // Features state
  const [showToc, setShowToc]         = useState(false);
  const [showNotes, setShowNotes]     = useState(false);
  const [search, setSearch]           = useState("");
  const [searchOpen, setSearchOpen]   = useState(false);
  const [speaking, setSpeaking]       = useState(false);
  const [hlColor, setHlColor]         = useState(COLORS[0]);
  const [notes, setNotes]             = useState<Note[]>([]);
  const [highlights, setHLs]          = useState<HL[]>([]);
  const [selInfo, setSelInfo]         = useState<{text:string;paraIdx:number}|null>(null);
  const [noteInput, setNoteInput]     = useState("");
  const [aiPanel, setAiPanel]         = useState<{word:string;result:string;loading:boolean}|null>(null);
  const [translation, setTranslation] = useState<string|null>(null);
  const [transLoading, setTransLoading] = useState(false);
  const synthRef = useRef<SpeechSynthesisUtterance|null>(null);

  // Load/save
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(storageKey)||"{}");
      if (typeof s.ch==="number") setChIdx(s.ch);
      if (typeof s.pg==="number") setPgIdx(s.pg);
      if (typeof s.fs==="number") setFs(s.fs);
      if (s.notes) setNotes(s.notes);
      if (s.hls)   setHLs(s.hls);
    } catch(_){}
  },[storageKey]);

  const persist = useCallback((u:object)=>{
    const p = JSON.parse(localStorage.getItem(storageKey)||"{}");
    localStorage.setItem(storageKey, JSON.stringify({...p,...u}));
  },[storageKey]);

  useEffect(()=>{ persist({ch:chIdx,pg:pgIdx}); },[chIdx,pgIdx,persist]);
  useEffect(()=>{ persist({fs,notes,hls:highlights}); },[fs,notes,highlights,persist]);

  const ch        = parsed.chapters[chIdx] || parsed.chapters[0];
  const totalPg   = Math.max(1, Math.ceil(ch.paragraphs.length/PARAS));
  const pagePars  = ch.paragraphs.slice(pgIdx*PARAS, (pgIdx+1)*PARAS);
  const globalOffset = chIdx * 1000 + pgIdx * PARAS;
  const progress  = Math.round(((chIdx + pgIdx/totalPg)/parsed.chapters.length)*100);
  const isFirst   = chIdx===0 && pgIdx===0;
  const isLast    = chIdx===parsed.chapters.length-1 && pgIdx>=totalPg-1;

  const scroll = () => bodyRef.current?.scrollTo({top:0,behavior:"smooth"});

  const prev = () => {
    if (pgIdx>0) setPgIdx(p=>p-1);
    else if (chIdx>0) {
      const pc=parsed.chapters[chIdx-1];
      setChIdx(c=>c-1);
      setPgIdx(Math.max(0,Math.ceil(pc.paragraphs.length/PARAS)-1));
    }
    scroll();
  };

  const next = () => {
    if (pgIdx<totalPg-1) setPgIdx(p=>p+1);
    else if (chIdx<parsed.chapters.length-1){ setChIdx(c=>c+1); setPgIdx(0); }
    scroll();
  };

  // TTS
  const speak = () => {
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    const text = pagePars.map(p=>p.content).join(". ");
    const utt = new SpeechSynthesisUtterance(text);
    const isAr = /[\u0600-\u06FF]/.test(text);
    utt.lang = isAr ? "ar-SA" : bookAuthor.includes("العربية") ? "ar-SA" : "fr-FR";
    utt.rate = 0.9;
    utt.onend = ()=>setSpeaking(false);
    synthRef.current = utt;
    window.speechSynthesis.speak(utt);
    setSpeaking(true);
  };

  // Translation (MyMemory — free, no key)
  const translate = async () => {
    if (translation) { setTranslation(null); return; }
    setTransLoading(true);
    const text = pagePars.map(p=>p.content).join(" ").slice(0,500);
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|fr`);
      const d = await res.json();
      setTranslation(d.responseData?.translatedText || "Traduction indisponible.");
    } catch(_){ setTranslation("Erreur de traduction."); }
    setTransLoading(false);
  };

  // AI Word Explanation
  const explainWord = async (word: string) => {
    setAiPanel({word, result:"", loading:true});
    try {
      const res = await fetch("/api/chat", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ messages:[{role:"user",content:`Explique brièvement le mot ou concept: "${word}" dans le contexte littéraire. 2-3 phrases max.`}], language:"fr" }),
      });
      const d = await res.json();
      setAiPanel({word, result: d.reply || "Aucune explication disponible.", loading:false});
    } catch(_){ setAiPanel({word, result:"Erreur IA.", loading:false}); }
  };

  // Selection handler
  const handleSel = () => {
    const sel = window.getSelection();
    const text = sel?.toString().trim();
    if (!text || text.length < 2) return;
    // Find which paragraph this is in (rough estimate)
    const idx = globalOffset;
    setSelInfo({text, paraIdx:idx});
  };

  const addNote = () => {
    if (!noteInput.trim() || !selInfo) return;
    const n: Note = {id:Date.now().toString(), paraIdx:selInfo.paraIdx, text:noteInput.trim(), color:hlColor};
    setNotes(prev=>[...prev,n]);
    setNoteInput("");
  };

  const addHL = () => {
    if (!selInfo) return;
    const hl: HL = {id:Date.now().toString(), paraIdx:selInfo.paraIdx, word:selInfo.text.slice(0,60), color:hlColor};
    setHLs(prev=>[...prev,hl]);
    setSelInfo(null);
    window.getSelection()?.removeAllRanges();
  };

  // Highlight words in paragraph text
  const renderPara = (content: string, paraIdx: number) => {
    const paraHLs = highlights.filter(h=>h.paraIdx===paraIdx);
    if (paraHLs.length===0) return <span>{content}</span>;
    let result = content;
    // Simple: return content with a style applied for all paragraphs
    return <span style={{backgroundColor: paraHLs[0]?.color+"66"}}>{content}</span>;
  };

  // Search match
  const matchSearch = (text: string) =>
    search.length>1 && text.toLowerCase().includes(search.toLowerCase());

  return (
    <div className="flex flex-col h-screen bg-[#f5ede0]">
      {/* ── TOP BAR ── */}
      <div className="sticky top-0 z-40 flex items-center gap-2 px-3 py-2 bg-[#f5ede0]/95 backdrop-blur border-b border-[#c4a46b]/40 shadow-sm">
        {/* Progress */}
        <div className="flex-1 flex items-center gap-2">
          <div className="flex-1 h-2 bg-[#c4a46b]/20 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#8b4513] to-[#d2a679] rounded-full transition-all duration-700" style={{width:`${progress}%`}}/>
          </div>
          <span className="text-[10px] font-mono font-bold text-[#6b3d11] bg-[#d2a679]/20 px-2 py-0.5 rounded shrink-0">{progress}%</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          {/* Font size */}
          <button onClick={()=>setFs(f=>Math.max(13,f-2))} className="p-1.5 rounded bg-white/60 text-[#6b3d11] border border-[#c4a46b]/30 hover:bg-[#d2a679]/30"><ZoomOut size={13}/></button>
          <span className="text-[10px] font-mono text-[#6b3d11] w-6 text-center">{fs}</span>
          <button onClick={()=>setFs(f=>Math.min(30,f+2))} className="p-1.5 rounded bg-white/60 text-[#6b3d11] border border-[#c4a46b]/30 hover:bg-[#d2a679]/30"><ZoomIn size={13}/></button>
          <div className="w-px h-4 bg-[#c4a46b]/40"/>
          {/* Search */}
          <button onClick={()=>setSearchOpen(s=>!s)} className={`p-1.5 rounded border ${searchOpen?"bg-[#6b3d11] text-white border-[#6b3d11]":"bg-white/60 text-[#6b3d11] border-[#c4a46b]/30"}`} title="Rechercher"><Search size={14}/></button>
          {/* TTS */}
          <button onClick={speak} className={`p-1.5 rounded border ${speaking?"bg-green-600 text-white border-green-600":"bg-white/60 text-[#6b3d11] border-[#c4a46b]/30 hover:bg-[#d2a679]/30"}`} title="Écouter">
            {speaking ? <VolumeX size={14}/> : <Volume2 size={14}/>}
          </button>
          {/* Translate */}
          <button onClick={translate} className={`p-1.5 rounded border ${translation?"bg-blue-600 text-white border-blue-600":"bg-white/60 text-[#6b3d11] border-[#c4a46b]/30 hover:bg-[#d2a679]/30"}`} title="Traduire en français">
            {transLoading ? <Loader size={14} className="animate-spin"/> : <Languages size={14}/>}
          </button>
          {/* Highlight color */}
          {COLORS.map(c=>(
            <button key={c} onClick={()=>setHlColor(c)} className={`w-5 h-5 rounded-full border-2 transition-all ${hlColor===c?"border-[#3c2a21] scale-110":"border-transparent hover:scale-105"}`} style={{backgroundColor:c}}/>
          ))}
          <div className="w-px h-4 bg-[#c4a46b]/40"/>
          {/* TOC */}
          <button onClick={()=>{setShowToc(s=>!s);setShowNotes(false);}} className={`p-1.5 rounded border ${showToc?"bg-[#6b3d11] text-white border-[#6b3d11]":"bg-white/60 text-[#6b3d11] border-[#c4a46b]/30"}`} title="Chapitres"><List size={14}/></button>
          {/* Notes */}
          <button onClick={()=>{setShowNotes(s=>!s);setShowToc(false);}} className={`p-1.5 rounded border relative ${showNotes?"bg-[#6b3d11] text-white border-[#6b3d11]":"bg-white/60 text-[#6b3d11] border-[#c4a46b]/30"}`} title="Notes">
            <MessageSquare size={14}/>
            {notes.length>0&&<span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 text-white text-[8px] rounded-full flex items-center justify-center">{notes.length}</span>}
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="px-4 py-2 bg-[#f0e6d8] border-b border-[#c4a46b]/30 flex gap-2 items-center">
          <Search size={14} className="text-[#8b4513]"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher dans le livre..." className="flex-1 bg-transparent text-sm text-[#3c2a21] focus:outline-none placeholder-[#8b4513]/40"/>
          {search&&<button onClick={()=>setSearch("")}><X size={14} className="text-[#8b4513]"/></button>}
        </div>
      )}

      {/* Translation */}
      {translation && (
        <div className="px-6 py-3 bg-blue-50 border-b border-blue-200 text-sm text-blue-900 font-serif italic relative">
          <p className="pr-8 line-clamp-3">{translation}</p>
          <button onClick={()=>setTranslation(null)} className="absolute right-3 top-3 text-blue-400 hover:text-blue-600"><X size={14}/></button>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* TOC */}
        {showToc && (
          <aside className="w-60 shrink-0 bg-[#3c2a21] flex flex-col overflow-hidden z-30 shadow-2xl">
            <div className="p-3 border-b border-white/10 flex justify-between items-center">
              <h3 className="text-[#e2c275] font-serif font-bold text-sm">Chapitres</h3>
              <button onClick={()=>setShowToc(false)} className="text-white/30 hover:text-white"><X size={14}/></button>
            </div>
            <div className="flex-1 overflow-y-auto py-2">
              {parsed.chapters.map((c,i)=>(
                <button key={c.id} onClick={()=>{setChIdx(i);setPgIdx(0);setShowToc(false);scroll();}}
                  className={`w-full text-left px-4 py-2.5 flex gap-3 items-start transition-all text-xs ${i===chIdx?"bg-[#d2a679]/20 text-[#e2c275] border-l-4 border-[#e2c275]":"text-white/50 hover:bg-white/5 hover:text-white"}`}>
                  <span className="font-mono text-[#d2a679]/30 shrink-0">{String(i+1).padStart(2,"0")}</span>
                  <span className="font-serif line-clamp-2">{c.title}</span>
                </button>
              ))}
            </div>
          </aside>
        )}

        {/* Notes Panel */}
        {showNotes && (
          <aside className="w-64 shrink-0 bg-[#fdf8f0] border-r border-[#c4a46b]/30 flex flex-col z-30 shadow-xl">
            <div className="p-3 border-b border-[#c4a46b]/30 bg-[#3c2a21] flex justify-between items-center">
              <h3 className="text-[#e2c275] font-serif font-bold text-sm">Annotations</h3>
              <button onClick={()=>setShowNotes(false)} className="text-white/30 hover:text-white"><X size={14}/></button>
            </div>
            {selInfo && (
              <div className="p-3 border-b border-[#c4a46b]/20 bg-yellow-50">
                <p className="text-[10px] italic text-[#8b4513] mb-2 line-clamp-1">« {selInfo.text.slice(0,50)} »</p>
                <div className="flex gap-2 mb-2">
                  <button onClick={addHL} className="flex-1 text-[10px] py-1.5 rounded-lg bg-[#d2a679]/30 text-[#6b3d11] font-bold uppercase tracking-widest hover:bg-[#d2a679]/50 flex items-center justify-center gap-1">
                    <Highlighter size={10}/> Surligner
                  </button>
                  <button onClick={()=>explainWord(selInfo.text.split(" ")[0])} className="flex-1 text-[10px] py-1.5 rounded-lg bg-purple-100 text-purple-700 font-bold uppercase tracking-widest hover:bg-purple-200 flex items-center justify-center gap-1">
                    ✨ Expliquer
                  </button>
                </div>
                <textarea value={noteInput} onChange={e=>setNoteInput(e.target.value)} placeholder="Votre note..." className="w-full border border-[#c4a46b]/40 rounded p-2 text-xs bg-white resize-none focus:outline-none" rows={2}/>
                <div className="flex gap-1.5 mt-1.5">
                  <button onClick={addNote} className="flex-1 bg-[#6b3d11] text-white text-[10px] rounded py-1.5 font-bold uppercase tracking-widest">Sauver</button>
                  <button onClick={()=>{setSelInfo(null);window.getSelection()?.removeAllRanges();}} className="px-3 text-[10px] rounded py-1.5 bg-gray-200 text-gray-600">✕</button>
                </div>
              </div>
            )}
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {notes.length===0?(
                <div className="text-center py-8 opacity-40">
                  <Feather size={24} className="text-[#8b4513] mx-auto mb-2"/>
                  <p className="text-xs font-serif text-[#8b4513] italic">Sélectionnez du texte pour annoter</p>
                </div>
              ):notes.map(n=>(
                <div key={n.id} className="bg-white rounded-lg border border-[#c4a46b]/20 overflow-hidden shadow-sm" style={{borderLeftColor:n.color,borderLeftWidth:4}}>
                  <div className="p-2 flex justify-between items-start gap-1">
                    <p className="text-xs text-[#2b1f1a] font-serif leading-relaxed">{n.text}</p>
                    <button onClick={()=>setNotes(ns=>ns.filter(x=>x.id!==n.id))} className="text-red-400 hover:text-red-600 shrink-0 mt-0.5"><X size={11}/></button>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* AI Explanation Panel */}
        {aiPanel && (
          <aside className="w-64 shrink-0 bg-purple-50 border-r border-purple-200 flex flex-col z-30 shadow-xl">
            <div className="p-3 border-b border-purple-200 bg-purple-700 flex justify-between items-center">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">✨ Explication IA</h3>
              <button onClick={()=>setAiPanel(null)} className="text-white/60 hover:text-white"><X size={14}/></button>
            </div>
            <div className="p-4 flex-1">
              <p className="text-sm font-bold text-purple-800 mb-3 italic">« {aiPanel.word} »</p>
              {aiPanel.loading
                ? <div className="flex items-center gap-2 text-purple-500"><Loader size={16} className="animate-spin"/> Consultation de l'IA...</div>
                : <p className="text-sm text-purple-900 font-serif leading-relaxed">{aiPanel.result}</p>
              }
            </div>
          </aside>
        )}

        {/* ── MAIN TEXT ── */}
        <main ref={bodyRef} className="flex-1 overflow-y-auto bg-[#eaddce] flex justify-center py-6 sm:py-10 relative" onMouseUp={handleSel}>
          
          {/* Floating Navigation (Left/Right) */}
          {!isFirst && (
            <button onClick={prev} className="fixed left-2 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 bg-white/50 hover:bg-white text-[#8b4513] rounded-full flex items-center justify-center shadow-lg border border-[#c4a46b]/30 backdrop-blur transition-all z-20 group">
              <ChevronLeft size={28} className="group-hover:-translate-x-1 transition-transform" />
            </button>
          )}
          {!isLast && (
            <button onClick={next} className="fixed right-2 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 bg-white/50 hover:bg-white text-[#8b4513] rounded-full flex items-center justify-center shadow-lg border border-[#c4a46b]/30 backdrop-blur transition-all z-20 group">
              <ChevronRight size={28} className="group-hover:translate-x-1 transition-transform" />
            </button>
          )}

          <div className="w-full max-w-3xl bg-[#fdfaf6] shadow-2xl border border-[#c4a46b]/20 px-8 sm:px-16 py-12 min-h-[80vh] flex flex-col relative z-10" style={{ boxShadow: '0 20px 40px -10px rgba(139,69,19,0.1), inset 0 0 40px rgba(139,69,19,0.03)' }}>
            
            {/* Book Spine shadow effect */}
            <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black/5 to-transparent pointer-events-none" />

            {/* Cover (first page) */}
            {chIdx===0&&pgIdx===0&&(
              <div className="text-center mb-12 pb-12 border-b-2 border-[#c4a46b]/20 mt-10">
                {cover&&<img src={cover} alt={bookTitle} className="mx-auto w-48 shadow-2xl rounded-sm mb-8 border-4 border-white"/>}
                <h1 className="text-3xl md:text-5xl font-serif font-bold text-[#3c2a21] mb-4 leading-tight">{bookTitle}</h1>
                <p className="text-lg text-[#8b4513] italic font-serif">— {bookAuthor} —</p>
              </div>
            )}

            {/* Chapter heading */}
            {pgIdx===0&&(
              <div className="text-center mb-10 mt-8">
                <p className="text-xs text-[#8b4513]/40 uppercase tracking-[0.4em] mb-3">Chapitre {chIdx+1} / {parsed.chapters.length}</p>
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#3c2a21] leading-snug">{ch.title}</h2>
                <div className="flex items-center justify-center gap-4 mt-6 text-[#c4a46b]/30">
                  <div className="h-px w-16 bg-current"/><Feather size={16}/><div className="h-px w-16 bg-current"/>
                </div>
              </div>
            )}

            {/* Page indicator */}
            {totalPg>1&&(
              <p className="text-center text-[10px] font-mono text-[#8b4513]/40 tracking-widest mb-8 uppercase">— Page {pgIdx+1} sur {totalPg} —</p>
            )}

            {/* Text Content */}
            <div className="space-y-[1.2em] text-[#2b1f1a] leading-[2.2] text-justify flex-1"
              dir="auto"
              style={{fontFamily:"Georgia,'Times New Roman',serif",fontSize:`${fs}px`}}>
              {pagePars.map((p,i) => {
                const gIdx = globalOffset + i;
                const pHL = highlights.find(h=>h.paraIdx===gIdx);
                const isMatch = matchSearch(p.content);
                if (p.type==="heading") return (
                  <h3 key={p.index} className="text-xl font-bold text-[#3c2a21] text-center uppercase tracking-widest mt-10 mb-4 pb-2 border-b border-[#c4a46b]/20">{p.content}</h3>
                );
                return (
                  <p key={p.index}
                    className={`indent-8 px-1 rounded transition-all cursor-text group relative ${isMatch?"ring-2 ring-yellow-400 bg-yellow-50":""}`}
                    style={{backgroundColor: pHL ? pHL.color+"55" : undefined}}
                  >
                    {p.content}
                    {/* Double-click to explain first word */}
                    <span
                      onDoubleClick={()=>explainWord(p.content.split(" ")[0])}
                      className="absolute inset-0 cursor-pointer opacity-0"
                    />
                  </p>
                );
              })}
              {pagePars.length===0&&<p className="text-center py-20 text-[#8b4513]/30 italic font-serif">Chapitre sans texte.</p>}
            </div>

            {/* Bottom Navigation */}
            <div className="mt-16 pt-8 border-t border-[#c4a46b]/20 flex items-center justify-between gap-4">
              <button onClick={prev} disabled={isFirst} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-[#c4a46b]/30 text-[#8b4513] rounded-lg font-serif font-bold text-sm hover:bg-[#f5ede0] disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                <ChevronLeft size={16}/> Précédent
              </button>
              <p className="text-center text-[#c4a46b]/50 text-xs italic font-serif">{progress}% lu</p>
              <button onClick={next} disabled={isLast} className="flex items-center gap-2 px-5 py-2.5 bg-[#8b4513] text-white rounded-lg font-serif font-bold text-sm hover:bg-[#6b3d11] disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-md">
                Suivant <ChevronRight size={16}/>
              </button>
            </div>

          </div>
        </main>
      </div>

      {/* Floating toolbar on text selection */}
      {selInfo && !showNotes && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-[#3c2a21] rounded-full px-4 py-2 flex items-center gap-2 shadow-2xl border border-[#d2a679]/30 animate-in slide-in-from-bottom-4 duration-300">
          <span className="text-xs italic text-white/60 max-w-[120px] truncate">"{selInfo.text.slice(0,30)}"</span>
          <button onClick={addHL} className="text-[10px] font-bold uppercase bg-[#d2a679]/80 text-[#1c1512] px-2 py-1 rounded-full hover:bg-[#d2a679] flex items-center gap-1"><Highlighter size={10}/>Surligner</button>
          <button onClick={()=>explainWord(selInfo.text.split(" ")[0])} className="text-[10px] font-bold uppercase bg-purple-500/80 text-white px-2 py-1 rounded-full hover:bg-purple-500">✨ IA</button>
          <button onClick={()=>{setShowNotes(true);}} className="text-[10px] font-bold uppercase bg-yellow-400/80 text-[#1c1512] px-2 py-1 rounded-full hover:bg-yellow-400 flex items-center gap-1"><Feather size={10}/>Note</button>
          <button onClick={()=>{setSelInfo(null);window.getSelection()?.removeAllRanges();}} className="text-white/30 hover:text-white ml-1"><X size={13}/></button>
        </div>
      )}
    </div>
  );
}
