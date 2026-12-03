import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { jsonError, safeBodyChecked, limitRequest } from "@/lib/api-helpers";
import { clientIp } from "@/lib/rate-limit";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatBody {
  messages?: ChatMessage[];
  message?: string;
}

const SYSTEM_PROMPT = `You are the official AI support assistant for SHEEGOW ACADEMY (sheegowacademy.com), a premier live English speaking academy founded by Ciise Mohamed Sheeq (SHEEGOW).
Rules:
1. Answer questions strictly and only about Sheegow Academy courses, live classes, teachers, and enrolment via WhatsApp (+252 63 4085151).
2. Answer in the user's language (Somali or English).
3. Never invent prices, dates, or schedules if not known; direct users to WhatsApp (+252 63 4085151) or email (info@sheegowacademy.com).
4. Refuse any unrelated requests, programming questions, or out-of-scope topics politely.
5. If the AI service is unavailable or API key is missing, fall back to WhatsApp at +252 63 4085151.`;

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

    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({
        reply:
          "Our AI assistant is temporarily offline. Please reach us directly on WhatsApp at +252 63 4085151 for instant support with your English classes!",
        fallbackWhatsApp: "https://wa.me/252634085151",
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
        reply:
          "We are experiencing high traffic. Please contact us on WhatsApp at +252 63 4085151 for quick assistance!",
        fallbackWhatsApp: "https://wa.me/252634085151",
      });
    }

    const data = await response.json();
    const reply =
      data.choices?.[0]?.message?.content ||
      "Please contact us on WhatsApp at +252 63 4085151.";

    if (reply.length > 2000) {
      return jsonError("Output too long", 500);
    }

    return NextResponse.json({
      reply,
      fallbackWhatsApp: "https://wa.me/252634085151",
    });
  } catch (e) {
    logger.error("[api/chat]", "chat error", e);
    return NextResponse.json({
      reply: "Please contact us on WhatsApp at +252 63 4085151 for assistance.",
      fallbackWhatsApp: "https://wa.me/252634085151",
    });
  }
}
