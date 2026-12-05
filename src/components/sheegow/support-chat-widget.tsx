"use client";

import { useState, useRef, useEffect } from "react";
import { X, Send, PhoneCall, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/lib/whatsapp";

interface Message {
  role: "user" | "assistant";
  content: string;
}

/** Remembered per device so the greeting never repeats for a returning learner. */
const GREETING_SEEN_KEY = "sheegow_assistant_greeted";

export function SupportChatWidget() {
  const { locale } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        locale === "so"
          ? "Asc! Waan ku soo dhaweeyey Sheegow Academy. Sideen kuugu caawin karaa maanta? (Su'aal ka weydiiso koorsooyinka, fasallada tooska ah, ama ku biirista)."
          : "Hello! Welcome to Sheegow Academy. How can I help you today? (Ask me about our live English classes, courses, or joining).",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // One greeting per visitor, and only after they have had time to look
    // around: a returning learner must never be interrupted by it again.
    if (typeof window === "undefined") return;
    try {
      if (window.localStorage.getItem(GREETING_SEEN_KEY)) return;
    } catch {
      return;
    }
    const timer = setTimeout(() => {
      setShowGreeting(true);
      try {
        window.localStorage.setItem(GREETING_SEEN_KEY, "1");
      } catch {
        /* private mode — the bubble simply stays silent next time */
      }
    }, 12000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          message: text,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            (locale === "so"
              ? "Fadlan nagala soo xidhiidh WhatsApp +252 63 4085151."
              : "Please reach us on WhatsApp at +252 63 4085151."),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            locale === "so"
              ? "Cillad farsamo ayaa dhacday. Fadlan nagala soo xidhiidh WhatsApp: +252 63 4085151"
              : "Technical error. Please contact us on WhatsApp: +252 63 4085151",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-end gap-3">
      {/* First-visit greeting — shown once per device, never again */}
      {!isOpen && showGreeting && (
        <div className="relative max-w-[17rem] overflow-hidden rounded-2xl border border-indigo-100 bg-card p-4 pr-8 text-card-foreground shadow-[0_20px_50px_-20px_rgba(79,70,229,0.45)] animate-in fade-in slide-in-from-bottom-3 duration-500 dark:border-indigo-900/60">
          <button
            onClick={() => setShowGreeting(false)}
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Close greeting"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <div
            onClick={() => {
              setIsOpen(true);
              setShowGreeting(false);
            }}
            className="flex cursor-pointer items-start gap-3"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="space-y-0.5">
              <p className="text-[13px] font-bold text-foreground">
                Sheegow Assistant
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {locale === "so"
                  ? "Asc! Ma u baahan tahay caawimo ku saabsan koorsooyinka English-ka?"
                  : locale === "ar"
                    ? "مرحباً! هل تحتاج مساعدة في دورات اللغة الإنجليزية؟"
                    : "Hello! Need help with our live English classes?"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Chat Trigger Button / Window */}
      {!isOpen ? (
        <Button
          onClick={() => {
            setIsOpen(true);
            setShowGreeting(false);
          }}
          size="lg"
          className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 p-0 text-white shadow-[0_12px_30px_-8px_rgba(79,70,229,0.75)] ring-1 ring-inset ring-white/10 transition-all duration-300 hover:scale-105 hover:shadow-[0_16px_36px_-8px_rgba(79,70,229,0.85)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          aria-label={locale === "so" ? "Fur Sheegow Assistant" : "Open Sheegow Assistant"}
        >
          <span
            aria-hidden
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_60%)]"
          />
          <Sparkles className="relative h-6 w-6 transition-transform duration-300 group-hover:rotate-12" />
        </Button>
      ) : (
        <div className="flex flex-col h-[520px] w-[365px] sm:w-[400px] rounded-2xl border bg-card text-card-foreground shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="flex items-center justify-between border-b bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="h-5 w-5 text-amber-300" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">Sheegow Assistant</h3>
                <p className="text-[11px] text-white/85 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                  {locale === "so" ? "Online · Wuu jawaabayaa" : "Online · AI Support"}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 rounded-full text-primary-foreground hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-muted/30">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-card border text-card-foreground rounded-bl-none"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-card border rounded-2xl rounded-bl-none px-4 py-3 text-sm shadow-sm flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-primary animate-bounce"></span>
                  <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:0.2s]"></span>
                  <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
          </div>

          {/* Quick WhatsApp Fallback Bar */}
          <div className="border-t bg-card px-3 py-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>{locale === "so" ? "Ma u baahan tahay qof toos ah?" : "Need human support?"}</span>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <PhoneCall className="h-3.5 w-3.5" /> WhatsApp ({WHATSAPP_DISPLAY})
            </a>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="border-t p-3 bg-card flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                locale === "so" ? "Qor su'aashaada halkan..." : "Type your question..."
              }
              className="flex-1 text-sm bg-muted/50"
              disabled={loading}
            />
            <Button type="submit" size="icon" disabled={loading || !input.trim()} className="shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
