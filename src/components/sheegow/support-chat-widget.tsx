"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { X, Send, PhoneCall, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/lib/whatsapp";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function SupportChatWidget() {
  const { locale } = useI18n();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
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
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  // Tapping anywhere outside the panel (or pressing Escape) closes it.
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (panelRef.current && target && !panelRef.current.contains(target)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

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
          locale,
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

  // Support is a landing-page invitation. Inside the dashboard, a live class
  // or checkout it would only cover the lesson the student is attending.
  if (pathname !== "/") return null;

  return (
    <div className="fixed bottom-4 right-4 z-[90] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {/* Floating Chat Trigger Button / Window */}
      {!isOpen ? (
        <Button
          onClick={() => {
            setIsOpen(true);
          }}
          size="lg"
          className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 p-0 text-white shadow-[0_12px_30px_-8px_rgba(79,70,229,0.75)] ring-1 ring-inset ring-white/10 transition-all duration-300 hover:scale-105 hover:shadow-[0_16px_36px_-8px_rgba(79,70,229,0.85)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          aria-label={locale === "so" ? "Fur Sheegow Assistant" : "Open Sheegow Assistant"}
        >
          <span
            aria-hidden
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_60%)]"
          />
          <Sparkles className="relative h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
        </Button>
      ) : (
        <div ref={panelRef} className="flex h-[min(480px,calc(100dvh-8rem))] w-[min(360px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-indigo-700/40 bg-indigo-600 px-4 py-3 text-white dark:border-white/10 dark:bg-indigo-600">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="h-5 w-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight text-white">
                  Sheegow Assistant
                </h3>
                <p className="flex items-center gap-1.5 text-[11px] text-white/85">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  {locale === "so" ? "Online · Wuu jawaabayaa" : "Online · AI Support"}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 rounded-full text-white hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3.5 overflow-y-auto bg-muted/30 p-4 dark:bg-black/20">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "rounded-br-none bg-indigo-600 text-white"
                      : "rounded-bl-none border bg-card text-card-foreground dark:border-white/10 dark:bg-white/[0.05]"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-none border bg-card px-4 py-3 text-sm text-muted-foreground shadow-sm dark:border-white/10 dark:bg-white/[0.05]">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:0.2s]"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:0.4s]"></span>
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
