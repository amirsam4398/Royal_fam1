import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Shell } from "@/components/shell";
import { StarRow } from "@/components/reputation-panel";
import { placesOf } from "@/data/catalog";
import { TEHRAN_DISTRICTS, salonsIn } from "@/data/salon-ads";
import { districtCenter, districtSlug } from "@/data/district-geo";
import { averageStars, reviewsFor } from "@/lib/reputation";
import { faNum, faRaw } from "@/lib/seo";

export const Route = createFileRoute("/salons")({
  component: SalonsPage,
  head: () => ({
    meta: [
      { title: "آگهی سالن زیبایی ۲۲ منطقه تهران | رویال فام" },
      {
        name: "description",
        content:
          "آگهی سالن زیبایی برای مناطق تهران با تلفن و پیج، فقط از فهرست عمومی. جایی که ده سالن تأیید نشد، آگهی ساختگی گذاشته نشده است.",
      },
    ],
  }),
});

function SalonsPage() {
  const [district, setDistrict] = useState(1);
  const ads = salonsIn(district);
  const center = districtCenter(districtSlug(district));
  const mapHref = center
    ? `https://www.openstreetmap.org/?mlat=${center.lat}&mlon=${center.lon}#map=13/${center.lat}/${center.lon}`
    : null;

  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-4">
        <p className="text-sm font-semibold text-wine">۲۲ منطقه تهران</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold text-balance sm:text-4xl">آگهی سالن، منطقه به منطقه</h1>
        <p className="mt-3 max-w-2xl text-muted">
          برای هر منطقه حداکثر ده سالن. فقط جایی آگهی هست که نام و تلفن در فهرست عمومی بوده. پیج و سایت اگر در همان فهرست نبوده، خالی است. منطقه بدون آگهی یعنی هنوز منبع کافی پیدا نشده، نه اینکه سالن آنجا نباشد.
        </p>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
          {TEHRAN_DISTRICTS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setDistrict(item)}
              className={
                item === district
                  ? "min-h-11 shrink-0 rounded-full bg-wine px-4 text-sm text-paper"
                  : "min-h-11 shrink-0 rounded-full border border-line bg-card px-4 text-sm"
              }
            >
              {faNum(item)}
              <span className="ms-1 text-xs opacity-80">{faNum(salonsIn(item).length)}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-xl font-bold">منطقه {faNum(district)} · {faNum(ads.length)} بنر</h2>
        {center ? (
          <p className="mt-2 text-sm text-muted">
            مختصات مرکز اداری این منطقه، برای سئوی جغرافیایی خود سایت:{" "}
            <bdi dir="ltr" className="font-mono text-ink">{center.lat}, {center.lon}</bdi>
            {mapHref ? (
              <>
                {" "}
                <a className="text-wine" href={mapHref} target="_blank" rel="noreferrer">نقشه</a>
              </>
            ) : null}
            . این پین سالن نیست.
          </p>
        ) : null}
        {ads.length === 0 ? (
          <article className="mt-4 rounded-3xl border border-line bg-card p-5">
            <h3 className="text-xl font-bold">{faNum(district)} منطقه، بدون آگهی ساختگی</h3>
            <p className="mt-2 text-sm text-muted">
              محله‌های همین منطقه پر است: {placesOf("district").find((place) => place.slug === districtSlug(district))?.areas.join("، ")}. تلفن سالن تا وقتی در فهرست عمومی نباشد نوشته نمی‌شود.
            </p>
          </article>
        ) : (
          <ol className="mt-4 grid gap-4 sm:grid-cols-2">
            {ads.map((ad, index) => (
              <li key={ad.slug}>
                <article className="flex h-full flex-col rounded-3xl border border-line bg-card p-5">
                  <p className="text-sm font-semibold text-wine">{faRaw(index + 1)} · {ad.neighborhood}</p>
                  <h3 className="mt-2 text-2xl font-bold">{ad.name}</h3>
                  <SalonScore slug={ad.slug} />
                  <p className="mt-2 text-sm leading-7">{ad.address}</p>
                  <dl className="mt-4 grid gap-1 text-sm">
                    <Line label="تلفن" value={<a className="font-medium text-wine" href={`tel:${ad.phone}`}><bdi dir="ltr">{ad.phone}</bdi></a>} />
                    <Line label="اینستاگرام" value={ad.handle ? <a className="font-medium text-wine" href={`https://instagram.com/${ad.handle}`}>@{ad.handle}</a> : "در فهرست نبود"} />
                    <Line label="سایت" value={ad.site ? <a className="text-wine" href={ad.site}>{ad.site.replace(/^https?:\/\//, "")}</a> : "در فهرست نبود"} />
                  </dl>
                  <Link to="/salons/$slug" params={{ slug: ad.slug }} className="mt-4 text-sm font-semibold text-wine">
                    صفحهٔ همین سالن
                  </Link>
                </article>
              </li>
            ))}
          </ol>
        )}
      </section>
    </Shell>
  );
}

function Line({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="truncate text-end">{value}</dd>
    </div>
  );
}

function SalonScore({ slug }: { slug: string }) {
  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);
  useEffect(() => {
    const reviews = reviewsFor(`salon:${slug}`);
    setScore(averageStars(reviews));
    setCount(reviews.length);
  }, [slug]);
  return (
    <p className="mt-2 text-sm">
      <StarRow value={score} />
      <span className="ms-2 text-muted">{count === 0 ? "بدون نظر" : `${faNum(score)} از ۵`}</span>
    </p>
  );
}
