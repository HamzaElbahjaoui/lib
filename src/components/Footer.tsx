"use client";

import { useLanguage } from "@/context/LanguageContext";
import { Feather, Share2, Globe, MessageCircle, Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  const { t, language, isRTL } = useLanguage();

  return (
    <footer className="bg-[#15100d] border-t border-[#d2a679]/10 pt-20 pb-10 overflow-hidden relative">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#d2a679]/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20 ${isRTL ? 'lg:direction-rtl' : ''}`}>

          {/* Brand Column */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Feather className="text-[#d2a679]" size={28} />
              <span className={`text-3xl font-serif font-bold text-gradient-gold ${language === 'ar' ? 'font-amiri text-4xl' : ''}`}>
                {t("siteName")}
              </span>
            </div>
            <p className="text-[#d2a679]/50 text-sm font-light leading-relaxed font-serif italic">
              {language === 'ar'
                ? 'جسر بين الماضي والمستقبل، حيث تلتقي التكنولوجيا بعبق التراث لخدمة المعرفة الإنسانية.'
                : 'Un pont entre le passé et le futur, où la technologie rencontre l\'essence du patrimoine au service du savoir humain.'}
            </p>
            <div className="flex gap-4">
              {[Share2, Globe, MessageCircle].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full border border-[#d2a679]/20 flex items-center justify-center text-[#d2a679]/60 hover:bg-[#d2a679] hover:text-[#1c1512] transition-all duration-300">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className={`text-[#f4ece3] font-serif font-bold mb-8 uppercase tracking-[0.2em] text-xs ${language === 'ar' ? 'font-amiri text-lg' : ''}`}>
              {language === 'ar' ? 'روابط سريعة' : 'Navigation'}
            </h4>
            <ul className="space-y-4 text-sm text-[#d2a679]/60 font-serif">
              <li><Link href="/" className="hover:text-[#e2c275] transition-colors flex items-center gap-2 group">
                <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-all" /> {language === 'ar' ? 'الرئيسية' : 'Accueil'}
              </Link></li>
              <li><Link href="/books" className="hover:text-[#e2c275] transition-colors flex items-center gap-2 group">
                <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-all" /> {t("navBooks")}
              </Link></li>
              <li><Link href="/mon-espace" className="hover:text-[#e2c275] transition-colors flex items-center gap-2 group">
                <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-all" /> {t("navSpace")}
              </Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className={`text-[#f4ece3] font-serif font-bold mb-8 uppercase tracking-[0.2em] text-xs ${language === 'ar' ? 'font-amiri text-lg' : ''}`}>
              {language === 'ar' ? 'اتصل بنا' : 'Contact'}
            </h4>
            <ul className="space-y-5 text-sm text-[#d2a679]/60 font-serif">
              <li className="flex items-start gap-4">
                <MapPin size={18} className="text-[#d2a679] shrink-0" />
                <span>12 Tahron Irchad, <br />Rabat, Maroc</span>
              </li>
              <li className="flex items-center gap-4">
                <Phone size={18} className="text-[#d2a679] shrink-0" />
                <span dir="ltr">+2125 1 23 45 67 89</span>
              </li>
              <li className="flex items-center gap-4">
                <Mail size={18} className="text-[#d2a679] shrink-0" />
                <span>contact@biblioia.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter / CTA */}
          <div>
            <h4 className={`text-[#f4ece3] font-serif font-bold mb-8 uppercase tracking-[0.2em] text-xs ${language === 'ar' ? 'font-amiri text-lg' : ''}`}>
              {language === 'ar' ? 'انضم إلينا' : 'Lettre d\'Information'}
            </h4>
            <p className="text-xs text-[#d2a679]/40 mb-6 italic leading-relaxed">
              {language === 'ar' ? 'كن أول من يعلم عن المخطوطات الجديدة والكتب النادرة.' : 'Soyez le premier à être informé des nouveaux manuscrits et livres rares.'}
            </p>
            <div className="relative">
              <input
                type="email"
                placeholder={language === 'ar' ? 'بريدك الإلكتروني' : 'Votre email'}
                className="w-full bg-[#1c1512] border border-[#d2a679]/20 rounded-xl px-4 py-3 text-xs text-[#f4ece3] focus:outline-none focus:border-[#d2a679] transition-all"
              />
              <button className="absolute right-2 top-1.5 bottom-1.5 px-4 bg-[#d2a679] text-[#1c1512] rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-[#e2c275] transition-all">
                {language === 'ar' ? 'اشتراك' : 'OK'}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-10 border-t border-[#d2a679]/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] text-[#d2a679]/30 uppercase tracking-[0.3em] font-bold">
          <p>© 2026 {t("siteName")}. {language === 'ar' ? 'جميع الحقوق محفوظة.' : 'Tous droits réservés.'}</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-[#d2a679] transition-colors">{language === 'ar' ? 'الشروط' : 'Conditions'}</a>
            <a href="#" className="hover:text-[#d2a679] transition-colors">{language === 'ar' ? 'الخصوصية' : 'Confidentialité'}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
