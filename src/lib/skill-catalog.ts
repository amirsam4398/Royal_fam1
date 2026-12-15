import { salonsIn } from "../data/salon-ads.ts";
import manifest from "../../skills/royal-fam-master/manifests/skills.json" with { type: "json" };
import { directoryStylePhrases, hashtagsFromPhrases, kilometerRings } from "./directory-style.ts";
import { auditDocument } from "./seo-audit-rules.ts";

export type SkillCategory = "seo" | "content" | "instagram" | "analytics" | "leads" | "automation" | "engineering";

export type MasterSkill = {
  name: string;
  category: SkillCategory;
  path: string;
  purpose: string;
};

export type SkillInput = {
  service: string;
  place: string;
  area: string;
  name: string;
  handle: string;
  phone: string;
  title: string;
  description: string;
  text: string;
  terms: string;
  rival: string;
};

export const CATEGORY_LABEL: Record<SkillCategory, string> = {
  seo: "سئو و جئو",
  content: "تولید محتوا",
  instagram: "اینستاگرام",
  analytics: "تحلیل",
  leads: "بازاریابی",
  automation: "اتوماسیون",
  engineering: "مهندسی",
};

export const SKILLS = manifest.skills as MasterSkill[];

const fa = "۰۱۲۳۴۵۶۷۸۹";

function latinDigits(value: string) {
  return value.replace(/[۰-۹]/g, (digit) => String(fa.indexOf(digit)));
}

function phraseOf(input: SkillInput) {
  const service = input.service.trim();
  const place = input.place.trim();
  return service && place ? `${service} در ${place}` : "";
}

function districtOf(place: string) {
  const match = latinDigits(place).match(/(\d{1,2})/);
  if (!match) return null;
  const district = Number(match[1]);
  return district >= 1 && district <= 22 ? district : null;
}

function report(summary: string, finding: string, next: string) {
  return [`خلاصه: ${summary}`, `یافته: ${finding}`, "متریک: unknown", "محدودیت: حجم جستجو، رتبه، بازدید و بک‌لینک از منبع خارجی خوانده نشده.", `قدم بعد: ${next}`].join("\n");
}

export function runSkill(name: string, input: SkillInput) {
  const skill = SKILLS.find((item) => item.name === name);
  if (!skill) return "این مهارت در فهرست ۶۶تایی نیست.";
  const phrase = phraseOf(input);
  const rings = phrase ? kilometerRings(input.service.trim(), input.place.trim()) : [];
  const phrases = phrase ? directoryStylePhrases(input.service.trim(), input.place.trim()) : [];
  const title = input.title.trim() || (phrase ? `${phrase} | رویال فام` : "");
  const audit = auditDocument({
    title,
    description: input.description.trim(),
    h1: phrase || title,
    text: input.text.trim(),
    target: input.service.trim(),
  });
  const district = districtOf(input.place);
  const ads = district ? salonsIn(district) : [];
  const handle = input.handle.trim().replace(/^@/, "");

  if (!phrase && ["keyword-research", "keyword-clustering", "local-seo", "geo-optimizer", "seo-copywriter", "persian-article-writer", "content-calendar", "landing-page-generator", "faq-generator", "instagram-seo", "hashtag-research", "social-content-planner"].includes(name)) {
    return report(skill.purpose, "خدمت و مکان وارد نشده.", "نام خدمت و مکان را بنویسید و دوباره اجرا کنید.");
  }

  switch (name) {
    case "technical-seo-auditor":
    case "on-page-seo":
      return report("عنوان و متن واردشده بررسی شد.", audit.findings.map((item) => item.message).join(" "), audit.findings[0]?.fix ?? "عنوان را کامل کنید.");
    case "keyword-research":
    case "keyword-clustering":
      return report("عبارت‌ها از خدمت و مکان ساخته شد.", phrases.slice(0, 6).join(" | "), "حجم جستجو را فقط از منبع تأییدشده اضافه کنید.");
    case "programmatic-seo":
      return report("صفحه فقط وقتی ساخته می‌شود که خدمت و مکان یکتا باشد.", phrase ? `مسیر نمونه: /directory` : "خدمت و مکان یکتا نیست.", "صفحهٔ تکراری نسازید.");
    case "schema-generator":
      return report(
        "اسکیما فقط از نام و مکان واردشده ساخته شد.",
        phrase ? JSON.stringify({ "@type": "Service", name: input.name.trim() || phrase, areaServed: input.place.trim() }) : "نام یا مکان تأییدشده نیست.",
        "ساعت کاری و آدرس دقیق را خود کسب‌وکار بدهد.",
      );
    case "internal-linking":
      return report("لینک داخلی از مسیرهای واقعی سایت است.", "/salons  /clinics  /jobs  /skills  /directory", "به صفحه‌ای که وجود ندارد لینک ندهید.");
    case "sitemap-indexing":
      return report("نقشهٔ سایت اصلی معرفی شد.", "https://royalfam1.vercel.app/sitemap.xml", "پوشش ایندکس را در سرچ کنسول ببینید، نه در این صفحه.");
    case "core-web-vitals":
      return report("LCP و INP و CLS اینجا اندازه گرفته نشده.", "unknown", "گزارش میدانی کروم را جدا وارد کنید.");
    case "local-seo":
    case "geo-optimizer":
      return report("سئو محلی از شعاع همین مکان ساخته شد.", rings.map((ring) => ring.site).join(" | "), "مختصات پین سالن را جدا از مرکز منطقه ثبت کنید.");
    case "ai-search-visibility":
      return report("آزمونی از جمنای، کلود یا چت‌جی‌پی‌تی ثبت نشده.", "unknown", "سؤال، تاریخ و موتور را خودتان یادداشت کنید.");
    case "content-strategist":
    case "content-calendar":
    case "social-content-planner":
      return report("تقویم از همان عبارت ساخته شد و منتشر نشد.", rings.slice(0, 3).map((ring, index) => `روز ${index + 1}: ${ring.instagram}`).join("\n"), "انتشار فقط با تأیید شماست.");
    case "persian-article-writer":
    case "seo-copywriter":
    case "landing-page-generator":
    case "product-description-writer":
      return report("یک بند فارسی از اطلاعات واردشده نوشته شد.", `${phrase}. ${input.area.trim() ? `محله: ${input.area.trim()}.` : ""} این متن رتبه نمی‌سازد.`, "قیمت و آدرس را خود کسب‌وکار اضافه کند.");
    case "faq-generator":
      return report("دو پرسش از همین عبارت ساخته شد.", `پرسش: ${phrase} کجاست؟\nجواب: در صفحهٔ محلی همان خدمت، اگر ساخته شده باشد.`, "جواب را با واقعیت سالن عوض کنید.");
    case "content-refresh":
    case "content-quality-checker":
      return report("کیفیت متن واردشده سنجیده شد.", input.text.trim() ? `طول متن واردشده کافی ${input.text.trim().length > 80 ? "به نظر می‌رسد" : "نیست"}.` : "متنی وارد نشده.", "جملهٔ تکراری اضافه نکنید.");
    case "multi-platform-repurposing":
      return report("همان جمله برای سه جا جدا شد.", phrase ? `سایت: ${phrase}\nاینستاگرام: ${rings[0]?.instagram ?? phrase}\nبله: ${phrase}` : "عبارت نیست.", "هیچ‌کدام ارسال نمی‌شود.");
    case "instagram-profile-auditor":
    case "instagram-seo":
      return report("پیج از روی آیدی واردشده سنجیده شد.", handle ? `@${handle} برای ${phrase}` : "آیدی پیج نیست.", "اینستاگرام از سرور خوانده نمی‌شود.");
    case "instagram-insights-analyst":
    case "instagram-comment-analyzer":
    case "youtube-channel-auditor":
    case "youtube-comment-reader":
    case "social-listening":
      return report("بازدید، کامنت و اینسایت خوانده نشد.", "unknown", "خروجی رسمی خود اینستاگرام یا یوتیوب را وارد کنید.");
    case "hashtag-research":
      return report("هشتگ از عبارت ساخته شد.", hashtagsFromPhrases(phrases, 6).join(" "), "تعداد پست هر هشتگ unknown است.");
    case "competitor-social-analysis":
    case "competitor-discovery":
      return report("فقط آگهی ثبت‌شدهٔ همان منطقه فهرست شد.", district ? ads.map((ad) => ad.name).join("، ") || "آگهی نیست." : "شمارهٔ منطقهٔ ۱ تا ۲۲ را بنویسید.", "رقیب خارج از فهرست ساخته نمی‌شود.");
    case "website-intelligence":
      return report("سایت مشتری فقط از متن واردشده خوانده شد.", input.title.trim() || input.text.trim() || "عنوان یا متن سایت وارد نشده.", "صفحه را از اینجا دانلود نمی‌کنیم.");
    case "serp-analysis":
    case "backlink-analysis":
    case "traffic-analysis":
    case "conversion-analysis":
    case "automated-reporting":
      return report("گزارش خارجی در دست نیست.", "unknown", "خروجی سرچ کنسول یا ادپیکس را وارد کنید. صفر بودن ادپیکس یعنی رویداد نرسیده.");
    case "swot-analysis":
      return report("سوات فقط اگر متن داشته باشید ساخته می‌شود.", input.text.trim() ? `قوت مشاهده‌شده در متن شما: ${input.text.trim().slice(0, 180)}` : "متن تحلیل وارد نشده.", "ضعف و تهدید را از حدس ننویسید.");
    case "lead-discovery":
    case "lead-scoring":
    case "business-directory-builder":
    case "crm-assistant":
    case "customer-intent-detection":
    case "follow-up-automation":
    case "client-report-generator":
      return report("مشتری جدیدی ساخته نشد.", input.phone.trim() ? `شمارهٔ واردشده برای پیگیری دستی: ${input.phone.trim()}` : "شماره یا درخواست واقعی نیست.", "پیام را خودتان بفرستید.");
    case "sales-copy-generator":
      return report("متن فروش از نام و خدمت نوشته شد.", phrase ? `${input.name.trim() || "این کسب‌وکار"} برای ${phrase} نوبت هماهنگ می‌کند.` : "خدمت و مکان را بنویسید.", "قیمت را خودتان بنویسید.");
    case "autonomous-orchestrator":
    case "scheduled-task-manager":
    case "api-integration":
    case "database-manager":
    case "workflow-recovery":
    case "cost-optimizer":
      return report("این مهارت بدون تأیید شما اجرا، هزینه یا استقرار نمی‌کند.", "هیچ وظیفهٔ پس‌زمینه‌ای شروع نشد.", "دستور را جدا تأیید کنید.");
    case "data-quality-guard":
      return report("خالی بودن فیلدها بررسی شد.", `خدمت: ${input.service.trim() ? "هست" : "نیست"}، مکان: ${input.place.trim() ? "هست" : "نیست"}، تلفن: ${input.phone.trim() ? "هست" : "نیست"}`, "فیلد خالی را پر کنید.");
    case "security-auditor":
      return report("رمز یا کلید در این فرم بررسی نمی‌شود.", "رمز را اینجا ننویسید.", "صفحهٔ امنیت سایت جداست.");
    case "human-approval-gate":
      return report("خروجی این صفحه پیش‌نویس است.", "انتشار، پوش و پیام خودکار انجام نشد.", "اگر متن درست است، خودتان منتشر کنید.");
    case "performance-monitor":
      return report("سرعت این اجرا اندازه گرفته نشد.", "unknown", "گزارش میدانی را جدا بیاورید.");
    case "react-typescript-engineer":
    case "vite-build-engineer":
    case "backend-api-engineer":
    case "database-migration-engineer":
    case "deployment-cicd-engineer":
      return report("این اجرا کد را عوض نمی‌کند.", "معماری فعلی TanStack Start و Vite است، نه Next.js.", "تغییر کد فقط در مخزن و بعد از تأیید پوش می‌شود.");
    case "ui-ux-auditor":
    case "accessibility-auditor":
      return report("این فرم برچسب فارسی و دکمهٔ درشت دارد.", "ممیزی کامل پیکسلی اینجا انجام نشده.", "صفحه را روی موبایل جدا نگاه کنید.");
    case "playwright-test-engineer":
      return report("این دکمه تست مرورگر را اجرا نمی‌کند.", "تست واحد فهرست مهارت‌ها جداست.", "تست را در محیط ساخت اجرا کنید.");
    default:
      return report(skill.purpose, "برای این مهارت منبع زنده وصل نیست.", "دادهٔ تأییدشده را در فرم بنویسید.");
  }
}

export const emptySkillInput = (): SkillInput => ({
  service: "",
  place: "",
  area: "",
  name: "",
  handle: "",
  phone: "",
  title: "",
  description: "",
  text: "",
  terms: "",
  rival: "",
});
