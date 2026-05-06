"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Feather, User, Loader2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

type Message = {
  role: "user" | "model";
  content: string;
};

export default function Chatbot() {
  const { t, language, isRTL } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [debugError, setDebugError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([
      { role: "model", content: t("chatIntro") }
    ]);
  }, [language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setDebugError("");
    
    const newMessages = [...messages, { role: "user" as const, content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    const apiMessages = newMessages.filter((msg, idx) => idx !== 0);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: apiMessages,
          language: language 
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessages([...newMessages, { role: "model", content: data.reply }]);
      } else {
        setDebugError(data.error || "Erreur inconnue");
        const errMsg = language === "ar" ? "عذراً، حدث خطأ في الاتصال بالأرشيف." : "Hélas, une perturbation m'empêche de vous répondre.";
        setMessages([...newMessages, { role: "model", content: errMsg }]);
      }
    } catch (error: any) {
      setDebugError(error.message);
      const errMsg = language === "ar" ? "المكتبة مغلقة حالياً بسبب عطل في الشبكة." : "Mes archives sont inaccessibles pour le moment.";
      setMessages([...newMessages, { role: "model", content: errMsg }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-serif">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`${isOpen ? "scale-0 opacity-0" : "scale-100 opacity-100"} transition-all duration-500 absolute bottom-0 right-0 p-4 rounded-full bg-[#3c2a21] border border-[#d2a679]/50 hover:bg-[#8b4513] text-[#e2c275] shadow-[0_0_15px_rgba(210,166,121,0.3)] flex items-center justify-center`}
      >
        <MessageCircle size={28} />
      </button>

      <div
        className={`${
          isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 translate-y-10 pointer-events-none"
        } transition-all duration-300 origin-bottom-right bg-[#1c1512]/98 backdrop-blur-2xl w-[320px] sm:w-[400px] h-[550px] rounded-3xl flex flex-col overflow-hidden border border-[#d2a679]/20 shadow-[0_20px_60px_rgba(0,0,0,0.9)] absolute bottom-0 right-0`}
      >
        <div className="p-4 bg-[#3c2a21]/50 border-b border-[#d2a679]/20 flex justify-between items-center relative">
          <div className="flex items-center gap-3">
            <div className="bg-[#15100d] border border-[#d2a679]/40 p-2 rounded-full">
              <Feather size={18} className="text-[#e2c275]" />
            </div>
            <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
              <h3 className="font-bold text-[#f4ece3] text-sm">{t("chatTitle")}</h3>
              <p className="text-[10px] text-[#d2a679] italic font-light">{language === 'ar' ? 'متصل حالياً' : 'En ligne'}</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-[#d2a679] hover:text-[#f4ece3]">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4 scrollbar-hide text-sm">
          {messages.map((msg, index) => (
            <div key={index} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border ${msg.role === "user" ? "bg-[#3c2a21] border-[#d2a679]/40" : "bg-[#15100d] border-[#d2a679]/60"}`}>
                {msg.role === "user" ? <User size={12} className="text-[#e2c275]" /> : <Feather size={12} className="text-[#e2c275]" />}
              </div>
              <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${msg.role === "user" ? `bg-[#3c2a21] text-[#f4ece3] ${isRTL ? 'rounded-tl-none' : 'rounded-tr-none'} border border-[#d2a679]/20` : `bg-[#15100d]/80 text-[#d2a679] ${isRTL ? 'rounded-tr-none' : 'rounded-tl-none'} border border-[#8b4513]/30`}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3">
               <div className="w-7 h-7 rounded-full bg-[#15100d] border border-[#d2a679]/60 flex items-center justify-center">
                 <Loader2 size={12} className="text-[#e2c275] animate-spin" />
               </div>
               <div className="p-3 rounded-2xl bg-[#15100d]/80 text-[#d2a679] rounded-tl-none border border-[#8b4513]/30 flex gap-2">
                 <div className="w-1.5 h-1.5 bg-[#d2a679] rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-[#d2a679] rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
               </div>
            </div>
          )}
          {debugError && (
            <div className="mx-auto bg-red-500/10 border border-red-500/30 p-2 rounded text-[10px] text-red-400 flex items-center gap-2">
              <AlertCircle size={10} /> {debugError}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={sendMessage} className="p-3 bg-[#15100d] border-t border-[#d2a679]/20 flex gap-2">
          <input
            type="text" value={input} onChange={(e) => setInput(e.target.value)}
            placeholder={t("chatPlaceholder")}
            className="flex-1 bg-[#2b1f1a] border border-[#d2a679]/30 rounded-xl px-4 py-2.5 text-[#f4ece3] text-xs focus:outline-none focus:border-[#e2c275] transition-all"
            dir={isRTL ? "rtl" : "ltr"}
          />
          <button type="submit" disabled={isLoading || !input.trim()} className="bg-[#d2a679] hover:bg-[#e2c275] disabled:opacity-30 text-[#1c1512] p-2.5 rounded-xl">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
