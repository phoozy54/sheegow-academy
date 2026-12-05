import { describe, expect, it } from "bun:test";
import { answerFromKnowledge, resolveLocale } from "../src/lib/support-kb";

describe("answerFromKnowledge", () => {
  it("answers a price question in the requested language", () => {
    const so = answerFromKnowledge("qiimaha koorsada waa imisa?", "so");
    expect(so.matched).toBe(true);
    expect(so.reply).toContain("WhatsApp");

    const en = answerFromKnowledge("how much does the course cost?", "en");
    expect(en.matched).toBe(true);
    expect(en.reply.toLowerCase()).toContain("price");
  });

  it("answers enrolment, live classes and certificates", () => {
    expect(answerFromKnowledge("how do I enrol?", "en").reply).toContain(
      "sheegowacademy.com"
    );
    expect(answerFromKnowledge("when are the live classes?", "en").reply).toContain(
      "/live-classes"
    );
    expect(answerFromKnowledge("do I get a certificate?", "en").reply).toContain(
      "/verify"
    );
  });

  it("falls back to a contact answer for anything it does not know", () => {
    const answer = answerFromKnowledge("do you sell books about volcanoes?", "en");
    expect(answer.matched).toBe(false);
    expect(answer.reply).toContain("WhatsApp");
  });

  it("never invents a price", () => {
    const answer = answerFromKnowledge("how much is it?", "en");
    expect(answer.reply).not.toMatch(/\$\d/);
    expect(answer.reply).toContain("WhatsApp");
  });
});

describe("resolveLocale", () => {
  it("trusts an explicit locale", () => {
    expect(resolveLocale("ar", "hello")).toBe("ar");
  });

  it("detects Somali questions", () => {
    expect(resolveLocale(undefined, "sidee ayaan u biiraa koorsada?")).toBe("so");
  });

  it("detects Arabic script", () => {
    expect(resolveLocale(undefined, "كم سعر الدورة؟")).toBe("ar");
  });

  it("defaults to English", () => {
    expect(resolveLocale(undefined, "hello there")).toBe("en");
  });
});
