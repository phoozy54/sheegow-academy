// UI helpers for SHEEGOW ACADEMY
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { getCurrentLocale } from "@/lib/i18n/locale-state";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const LEVEL_STYLES: Record<string, string> = {
  Beginner: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Intermediate: "bg-indigo-100 text-indigo-700 border-indigo-200",
  Advanced: "bg-violet-100 text-violet-700 border-violet-200",
  IELTS: "bg-amber-100 text-amber-700 border-amber-200",
  Kids: "bg-pink-100 text-pink-700 border-pink-200",
};

export function levelBadgeClass(level: string): string {
  return LEVEL_STYLES[level] || "bg-muted text-muted-foreground border-border";
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

const SO_MONTHS = [
  "Jannaayo", "Febraayo", "Maarso", "Abriil", "Maajo", "Juun",
  "Luulyo", "Agoosto", "Sebtembar", "Oktoobar", "Nofeembar", "Diseembar",
];

const SO_WEEKDAYS = [
  "Axad", "Isniin", "Talaado", "Arbaco", "Khamiis", "Jimco", "Sabti",
];

function localeTag(locale: string): string {
  if (locale === "so") return "so-SO";
  if (locale === "ar") return "ar-SA";
  return "en-US";
}

function formatSomaliDate(date: Date): string {
  return `${date.getDate()} ${SO_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDate(iso: string, locale = getCurrentLocale()): string {
  const date = new Date(iso);
  if (locale === "so") return formatSomaliDate(date);
  return date.toLocaleDateString(localeTag(locale), {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string, locale = getCurrentLocale()): string {
  const date = new Date(iso);
  if (locale === "so") {
    const time = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${SO_WEEKDAYS[date.getDay()]}, ${formatSomaliDate(date)}, ${time}`;
  }
  return date.toLocaleString(localeTag(locale), {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTime(iso: string, locale = getCurrentLocale()): string {
  return new Date(iso).toLocaleTimeString(localeTag(locale), {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string, locale = getCurrentLocale()): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const somali = locale === "so";
  if (mins < 1) return somali ? "hadda" : "just now";
  if (mins < 60) return somali ? `${mins} daqiiqo ka hor` : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return somali ? `${hours} saacadood ka hor` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return somali ? `${days} maalmood ka hor` : `${days}d ago`;
}

export function isLiveNow(scheduledAt: string, duration: number, status: string): boolean {
  if (status === "live") return true;
  if (status === "ended") return false;
  const now = Date.now();
  const start = new Date(scheduledAt).getTime();
  const end = start + duration * 60 * 1000;
  return now >= start && now <= end;
}
