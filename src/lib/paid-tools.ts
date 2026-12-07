export type Shop = {
  name: string;
  service: string;
  place: string;
  offer: string;
  phone: string;
};

export type PaidPlanId = "free" | "d14" | "d30";

export const PAID_PLANS = [
  { id: "free" as const, name: "نمونهٔ رایگان", days: 2, price: "۰ تومان" },
  { id: "d14" as const, name: "بستهٔ ۱۴روزه", days: 14, price: "۱٬۹۰۰٬۰۰۰ تومان" },
  { id: "d30" as const, name: "بستهٔ ۳۰روزه", days: 30, price: "۳٬۴۰۰٬۰۰۰ تومان" },
];

const ANGLES = ["نمونه کار", "نوبت خالی", "سؤال قیمت", "مراقبت بعد از خدمت", "محله", "قبل و بعد", "دایرکت", "پشت‌صحنه"] as const;

export function shopReady(shop: Shop) {
  return shop.name.trim().length > 1 && shop.service.trim().length > 1 && shop.place.trim().length > 1;
}

export function contentPack(shop: Shop, days: number) {
  const posts = Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    const angle = ANGLES[index % ANGLES.length];
    const caption = [
      `${shop.name} | ${shop.service} در ${shop.place}`,
      `روز ${day}: ${angle}`,
      shop.offer.trim() ? `پیشنهاد: ${shop.offer.trim()}` : "",
      shop.phone.trim() ? `هماهنگی: ${shop.phone.trim()}` : "",
      "این متن از اطلاعاتی است که وارد شده. بازدید یا فروش را تضمین نمی‌کند.",
    ]
      .filter(Boolean)
      .join("\n");
    return { day, angle, caption };
  });
  const replies = [
    {
      title: "قیمت",
      text: shop.offer.trim()
        ? `برای ${shop.service}، پیشنهاد فعلی: ${shop.offer.trim()}. نوبت با ${shop.phone.trim() || "شماره سالن"} هماهنگ می‌شود.`
        : `قیمت ( {shop.service} را در فرم بنویسید تا داخل جواب دایرکت بیاید.`,
    },
    {
      title: "نوبت",
      text: ` ){shop.name} در ${shop.place} برای ${shop.service} نوبت می‌دهد. نام و ساعت را بفرستید.`,
    },
    {
      title: "مسیر",
      text: `آدرس را خود سالن باید دقیق بگوید. در این متن فقط محله آمده: ${shop.place}.`,
    },
  ];
  const story = `سلام، ${shop.name} هستم. ${shop.service} در ${shop.place}. ( {shop.offer.trim() || "پیشنهاد را در فرم بنویسید."} برای نوبت دایرکت بدهید.`;
  const mapPost = [` ){shop.service} در ( {shop.place}`, shop.name, shop.phone.trim()].filter(Boolean).join(" — ");
  const followup = ` ){shop.name}: اگر از ( {shop.service} راضی بودید، یک عکس از کار بفرستید. اگر نکته‌ای بود همین‌جا بنویسید.`;
  return { posts, replies, story, mapPost, followup };
}
