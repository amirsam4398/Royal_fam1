import { hashtagsFromPhrases } from "./directory-style.ts";

export type SalonSnapshot = {
  slug: string;
  name: string;
  handle: string;
  phone: string;
  address: string;
  neighborhood: string;
  service: string;
  site: string;
  district: number;
  lat: string;
  lon: string;
};

export type BoardChannel = {
  id: string;
  name: string;
  ready: boolean;
  detail: string;
  href: string;
};

export type BoardDay = {
  day: string;
  channel: string;
  line: string;
  note: string;
  paid: boolean;
};

const DAYS = ["روز اول", "روز دوم", "روز سوم", "روز چهارم", "روز پنجم", "روز ششم", "روز هفتم"] as const;

export function salonBoard(salon: SalonSnapshot) {
  const handle = salon.handle.trim().replace(/^@/, "");
  const where = salon.neighborhood || salon.name;
  const phrase = `${salon.service} در ${where}`;
  const tags = hashtagsFromPhrases([phrase, `${salon.name} ${where}`], 4);
  const geo = salon.lat && salon.lon ? `${salon.lat},${salon.lon}` : "";
  const baleText = `${salon.name}، ${phrase}. ${salon.address}. تلفن ${salon.phone}`;
  const channels: BoardChannel[] = [
    {
      id: "instagram",
      name: "پیج اینستاگرام",
      ready: handle.length > 1,
      detail: handle ? `@${handle}` : "آیدی در فهرست این سالن نیست.",
      href: handle ? `https://instagram.com/${handle}` : "",
    },
    {
      id: "explore",
      name: "اکسپلور",
      ready: tags.length > 0,
      detail: tags.join(" "),
      href: "",
    },
    {
      id: "trends",
      name: "گوگل ترند",
      ready: phrase.length > 0,
      detail: phrase,
      href: `https://trends.google.com/trends/explore?geo=IR&q=${encodeURIComponent(phrase)}`,
    },
    {
      id: "neshan",
      name: "نشان",
      ready: geo.length > 0,
      detail: geo ? `مرکز منطقه ${geo}، نه پین خود سالن.` : "مختصات منطقه نیست.",
      href: geo ? `https://neshan.org/maps/@${salon.lat},${salon.lon},16z` : "",
    },
    {
      id: "bale",
      name: "بله",
      ready: baleText.length > 0,
      detail: "متن معرفی برای اشتراک در بله.",
      href: `https://ble.ir/share?text=${encodeURIComponent(baleText)}`,
    },
    {
      id: "snapp",
      name: "اسنپ",
      ready: salon.address.trim().length > 0 && salon.phone.replace(/\D/g, "").length >= 8,
      detail: `${salon.name}، ${salon.address}، ${salon.phone}`,
      href: "",
    },
    {
      id: "site",
      name: "سایت سالن",
      ready: salon.site.trim().length > 0,
      detail: salon.site.trim() || "سایت در فهرست این سالن نیست.",
      href: salon.site.trim(),
    },
    {
      id: "royal",
      name: "آگهی رویال فام",
      ready: salon.slug.length > 0,
      detail: "صفحهٔ همین سالن در رویال فام.",
      href: `/salons/${salon.slug}`,
    },
  ];

  const one: BoardDay[] = [
    {
      day: DAYS[0],
      channel: "اینستاگرام",
      line: `${phrase}. ${tags.join(" ")}`,
      note: "تقویم رایگان یک‌روزه. حجم اکسپلور و ترند خوانده نشده.",
      paid: false,
    },
  ];
  const three: BoardDay[] = [
    one[0],
    {
      day: DAYS[1],
      channel: "نشان و نقشه",
      line: `${salon.name} در ${where}. ${salon.address}`,
      note: "روز دوم برای نقشه. مختصات، مرکز منطقه است.",
      paid: false,
    },
    {
      day: DAYS[2],
      channel: "بله",
      line: baleText,
      note: "روز سوم برای پیام‌رسان. ارسال خودکار نیست.",
      paid: false,
    },
  ];
  const paidChannels = ["اینستاگرام", "گوگل ترند", "نشان", "بله", "سایت", "اسنپ", "اینستاگرام"] as const;
  const paid: BoardDay[] = paidChannels.map((channel, index) => ({
    day: DAYS[index] ?? `روز ${index + 1}`,
    channel,
    line: index % 2 === 0 ? `${phrase}، ${salon.name}` : `${salon.name}، ${salon.address}`,
    note: "تقویم پولی هفت‌روزه. پست و تبلیغ خودکار ساخته نمی‌شود.",
    paid: true,
  }));

  return { phrase, tags, channels, one, three, paid };
}
