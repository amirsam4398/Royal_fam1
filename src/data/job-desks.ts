import { placesOf } from "@/data/catalog";
import { districtCenter } from "@/data/district-geo";

export const JOB_ROLES = ["رنگ و لایت", "ناخن", "مژه", "پذیرش سالن"] as const;

export type JobRole = {
  role: (typeof JOB_ROLES)[number];
  title: string;
  line: string;
};

export type JobDesk = {
  slug: string;
  district: number;
  name: string;
  areas: readonly string[];
  lat: string;
  lon: string;
  roles: JobRole[];
};

export const jobDesks: JobDesk[] = placesOf("district").map((place, index) => {
  const district = index + 1;
  const center = districtCenter(place.slug);
  return {
    slug: place.slug,
    district,
    name: place.name,
    areas: place.areas,
    lat: center?.lat ?? "",
    lon: center?.lon ?? "",
    roles: JOB_ROLES.map((role) => ({
      role,
      title: `استخدام ${role} در ${place.name}`,
      line: `${role} برای سالن‌های ${place.areas.join("، ")}. نام و تلفن کارفرما فقط وقتی روی کارت می‌آید که خودش آگهی را ثبت کند.`,
    })),
  };
});
