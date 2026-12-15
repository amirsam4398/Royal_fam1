export const CARD = {
  number: "6104338941802312",
  grouped: "6104 3389 4180 2312",
  holder: "میثم یعقوبی حسنعلی ده",
};

export const FREE_TOKENS = 10;
export const FREE_CALENDAR_DAYS = 2;
export const PAID_CALENDAR_DAYS = 14;

export const PLANS = [
  { id: "m1", label: "یک‌ماهه", days: 30, price: "۴٫۹ میلیون تومان", tokens: 40 },
  { id: "m2", label: "دوماهه", days: 60, price: "۸٫۹ میلیون تومان", tokens: 90 },
  { id: "m3", label: "سه‌ماهه", days: 90, price: "۱۲٫۹ میلیون تومان", tokens: 150 },
  { id: "m6", label: "شش‌ماهه", days: 180, price: "۲۲٫۹ میلیون تومان", tokens: 320 },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export type Ledger = {
  tokens: number;
  planId: PlanId | null;
  receipt: string;
};

export function freshLedger(): Ledger {
  return { tokens: FREE_TOKENS, planId: null, receipt: "" };
}

export function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function buildBrief(input: { name: string; place: string; service: string; terms: readonly string[] }) {
  const name = input.name.trim() || "کسب‌وکار";
  const place = input.place.trim() || "تهران";
  const service = input.service.trim() || "خدمات زیبایی";
  const terms = [...new Set(input.terms.map((term) => term.trim()).filter(Boolean))].slice(0, 12);
  const lines = [
    `${name} در ${place} برای ${service} یک صفحهٔ مشخص می‌خواهد، نه یک آگهی که فردا پاک شود.`,
    `مشتری معمولاً نام ${service} را کنار نام ${place} جستجو می‌کند. این متن همان دو اسم را در جملهٔ اول آورده است.`,
    ...terms.map(
      (term) =>
        `برای جستجوی «${term}»، ${name} باید بگوید ${service} در ${place} انجام می‌شود و راه نوبت چیست. تکرار همین جمله با واژهٔ دیگر، صفحه را بلند نمی‌کند.`,
    ),
    `نمونه کار، قیمت حدودی و زمان نوبت را ${name} باید از واقعیت خودش بنویسد. این پیش‌نویس جای آن عددها را خالی نمی‌گذارد و عدد جعلی هم نمی‌سازد.`,
    `اگر سایت جدا دارد، عنوان صفحه و تیتر باید هر دو ${service} و ${place} را داشته باشند و متن از همین‌جا کپی نشود مگر اینکه مال خود ${name} باشد.`,
  ];
  const text = lines.join("\n\n");
  return { text, words: countWords(text), terms };
}

export function contentDays(input: { name: string; service: string; place: string; days: number }) {
  const name = input.name.trim() || "کسب‌وکار";
  const service = input.service.trim() || "خدمت";
  const place = input.place.trim() || "شهر";
  const seeds = [
    `یک نمونه کار ${service}، با نام ${place} در جملهٔ اول`,
    `جواب یک سؤال رایج دربارهٔ ${service}، بدون وعدهٔ نتیجه`,
    `معرفی ${name} در دو جمله: کجاست و چه نوبتی باز است`,
    `مقایسهٔ انتظار مشتری با کاری که ${name} واقعاً انجام می‌دهد`,
    `دعوت به نوبت ${service} برای همین هفته در ${place}`,
    `پشت‌صحنهٔ کوتاه، بدون فیلتر سنگین`,
    `یک اشتباه رایج مشتری ${service} و اصلاحش`,
  ];
  const count = Math.max(0, Math.min(input.days, PAID_CALENDAR_DAYS));
  return Array.from({ length: count }, (_, index) => ({
    day: index + 1,
    line: seeds[index % seeds.length] ?? seeds[0],
  }));
}

export function applyPlan(ledger: Ledger, planId: PlanId, receipt: string) {
  const plan = PLANS.find((item) => item.id === planId);
  const ref = receipt.trim();
  if (!plan || ref.length < 4) return ledger;
  return { tokens: ledger.tokens + plan.tokens, planId, receipt: ref };
}

export function spendToken(ledger: Ledger, cost: number) {
  if (cost <= 0) return { ledger, ok: true as const };
  if (ledger.tokens < cost) return { ledger, ok: false as const };
  return { ledger: { ...ledger, tokens: ledger.tokens - cost }, ok: true as const };
}
