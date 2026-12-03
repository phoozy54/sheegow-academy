/**
 * Centralized WhatsApp configuration for Sheegow Academy.
 * Change NEXT_PUBLIC_WHATSAPP_NUMBER in .env to link your own WhatsApp number.
 */

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "252634085151";

export const WHATSAPP_DISPLAY = "+" + WHATSAPP_NUMBER.replace(/[^0-9]/g, "");

export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER.replace(/[^0-9]/g, "")}`;

export function getWhatsAppLink(text?: string): string {
  const base = WHATSAPP_URL;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}
