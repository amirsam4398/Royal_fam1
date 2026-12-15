/** Directory phrase shapes: service + place, near me, neighborhood. Not a ranking claim. */
export const OBSERVED_DIRECTORY_PHRASES = [
  "سالن زیبایی در تهران",
  "سالن زیبایی در مشهد",
  "سالن زیبایی در کرج",
  "سالن زیبایی در اصفهان",
  "سالن زیبایی در شیراز",
  "سالن زیبایی در پیروزی",
  "سالن زیبایی در تهرانپارس",
  "سالن‌های زیبایی تهران",
  "کلینیک‌های زیبایی تهران",
  "کلینیک زیبایی در تهران",
  "کلینیک کاشت مو در تهران",
  "کلینیک لیزر در فردیس",
  "مرکز لیزر در ظفر",
  "کاشت و اکستنشن مژه در تهران",
  "خدمات مژه در جنت آباد",
  "میکروبلیدینگ در تهران",
  "سالن کاشت ناخن در پرند",
  "کوتاهی مو در اراک",
  "اکستنشن مو در شرق تهران",
  "فیشیال در آبادان",
  "آرایشگاه زنانه در نزدیکی من",
  "سالن زیبایی بانوان در نزدیکی من",
  "ابروکار در نزدیکی من",
] as const;

export function directoryStylePhrases(service: string, place: string, areas: readonly string[] = []) {
  const name = service.trim();
  const where = place.trim();
  if (!name || !where) return [];
  return [
    `${name} در ${where}`,
    `نوبت ${name} در ${where}`,
    `${name} در نزدیکی من`,
    ...areas.slice(0, 4).map((area) => `${name} در ${area}`),
  ];
}

export const LOCAL_RINGS = [
  { id: "near", label: "نزدیک" },
  { id: "district", label: "منطقه" },
  { id: "city", label: "شهر" },
  { id: "wide", label: "استان" },
] as const;

export type RingId = (typeof LOCAL_RINGS)[number]["id"];

export function localRings(service: string, place: string, areas: readonly string[]) {
  const name = service.trim();
  const where = place.trim();
  if (!name || !where) return [];
  return [
    { id: "near" as const, label: "نزدیک", phrases: [`${name} در نزدیکی من`, ...areas.slice(0, 2).map((area) => `${name} در ${area}`)] },
    { id: "district" as const, label: "منطقه", phrases: [`${name} در ${where}`] },
    { id: "city" as const, label: "شهر", phrases: [`نوبت ${name} در ${where}`, `قیمت ${name} در ${where}`] },
    { id: "wide" as const, label: "استان", phrases: [`${name} در استان`, `${name} نزدیک ${where}`] },
  ];
}

export function aiAnswerPhrases(service: string, place: string) {
  const name = service.trim();
  const where = place.trim();
  if (!name || !where) return [];
  return [
    `آدرس ${name} در ${where}`,
    `قیمت ${name} در ${where}`,
    `شماره ${name} در ${where}`,
    `${name} نزدیک ${where}`,
  ];
}

export function scopeLines(service: string, places: readonly string[]) {
  const name = service.trim();
  if (!name) return [];
  return places.flatMap((place) => {
    const where = place.trim();
    if (!where) return [];
    return [`${name} در ${where}`, `نوبت ${name} در ${where}`];
  });
}

export function kilometerRings(service: string, place: string) {
  const name = service.trim();
  const where = place.trim();
  if (!name || !where) return [];
  const bands = [
    { km: 1, label: "۱" },
    { km: 5, label: "۵" },
    { km: 10, label: "۱۰" },
    { km: 20, label: "۲۰" },
    { km: 50, label: "۵۰" },
  ] as const;
  return bands.map((band) => {
    const site = `${name} تا ${band.label} کیلومتر ${where}`;
    const instagram = `${name} اطراف ${where}، شعاع ${band.label} کیلومتر`;
    return {
      km: band.km,
      label: band.label,
      site,
      instagram,
      tags: hashtagsFromPhrases([site, instagram], 2),
    };
  });
}

export function contentCalendar(service: string, place: string) {
  const phrases = directoryStylePhrases(service, place);
  if (phrases.length === 0) return [];
  return [
    { when: "روز اول", where: "اینستاگرام", line: phrases[2] ?? phrases[0], note: "یک نمونه کار و همین جمله. هشتگ جدا ساخته می‌شود." },
    { when: "روز دوم", where: "سایت", line: phrases[0], note: "عنوان صفحه همین ترکیب خدمت و مکان بماند." },
  ];
}

export function hashtagsFromPhrases(phrases: readonly string[], limit = 12) {
  const tags: string[] = [];
  for (const phrase of phrases) {
    const tag = phrase
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .trim()
      .replace(/\s+/g, "_");
    if (!tag || tags.includes(tag)) continue;
    tags.push(tag);
    if (tags.length >= limit) break;
  }
  return tags.map((tag) => `#${tag}`);
}

