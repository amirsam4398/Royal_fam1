import type { SalonAd } from "../data/salon-ads.ts";
import { instagramAction } from "./instagram-agent.ts";
import { instagramSalesPlan } from "./instagram-sales.ts";

export const AGENT_PLANS = {
  free: {
    id: "free",
    name: "عامل رایگان",
    price: "۰ تومان",
    line: "یک بایو و یک کپشن از نام، محله و خدمت همان آگهی.",
  },
  paid: {
    id: "paid",
    name: "عامل پولی",
    price: "گفتگو از ۸ میلیون تومان",
    line: "جواب دایرکت، چهار کپشن و شعاع یک تا پنجاه کیلومتر. پست خودکار نیست.",
  },
} as const;

export function freeAgentPack(ad: SalonAd) {
  const plan = instagramSalesPlan({
    name: ad.name,
    place: ad.neighborhood,
    service: ad.service,
    handle: ad.handle,
    offer: "",
  });
  return {
    bio: plan.bio,
    caption: plan.posts[0]?.caption ?? "",
  };
}

export function paidAgentPack(ad: SalonAd) {
  const plan = instagramSalesPlan({
    name: ad.name,
    place: ad.neighborhood,
    service: ad.service,
    handle: ad.handle,
    offer: "",
  });
  const rings = [0, 1, 2, 3, 4]
    .map((slot) => instagramAction(ad.service, ad.neighborhood, slot))
    .filter((item) => item !== null);
  return { ...plan, rings };
}
