export type IgAction = {
  at: number;
  service: string;
  place: string;
  km: number;
  siteLine: string;
  caption: string;
};

const BANDS = [
  { km: 1, label: "۱" },
  { km: 5, label: "۵" },
  { km: 10, label: "۱۰" },
  { km: 20, label: "۲۰" },
  { km: 50, label: "۵۰" },
] as const;

export const AGENT_KEY = "royalfam.ig-agent.v1";
export const AGENT_EVENT = "royalfam-ig-agent";

export function instagramAction(service: string, place: string, slot: number, at = Date.now()): IgAction | null {
  const name = service.trim();
  const where = place.trim();
  if (!name || !where) return null;
  const band = BANDS[Math.abs(slot) % BANDS.length] ?? BANDS[0];
  return {
    at,
    service: name,
    place: where,
    km: band.km,
    siteLine: `${name} تا ${band.label} کیلومتر ${where}`,
    caption: `${name} اطراف ${where}، شعاع ${band.label} کیلومتر`,
  };
}

export function shouldRun(lastAt: number | null, now: number) {
  if (lastAt == null || !Number.isFinite(lastAt)) return true;
  return now - lastAt >= 60_000;
}

export function loadRuns(): IgAction[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(AGENT_KEY) ?? "[]") as IgAction[];
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.caption === "string") : [];
  } catch {
    return [];
  }
}

export function saveRun(action: IgAction) {
  const next = [action, ...loadRuns()].slice(0, 12);
  if (typeof localStorage !== "undefined") localStorage.setItem(AGENT_KEY, JSON.stringify(next));
  return next;
}
