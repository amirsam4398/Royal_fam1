import { placesOf } from "@/data/catalog";
import { districtCenter, districtSlug } from "@/data/district-geo";
import { salonAds, salonsIn, TEHRAN_DISTRICTS } from "@/data/salon-ads";
import { directoryStylePhrases, kilometerRings } from "@/lib/directory-style";
import { bankParts } from "@/lib/seo";

export type WatchTarget = { handle: string; district: number };

export type WatchTick = {
  at: number;
  handle: string;
  district: number;
  phrases: number;
  rivals: number;
};

const TARGET_KEY = "royalfam.watch-target";
const LOG_KEY = "royalfam.watch-log";

export function cleanHandle(value: string) {
  return value.trim().replace(/^@/, "").toLowerCase();
}

export function retrievePage(handle: string, district: number) {
  const id = cleanHandle(handle);
  const known = id ? salonAds.find((ad) => ad.handle.toLowerCase() === id) ?? null : null;
  const scope = known?.district ?? district;
  const place = placesOf("district").find((item) => item.slug === districtSlug(scope));
  const where = place?.name ?? `منطقه ${scope}`;
  const areas = place?.areas ?? [];
  const rivals = salonsIn(scope).filter((ad) => ad.slug !== known?.slug);
  const phrases = unique([
    ...directoryStylePhrases("سالن زیبایی", where, areas),
    ...directoryStylePhrases("استخدام", where, areas),
    ...kilometerRings("سالن زیبایی", where).map((band) => band.site),
    ...kilometerRings("استخدام", where).map((band) => band.instagram),
  ]);
  const parts = bankParts();
  return {
    handle: id,
    district: scope,
    placeName: where,
    areas,
    center: districtCenter(districtSlug(scope)),
    mine: known,
    rivals,
    phrases: rankPhrases(phrases, id),
    bank: parts,
    bars: [
      { label: "ترکیب قصد", value: parts.intent },
      { label: "پسوند تجاری", value: parts.suffix },
      { label: "محله", value: parts.area },
    ],
    districtBars: TEHRAN_DISTRICTS.map((item) => ({ district: item, value: salonsIn(item).length })),
  };
}

export function tickFromTarget(target: WatchTarget, at = Date.now()): WatchTick {
  const pack = retrievePage(target.handle, target.district);
  return {
    at,
    handle: pack.handle,
    district: pack.district,
    phrases: pack.bank.total,
    rivals: pack.rivals.length,
  };
}

export function loadTarget(): WatchTarget | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(TARGET_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WatchTarget;
    if (!parsed || typeof parsed.handle !== "string" || typeof parsed.district !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveTarget(target: WatchTarget) {
  localStorage.setItem(TARGET_KEY, JSON.stringify({ handle: cleanHandle(target.handle), district: target.district }));
}

export function loadTicks(): WatchTick[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(LOG_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as WatchTick[];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item?.at === "number") : [];
  } catch {
    return [];
  }
}

export function pushTick(tick: WatchTick) {
  const next = [tick, ...loadTicks()].slice(0, 48);
  localStorage.setItem(LOG_KEY, JSON.stringify(next));
  return next;
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function rankPhrases(phrases: string[], handle: string) {
  const tokens = handle.split(/[._-]+/).filter((token) => token.length > 2);
  return [...phrases].sort((left, right) => score(right, tokens) - score(left, tokens));
}

function score(phrase: string, tokens: string[]) {
  const text = phrase.toLowerCase();
  return tokens.reduce((sum, token) => sum + (text.includes(token) ? 1 : 0), 0);
}
