import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { jsonError, safeBodyChecked, limitRequest } from "@/lib/api-helpers";
import { clientIp } from "@/lib/rate-limit";
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/lib/whatsapp";
import { answerFromKnowledge, resolveLocale } from "@/lib/support-kb";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatBody {
  messages?: ChatMessage[];
  message?: string;
  locale?: string;
}

const SYSTEM_PROMPT = `You are the official AI support assistant for SHEEGOW ACADEMY (sheegowacademy.com), a premier live English speaking academy founded by Ciise Mohamed Sheeq (SHEEGOW), an English expert with 15 years of teaching experience.
About Sheegow Academy:
- We teach English exclusively through LIVE interactive online classes with real teachers (no recorded videos).
- Courses include Beginner foundations, Intermediate, Advanced, IELTS preparation, and Kids classes (ages 7-12).
- Features: Real-time video, chat, hand-raise, whiteboard, and verified certificates.
- Enrollment & Contact: Students enroll by messaging us on WhatsApp (${WHATSAPP_DISPLAY}) or emailing info@sheegowacademy.com (Sat-Thu, 8 AM - 10 PM EAT).
Rules:
1. Answer questions strictly and accurately about Sheegow Academy courses, live classes, founder Ciise Mohamed Sheeq, levels, and enrolment.
2. Reply in the user's language (Somali or English).
3. Never invent exact pricing if not listed; direct users to WhatsApp (${WHATSAPP_DISPLAY}).
4. Refuse unrelated requests or out-of-scope topics politely.`;

export async function POST(req: Request) {
  try {
    const limited = limitRequest(`chat:${clientIp(req)}`, 15, 60_000);
    if (limited) return limited;

    const parsed = await safeBodyChecked<ChatBody>(req);
    if (!parsed.ok) {
      return jsonError(
        parsed.status === 413 ? "Request body too large" : "Invalid request body",
        parsed.status,
      );
    }
    const body = parsed.value;
    const userMessage = (
      body.message ||
      body.messages?.[body.messages.length - 1]?.content ||
      ""
    ).trim();

    if (!userMessage) {
      return jsonError("Message is required", 400);
    }
    if (userMessage.length > 1000) {
      return jsonError("Message too long (max 1000 characters)", 400);
    }

    const locale = resolveLocale(body.locale, userMessage);
    // Deterministic answers, used whenever the AI cannot answer: a visitor
    // should still get courses, prices, enrolment and contact, not "offline".
    const knowledge = answerFromKnowledge(userMessage, locale);

    const apiKey = (
      process.env.DEEPSEEK_API_KEY ||
      process.env.deepseek_api_key
    )?.trim();
    if (!apiKey) {
      return NextResponse.json({
        reply: knowledge.reply,
        fallbackWhatsApp: WHATSAPP_URL,
        source: "knowledge",
      });
    }

    const messages: ChatMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...(Array.isArray(body.messages)
        ? body.messages.slice(-10).map((m) => ({
            role: (m.role === "system" || m.role === "assistant"
              ? m.role
              : "user") as "system" | "user" | "assistant",
            content: String(m.content || "").slice(0, 1000),
          }))
        : [{ role: "user" as const, content: userMessage }]),
    ];

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages,
        max_tokens: 500,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      logger.error(
        "[api/chat]",
        `DeepSeek API error status ${response.status}`,
        null,
      );
      return NextResponse.json({
        reply: knowledge.reply,
        fallbackWhatsApp: WHATSAPP_URL,
        source: "knowledge",
      });
    }

    const data = await response.json();
    const reply =
      data.choices?.[0]?.message?.content ||
      `Please contact us on WhatsApp at ${WHATSAPP_DISPLAY}.`;

    if (reply.length > 2000) {
      return jsonError("Output too long", 500);
    }

    return NextResponse.json({
      reply,
      fallbackWhatsApp: WHATSAPP_URL,
    });
  } catch (e) {
    logger.error("[api/chat]", "chat error", e);
    const fallback = answerFromKnowledge("", "en");
    return NextResponse.json({
      reply: fallback.reply,
      fallbackWhatsApp: WHATSAPP_URL,
      source: "knowledge",
    });
  }
}
