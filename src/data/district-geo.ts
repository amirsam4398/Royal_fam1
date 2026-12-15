/** Administrative centers from OpenStreetMap Nominatim. Not a salon pin and not Royal Fam's office. */
export const DISTRICT_CENTERS: Record<string, { lat: string; lon: string }> = {
  d01: { lat: "35.8076264", lon: "51.4334159" },
  d02: { lat: "35.7616129", lon: "51.3609391" },
  d03: { lat: "35.7707373", lon: "51.4280499" },
  d04: { lat: "35.7608893", lon: "51.5244599" },
  d05: { lat: "35.7595039", lon: "51.3018179" },
  d06: { lat: "35.7262196", lon: "51.4030104" },
  d07: { lat: "35.7193123", lon: "51.4438390" },
  d08: { lat: "35.7265679", lon: "51.4852361" },
  d09: { lat: "35.6949159", lon: "51.3164105" },
  d10: { lat: "35.6867716", lon: "51.3663177" },
  d11: { lat: "35.6828220", lon: "51.3941791" },
  d12: { lat: "35.6877195", lon: "51.4396385" },
  d13: { lat: "35.7073343", lon: "51.4829187" },
  d14: { lat: "35.6780570", lon: "51.4813738" },
  d15: { lat: "35.6392778", lon: "51.4704848" },
  d16: { lat: "35.6408871", lon: "51.4095764" },
  d17: { lat: "35.6595788", lon: "51.3615112" },
  d18: { lat: "35.6612525", lon: "51.2969665" },
  d19: { lat: "35.6340013", lon: "51.3680909" },
  d20: { lat: "35.6034208", lon: "51.4361839" },
  d21: { lat: "35.7193151", lon: "51.1919684" },
  d22: { lat: "35.7521532", lon: "51.2281088" },
};

export function districtCenter(slug: string) {
  return DISTRICT_CENTERS[slug] ?? null;
}

export function districtSlug(district: number) {
  return `d${String(district).padStart(2, "0")}`;
}

export function geoMeta(place: string, lat: string, lon: string) {
  return [
    { name: "geo.region", content: "IR-23" },
    { name: "geo.placename", content: place },
    { name: "geo.position", content: `${lat};${lon}` },
    { name: "ICBM", content: `${lat}, ${lon}` },
  ];
}
