"use client";

import { Headphones, Play, ArrowLeft, Clock, Share2, Heart, Music, Star, Zap, Feather } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

export default function Auditorium() {
  const { t, language, isRTL } = useLanguage();
  const [currentTrack, setCurrentTrack] = useState({
    title: "بين حانا ومانا راحت لحانا",
    url: "https://soundcloud.com/alaraby_podcast/sets/gh8iqtexbldw",
    id: "playlist-1"
  });

  const playlists = [
    {
      title: language === 'ar' ? "حكواتي رمضان" : "Hakaouti Ramadan",
      desc: language === 'ar' ? "أمثال وحكايا من التراث الشعبي العربي." : "Proverbes et contes du patrimoine populaire arabe.",
      url: "https://soundcloud.com/alaraby_podcast/sets/gh8iqtexbldw",
      img: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=600",
      tracks: [
        { title: "بين حانا ومانا", duration: "06:35" },
        { title: "هذا الشبل من ذاك الأسد", duration: "05:12" },
        { title: "النصيحة بجمل", duration: "08:20" },
        { title: "ما قل ودل", duration: "04:45" }
      ]
    },
    {
      title: language === 'ar' ? "أساطير منسية" : "Légendes Oubliées",
      desc: language === 'ar' ? "رحلة في تاريخ الأساطير المنسية." : "Un voyage dans l'histoire des légendes oubliées.",
      url: "https://soundcloud.com/alaraby_podcast/sets/gh8iqtexbldw", // Temporary same link
      img: "https://images.unsplash.com/photo-1532012197367-e43d0e53a8c7?q=80&w=600",
      tracks: [
        { title: "أسطورة جلجامش", duration: "12:10" },
        { title: "ملحمة عنترة", duration: "15:30" }
      ]
    },
    {
      title: language === 'ar' ? "حِكم ووصايا" : "Sagesse & Maximes",
      desc: language === 'ar' ? "مختارات من الحكم والأقوال الخالدة." : "Sélection de maximes et sagesses intemporelles.",
      url: "https://soundcloud.com/alaraby_podcast/sets/gh8iqtexbldw",
      img: "https://images.unsplash.com/photo-1505664194779-8beaceb93744?q=80&w=600",
      tracks: [
        { title: language === 'ar' ? "وصية العمر" : "La grande maxime", duration: "07:40" },
        { title: language === 'ar' ? "حكمة اليوم" : "Sagesse du jour", duration: "05:05" },
        { title: language === 'ar' ? "كلمات تُنير" : "Mots qui éclairent", duration: "09:10" }
      ]
    },
    {
      title: language === 'ar' ? "ليالي الحكايات" : "Nuits de Contes",
      desc: language === 'ar' ? "قصص قصيرة لليالي هادئة." : "Histoires courtes pour des soirées calmes.",
      url: "https://soundcloud.com/alaraby_podcast/sets/gh8iqtexbldw",
      img: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=600",
      tracks: [
        { title: language === 'ar' ? "حكاية القمر" : "Le conte de la lune", duration: "10:20" },
        { title: language === 'ar' ? "رحلة صغيرة" : "Petite odyssée", duration: "08:55" }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#1c1512] pb-20">
      {/* Header */}
      <section className="relative w-full py-16 md:py-24 px-4 md:px-6 bg-[#15100d] border-b border-[#d2a679]/10">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=2000')] bg-cover bg-center opacity-5 grayscale"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-[#d2a679] text-xs font-bold uppercase tracking-widest hover:text-white transition-all mb-12">
            <ArrowLeft size={16} /> {language === 'ar' ? 'العودة للرئيسية' : 'Retour à l\'accueil'}
          </Link>
          <div className="flex flex-col md:flex-row justify-between items-end gap-8">
            <div className="max-w-3xl">
              <span className="text-[#d2a679] font-bold tracking-[0.6em] uppercase text-[10px] block mb-4">The Audio Sanctuary</span>
              <h1 className={`text-4xl md:text-8xl font-serif font-bold text-[#f4ece3] leading-tight ${language === 'ar' ? 'font-amiri' : ''}`}>
                {language === 'ar' ? 'محراب الحكايا' : 'L\'Auditorium'}
              </h1>
            </div>
            <div className="flex items-center gap-4 px-5 py-3 md:px-8 md:py-4 bg-[#3c2a21]/50 border border-[#d2a679]/20 rounded-2xl">
               <Headphones className="text-[#d2a679]" size={24} />
               <div className="text-left">
                  <p className="text-[10px] text-[#d2a679] uppercase font-bold tracking-widest">En direct</p>
                  <p className="text-[#f4ece3] font-serif text-sm italic">24/7 Wisdom Stream</p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 md:gap-16">
          
          {/* Playlists Selection */}
          <div className="lg:col-span-1 space-y-12">
             <h2 className={`text-2xl font-serif font-bold text-[#e2c275] border-b border-[#3c2a21] pb-6 ${language === 'ar' ? 'font-amiri text-3xl text-right' : ''}`}>
               {language === 'ar' ? 'قوائم التشغيل' : 'Playlists disponibles'}
             </h2>
             
             <div className="space-y-8">
                {playlists.map((pl, i) => (
                  <div key={i} className="group flex flex-col gap-4">
                     <div className="relative h-40 md:h-48 rounded-2xl md:rounded-3xl overflow-hidden border border-[#3c2a21] group-hover:border-[#d2a679]/50 transition-all duration-500 shadow-2xl">
                        <img src={pl.img} alt={pl.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                             onClick={() => setCurrentTrack({ title: pl.title, url: pl.url, id: `pl-${i}` })}
                             className="w-16 h-16 rounded-full bg-[#d2a679] text-[#1c1512] flex items-center justify-center hover:scale-110 transition-transform shadow-2xl"
                           >
                              <Play size={24} fill="currentColor" />
                           </button>
                        </div>
                     </div>
                     <div className={isRTL ? 'text-right' : 'text-left'}>
                        <h3 className={`text-xl font-serif font-bold text-[#f4ece3] ${language === 'ar' ? 'font-amiri text-2xl' : ''}`}>{pl.title}</h3>
                        <p className="text-xs text-[#d2a679]/50 mt-2 italic">{pl.desc}</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          {/* Master Player & Details */}
          <div className="lg:col-span-2 space-y-12">
             <div className="glass p-1 rounded-[2rem] md:rounded-[3rem] border border-[#d2a679]/20 overflow-hidden h-[480px] md:h-[600px] shadow-[0_50px_100px_rgba(0,0,0,0.8)] relative">
                <div className="absolute top-0 left-0 w-full p-5 md:p-8 bg-gradient-to-b from-[#1c1512] to-transparent z-10 flex justify-between items-center">
                   <div>
                      <span className="text-[9px] text-[#d2a679] uppercase font-bold tracking-[0.4em]">{language === 'ar' ? 'قيد التشغيل' : 'Now Playing'}</span>
                      <h4 className={`text-[#f4ece3] font-serif font-bold text-xl mt-1 ${language === 'ar' ? 'font-amiri text-2xl' : ''}`}>{currentTrack.title}</h4>
                   </div>
                   <div className="flex gap-4">
                      <button className="p-3 bg-white/5 rounded-full text-[#d2a679] hover:bg-white/10 transition-all"><Heart size={18} /></button>
                      <button className="p-3 bg-white/5 rounded-full text-[#d2a679] hover:bg-white/10 transition-all"><Share2 size={18} /></button>
                   </div>
                </div>
                
                <iframe 
                  key={currentTrack.id}
                  width="100%" 
                  height="100%" 
                  scrolling="no" 
                  frameBorder="no" 
                  allow="autoplay" 
                  src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(currentTrack.url)}&color=%23d2a679&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true&visual=true`}
                  className="opacity-90"
                ></iframe>
             </div>

             {/* Description Detail Section */}
             <div className={`glass-card p-10 border-[#d2a679]/10 ${isRTL ? 'text-right' : 'text-left'}`}>
                <div className={`flex items-center gap-4 mb-8 ${isRTL ? 'flex-row-reverse' : ''}`}>
                   <div className="w-12 h-12 rounded-xl bg-[#d2a679]/10 flex items-center justify-center text-[#d2a679]"><Star size={24} /></div>
                   <h3 className={`text-2xl font-serif font-bold text-[#f4ece3] ${language === 'ar' ? 'font-amiri text-3xl' : ''}`}>
                     {language === 'ar' ? 'عن هذه المجموعة' : 'À propos de cette collection'}
                   </h3>
                </div>
                <p className="text-lg text-[#d2a679]/70 font-light leading-relaxed font-serif italic mb-10">
                  {language === 'ar' 
                    ? 'هذه المجموعة تضم أروع ما قيل في التراث العربي من أمثال وحكم، تمت صياغتها بأسلوب سردي يجمع بين التشويق والمعرفة.' 
                    : 'Cette collection rassemble les plus beaux proverbes et sagesses du patrimoine arabe, racontés avec passion pour instruire et divertir.'}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                   {[
                     { label: "Format", val: "Audio HQ" },
                     { label: "Narrateur", val: "Al Araby" },
                     { label: "Episodes", val: "12+" },
                     { label: "Langue", val: language === 'ar' ? 'العربية' : 'Arabe' }
                   ].map((item, i) => (
                     <div key={i}>
                        <p className="text-[10px] text-[#8b4513] uppercase font-bold mb-1">{item.label}</p>
                        <p className="text-white font-serif">{item.val}</p>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
