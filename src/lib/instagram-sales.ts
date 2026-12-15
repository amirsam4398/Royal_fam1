export type SalesInput = {
  name: string;
  place: string;
  service: string;
  handle: string;
  offer: string;
};

export type SalesPost = { title: string; caption: string };

export type SalesPlan = {
  ready: boolean;
  missing: string[];
  bio: string;
  replies: { title: string; text: string }[];
  posts: SalesPost[];
  marketing: string[];
  tags: string[];
};

const empty: Omit<SalesPlan, "ready" | "missing"> = {
  bio: "",
  replies: [],
  posts: [],
  marketing: [],
  tags: [],
};

export function instagramSalesPlan(input: SalesInput): SalesPlan {
  const name = input.name.trim();
  const place = input.place.trim();
  const service = input.service.trim();
  const handle = input.handle.trim().replace(/^@/, "");
  const offer = input.offer.trim();
  const missing = [
    !name ? "نام کسب‌وکار" : "",
    !place ? "محله یا شهر" : "",
    !service ? "خدمت" : "",
  ].filter(Boolean);
  if (missing.length > 0) return { ready: false, missing, ...empty };

  const who = handle ? `@${handle}` : name;
  const sold = offer || service;
  const tags = Array.from(
    new Set(
      [place, service, sold, name, handle]
        .filter(Boolean)
        .map((item) => `#${item.replace(/\s+/g, "_")}`),
    ),
  );

  const bio = [`${name} · ${place}`, service, "نوبت از دایرکت", handle ? `@${handle}` : ""]
    .filter(Boolean)
    .join("\n");

  const replies = [
    {
      title: "اگر قیمت پرسید",
      text: offer
        ? `سلام. ${sold} در ${name}، ${place}. برای نوبت، اسم و روزی که می‌توانید را بفرستید.`
        : `سلام. قیمت ${service} را بدون دیدن کار حدس نمی‌زنیم. یک عکس بفرستید یا بگویید دقیقاً چه کاری می‌خواهید تا همان را قیمت بدهیم.`,
    },
    {
      title: "اگر نوبت خواست",
      text: `برای نوبت ${service} در ${place} این سه را بفرستید: اسم، روز، و محله‌تان. ${who} همان روز جواب می‌دهد.`,
    },
    {
      title: "اگر آدرس خواست",
      text: `${name} در ${place} است. محلهٔ خودتان را بگویید تا بگوییم تا حدود پنج کیلومتر همین‌جا هستیم یا نه. آدرس دقیق را بعد از قطعی شدن نوبت می‌فرستیم.`,
    },
  ];

  const posts: SalesPost[] = [
    {
      title: "نمونه کار",
      caption: [`${service} در ${place}`, `${name}. کار را بدون فیلتر سنگین بگذارید.`, "نوبت از دایرکت.", tags.slice(0, 4).join(" ")].join("\n"),
    },
    {
      title: "پرسش مشتری",
      caption: [`قبل از ${service} معمولاً این را می‌پرسند: چقدر طول می‌کشد و برای چه کسی مناسب است؟`, `جواب را در کپشن ${place} بنویسید، نه در استوریِ بدون متن.`, tags.slice(0, 3).join(" ")].join("\n"),
    },
    {
      title: "پیشنهاد این هفته",
      caption: [`${sold}`, `${name} در ${place} این هفته نوبت باز دارد.`, "دایرکت: اسم و روز.", tags.slice(0, 4).join(" ")].join("\n"),
    },
    {
      title: "روایت محلی",
      caption: [`امروز در ${place} یک ${service} انجام شد.`, "محله را در خط اول بنویسید تا کسی که همان اطراف می‌گردد، پیج را بفهمد.", who].filter(Boolean).join("\n"),
    },
  ];

  const marketing = [
    `خط اول بایو و هر کپشن باید ${place} و ${service} را داشته باشد.`,
    "به دایرکت همان روز جواب بدهید. سه پاسخ آمادهٔ بالا را کپی کنید و فقط اسم مشتری را عوض کنید.",
    "هفته‌ای سه پست کافی است: یک نمونه کار، یک پرسش، یک فراخوان نوبت. تخفیف درصدی نسازید مگر خودتان عددش را نوشته باشید.",
    `در استوری، مکان ${place} را بگذارید. شعاع مفید برای سالن، یک تا پنج کیلومتر همان محله است.`,
    "دنبال‌کننده نخرید. این عامل از اینستاگرام عدد نمی‌خواند و پست هم نمی‌فرستد.",
  ];

  return { ready: true, missing: [], bio, replies, posts, marketing, tags };
}

export function visiblePlan(plan: SalesPlan, tier: "free" | "paid"): SalesPlan {
  if (!plan.ready || tier === "paid") return plan;
  return {
    ...plan,
    replies: plan.replies.slice(0, 1),
    posts: plan.posts.slice(0, 1),
    marketing: plan.marketing.slice(0, 1),
  };
}
