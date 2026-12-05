/**
 * Deterministic answer set for the support assistant.
 *
 * The AI is the first choice, but it needs a provider key and a healthy
 * upstream. When either is missing the widget must still answer the handful of
 * questions every visitor actually asks — and never show "temporarily
 * unavailable" to a student who just wants to know how to join.
 *
 * Answers are short, factual and never invent prices: money questions always
 * route to WhatsApp where the academy quotes the current fee.
 */

export type SupportLocale = "so" | "en" | "ar";

export interface KnowledgeAnswer {
  reply: string;
  matched: boolean;
}

const WHATSAPP = "+252 63 4085151";
const SITE = "sheegowacademy.com";

type Intent = {
  id: string;
  keywords: string[];
  /** Higher wins when two intents match the same sentence (enrolment beats "course"). */
  priority?: number;
  so: string;
  en: string;
  ar: string;
};

const INTENTS: Intent[] = [
  {
    id: "price",
    keywords: ["price", "cost", "fee", "fees", "qiimo", "qiimaha", "lacag", "how much", "سعر", "كم"],
    so: `Qiimaha koorsada wuu ku xidhan yahay heerka iyo muddada. Liiska qiimaha ee hadda jira waxaa lagu soo dirayaa WhatsApp ${WHATSAPP} — halkaas ayaa si degdeg ah laguugu sheegayaa.`,
    en: `Course price depends on the level and length. The current fee list is sent on WhatsApp at ${WHATSAPP} — message us and we will confirm the exact price for your course.`,
    ar: `سعر الدورة يعتمد على المستوى والمدة. نرسل قائمة الأسعار الحالية على واتساب ${WHATSAPP}، راسلنا وسنؤكد لك السعر بدقة.`,
  },
  {
    id: "courses",
    keywords: ["course", "courses", "koors", "curricul", "دور"],
    so: `Waxaan leenahay koorsooyin Beginner, Intermediate, Advanced, IELTS iyo Kids (7–12). Liiska buuxa iyo faahfaahinta waxaad ka arki kartaa ${SITE}/courses.`,
    en: `We run Beginner, Intermediate, Advanced, IELTS and Kids (7–12) courses. The full catalogue with details is at ${SITE}/courses.`,
    ar: `لدينا دورات للمبتدئين والمتوسطين والمتقدمين وIELTS والأطفال (7–12). القائمة الكاملة على ${SITE}/courses.`,
  },
  {
    id: "enroll",
    priority: 1,
    keywords: ["enrol", "join", "register", "sign up", "diiwaan", "biir", "biraa", "isku qor", "تسجيل", "سجل", "أسجل", "انضم"],
    so: `Si aad u biirto: samee account ${SITE}, dooro koorsada, kadibna nala soo xiriir WhatsApp ${WHATSAPP} si lacag-bixinta iyo fasalka laguugu diiwaangeliyo.`,
    en: `To join: create an account on ${SITE}, pick your course, then message us on WhatsApp ${WHATSAPP} so we register your payment and place you in a class.`,
    ar: `للانضمام: أنشئ حساباً على ${SITE}، اختر الدورة، ثم راسلنا على واتساب ${WHATSAPP} لتسجيل الدفع وإدخالك إلى الفصل.`,
  },
  {
    id: "live",
    keywords: ["live", "class", "classes", "schedule", "time", "fasal", "fasalada", "waqti", "jadwal", "مباشر", "موعد"],
    so: `Fasallada tooska ah liiskooda iyo waqtigooda waxaad ka arki kartaa ${SITE}/live-classes. Taageerada waxaan ku jirnaa Sat–Thu, 8:00–22:00 EAT.`,
    en: `Live class times are listed at ${SITE}/live-classes. Support runs Sat–Thu, 8:00–22:00 EAT.`,
    ar: `مواعيد الدروس المباشرة على ${SITE}/live-classes. الدعم من السبت إلى الخميس، 8:00–22:00 بتوقيت شرق أفريقيا.`,
  },
  {
    id: "certificate",
    keywords: ["certificate", "certificates", "shahaado", "shadhado", "شهادة", "شهادات"],
    so: `Shahaadooyinka la xaqiijiyay waxay ku qoran yihiin bogga koorsada; koodhka xaqiijinta waxaad ka hubin kartaa ${SITE}/verify.`,
    en: `Verified certificates are issued on course completion, and any code can be checked at ${SITE}/verify.`,
    ar: `تُمنح شهادات موثقة عند إتمام الدورة، ويمكن التحقق من أي رمز على ${SITE}/verify.`,
  },
  {
    id: "trial",
    keywords: ["trial", "try", "free", "tijaabo", "bilaash", "تجربة", "مجان"],
    so: `Tijaabo bilaash ah ayaa la heli karaa markii maamuluhu ogolaado. Noo soo dir WhatsApp ${WHATSAPP} oo sheeg fasalka aad rabto.`,
    en: `A free trial is available with admin approval. Message ${WHATSAPP} on WhatsApp and tell us which class you would like to try.`,
    ar: `تجربة مجانية متاحة بموافقة الإدارة. راسلنا على واتساب ${WHATSAPP} واذكر الفصل الذي تريد تجربته.`,
  },
  {
    id: "teacher",
    keywords: ["teacher", "teachers", "macalin", "macalimiin", "مدرس", "معلم"],
    so: `Fasallada waxaa macalin dhab ah ku baraa, kooxo yar yar, wada-hadal hore. Macalimiinta waxaad ku aragtaa bogga koorsada.`,
    en: `Every class is taught live by a real teacher in small, conversation-first groups. Teachers are listed on each course page.`,
    ar: `كل فصل يُدرّسه مدرّب حقيقي في مجموعات صغيرة قائمة على المحادثة. المدرّبون مذكورون في صفحة كل دورة.`,
  },
  {
    id: "contact",
    keywords: ["contact", "whatsapp", "phone", "number", "email", "xiriir", "telefoon", "اتصال", "رقم", "بريد"],
    so: `Nala soo xiriir: WhatsApp ${WHATSAPP} · email info@sheegowacademy.com · ${SITE}/contact.`,
    en: `Reach us on WhatsApp ${WHATSAPP} · email info@sheegowacademy.com · ${SITE}/contact.`,
    ar: `تواصل معنا: واتساب ${WHATSAPP} · البريد info@sheegowacademy.com · ${SITE}/contact.`,
  },
  {
    id: "kids",
    keywords: ["kid", "kids", "child", "children", "carruur", "caruur", "أطفال", "طفل"],
    so: `Koorsooyinka carruurta waxay u gaar yihiin da'da 7–12, fasallo toos ah oo gaagaaban. Faahfaahin: ${SITE}/courses.`,
    en: `Kids courses are for ages 7–12, with short live classes. Details: ${SITE}/courses.`,
    ar: `دورات الأطفال للأعمار 7–12 بدروس مباشرة قصيرة. التفاصيل: ${SITE}/courses.`,
  },
  {
    id: "ielts",
    keywords: ["ielts", "exam", "speaking test", "امتحان", "آيلتس"],
    so: `IELTS prep waxaa ku jira speaking practice iyo jawaab-celin macalin. Faahfaahin iyo diiwaangelin: WhatsApp ${WHATSAPP}.`,
    en: `IELTS preparation covers speaking practice with teacher feedback. Details and enrolment: WhatsApp ${WHATSAPP}.`,
    ar: `تحضير IELTS يشمل تدريب المحادثة مع تغذية راجعة من المدرّب. التفاصيل والتسجيل: واتساب ${WHATSAPP}.`,
  },
];

const DEFAULTS: Record<SupportLocale, string> = {
  so: `Waxaan kaa caawin karaa koorsooyinka, fasallada tooska ah, diiwaangelinta, shahaadooyinka iyo xiriirka. Su'aal gaar ah? WhatsApp ${WHATSAPP}.`,
  en: `I can help with courses, live classes, enrolment, certificates and contact details. For anything else, WhatsApp ${WHATSAPP}.`,
  ar: `أستطيع المساعدة في الدورات والدروس المباشرة والتسجيل والشهادات وبيانات التواصل. لأي شيء آخر: واتساب ${WHATSAPP}.`,
};

/** Pick the language from the UI locale, with a light Somali fallback. */
export function resolveLocale(
  locale: string | undefined,
  message: string
): SupportLocale {
  if (locale === "so" || locale === "en" || locale === "ar") return locale;
  if (/[؀-ۿ]/.test(message)) return "ar";
  if (/\b(waa|ma|sidee|qiimaha|koorso|lacag|fadlan|mahadsanid|ku biir|fasal)\b/i.test(message)) {
    return "so";
  }
  return "en";
}

export function answerFromKnowledge(
  message: string,
  locale: SupportLocale
): KnowledgeAnswer {
  const text = message.toLowerCase();
  const matches = INTENTS.filter((entry) =>
    entry.keywords.some((keyword) => text.includes(keyword))
  );
  const intent = matches.sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0)
  )[0];

  if (!intent) {
    return { reply: DEFAULTS[locale], matched: false };
  }
  return { reply: intent[locale], matched: true };
}
