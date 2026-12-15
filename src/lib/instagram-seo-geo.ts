export type IgPageFacts = {
  handle: string;
  known: boolean;
  name: string;
  phone: string;
  neighborhood: string;
  district: number;
  lat: string;
  lon: string;
  phraseCount: number;
  caption: string;
};

export type IgCheck = { id: string; ok: boolean; label: string };

export type CustomerLead = {
  id: string;
  role: string;
  status: string;
  name: string;
  phone: string;
  place: string;
  service: string;
};

export type IgDispatch = {
  id: string;
  name: string;
  phone: string;
  text: string;
};

export type IgSeoTick = {
  at: number;
  handle: string;
  score: number;
  district: number;
  waiting: number;
};

const LOG_KEY = "royalfam.ig-seo-geo.v1";

export function analyzeIgFacts(facts: IgPageFacts) {
  const checks: IgCheck[] = [
    { id: "handle", ok: facts.handle.trim().length > 1, label: "آیدی پیج" },
    { id: "known", ok: facts.known, label: "پیج در آگهی‌های سایت" },
    { id: "phone", ok: facts.phone.replace(/\D/g, "").length >= 8, label: "تلفن برای رساندن مشتری" },
    { id: "geo", ok: facts.lat.trim().length > 0 && facts.lon.trim().length > 0, label: "مختصات منطقهٔ پیج" },
    { id: "phrases", ok: facts.phraseCount >= 4, label: "عبارت محلی پیج" },
  ];
  const ready = checks.filter((check) => check.ok).length;
  return {
    checks,
    score: Math.round((ready / checks.length) * 100),
    geo: facts.lat && facts.lon ? `${facts.lat};${facts.lon}` : "",
  };
}

export function customersForPage(
  leads: readonly CustomerLead[],
  page: { handle: string; name: string; neighborhood: string; district: number },
): IgDispatch[] {
  const handle = page.handle.trim().replace(/^@/, "");
  if (!handle) return [];
  return leads.flatMap((lead) => {
    if (lead.role !== "customer" || lead.status === "done") return [];
    if (!samePlace(lead.place, page)) return [];
    const service = lead.service.trim() || "سالن زیبایی";
    return [
      {
        id: lead.id,
        name: lead.name,
        phone: lead.phone,
        text: `${lead.name}، ${service} در ${page.neighborhood || page.name}: https://instagram.com/${handle}`,
      },
    ];
  });
}

export function loadIgTicks(): IgSeoTick[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(LOG_KEY) ?? "[]") as IgSeoTick[];
    return Array.isArray(parsed) ? parsed.filter((item) => Number.isFinite(item?.at)) : [];
  } catch {
    return [];
  }
}

export function saveIgTick(tick: IgSeoTick) {
  const next = [tick, ...loadIgTicks()].slice(0, 48);
  if (typeof localStorage !== "undefined") localStorage.setItem(LOG_KEY, JSON.stringify(next));
  return next;
}

function samePlace(place: string, page: { neighborhood: string; district: number }) {
  const query = place.trim();
  if (!query) return false;
  const slug = `d${String(page.district).padStart(2, "0")}`;
  if (query === slug) return true;
  if (page.neighborhood && (query.includes(page.neighborhood) || page.neighborhood.includes(query))) return true;
  return false;
}
