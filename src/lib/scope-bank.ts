import { placesOf, servicesOf } from "@/data/catalog";
import { hashtagsFromPhrases, scopeLines } from "@/lib/directory-style";

export function scopeBank(serviceName: string) {
  const localNames = [...placesOf("district"), ...placesOf("county")].map((place) => place.name);
  const provinceNames = placesOf("province").map((place) => place.name);
  const countryNames = [...placesOf("metro").map((place) => place.name), "ایران"];
  const local = scopeLines(serviceName, localNames);
  const province = scopeLines(serviceName, provinceNames);
  const country = scopeLines(serviceName, countryNames);
  const site = [...local, ...province, ...country];
  return {
    local,
    province,
    country,
    site,
    instagram: hashtagsFromPhrases(site, 24),
  };
}

export function defaultServiceName() {
  return servicesOf(1)[0]?.name ?? "";
}