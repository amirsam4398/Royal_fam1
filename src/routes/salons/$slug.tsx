import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Shell } from "@/components/shell";
import { salonAds, salonBySlug, salonSeo } from "@/data/salon-ads";
import { districtCenter, districtSlug, geoMeta } from "@/data/district-geo";
import { saveLead } from "@/lib/leads";
import { ReputationPanel, StarRow } from "@/components/reputation-panel";
import { averageStars, reviewsFor } from "@/lib/reputation";
import { baleLink, paymentText, waLink } from "@/lib/pay";

export const Route = createFileRoute("/salons/$slug")({
  head: ({ params }) => {
    const ad = salonBySlug(params.slug);
    if (!ad) return { meta: [{ title: "این سالن در فهرست نیست" }] };
    const seo = salonSeo(ad);
    const center = districtCenter(districtSlug(ad.district));
    return {
      meta: [
        { title: `${seo.title} | رویال فام` },
        { name: "description", content: seo.description },
        { name: "keywords", content: `${ad.name}، ${ad.service} ${ad.neighborhood}، سالن زیبایی ${ad.area}` },
        ...(center ? geoMeta(`${ad.area}، ${ad.neighborhood}`, center.lat, center.lon) : []),
      ],
    };
  },
  component: SalonPage,
});

function SalonPage() {
  const { slug } = Route.useParams();
  const ad = salonBySlug(slug);
  if (!ad) {
    return (
      <Shell>
        <section className="mx-auto max-w-3xl px-4 py-16">
          <h1 className="text-3xl font-bold">این سالن در فهرست منطقه ۱ نیست</h1>
          <Link to="/salons" className="mt-4 inline-flex min-h-11 items-center text-wine">برگشت به آگهی‌ها</Link>
        </section>
      </Shell>
    );
  }
  const seo = salonSeo(ad);
  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);
  useEffect(() => {
    const reviews = reviewsFor(`salon:${ad.slug}`);
    setScore(averageStars(reviews));
    setCount(reviews.length);
  }, [ad.slug]);
  return (
    <Shell>
      <article className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-sm font-semibold text-wine">{ad.area} · {ad.neighborhood}</p>
          <h1 className="mt-2 text-4xl font-bold">{ad.name}</h1>
          <p className="mt-3 text-lg text-muted">{seo.description}</p>
          <dl className="mt-6 grid gap-3 rounded-3xl border border-line bg-card p-5 text-sm">
            <Row label="آدرس" value={ad.address} />
            <Row label="تلفن" value={<a href={`tel:${ad.phone}`} className="text-wine"><bdi dir="ltr">{ad.phone}</bdi></a>} />
            <Row label="اینستاگرام" value={ad.handle ? <a href={`https://instagram.com/${ad.handle}`} className="text-wine">@{ad.handle}</a> : "در فهرست عمومی نبود"} />
            <Row label="سایت" value={ad.site ? <a href={ad.site} className="text-wine">{ad.site}</a> : "در فهرست عمومی نبود"} />
            <Row
              label="جئو منطقه"
              value={
                districtCenter(districtSlug(ad.district)) ? (
                  <bdi dir="ltr">
                    {districtCenter(districtSlug(ad.district))?.lat}, {districtCenter(districtSlug(ad.district))?.lon}
                  </bdi>
                ) : (
                  "ثبت نشده"
                )
              }
            />
            <Row
              label="رضایتمندی"
              value={count === 0 ? "هنوز نظری ثبت نشده" : <span><StarRow value={score} /> {score} از ۵</span>}
            />
            <Row label="منبع" value={ad.source} />
          </dl>
        </div>
        <Booking adName={ad.name} phone={ad.phone} place={ad.neighborhood} service={ad.service} />
      </article>
      <div className="mx-auto max-w-6xl px-4">
        <ReputationPanel target={`salon:${ad.slug}`} title={`نظر و نمونه کار ${ad.name}. فقط چیزی که اینجا ثبت شود نشان داده می‌شود.`} />
      </div>
      <nav className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="text-lg font-bold">بقیهٔ سالن‌های همین منطقه</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {salonAds.filter((item) => item.slug !== ad.slug).map((item) => (
            <li key={item.slug}>
              <Link to="/salons/$slug" params={{ slug: item.slug }} className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm">
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Shell>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Booking({ adName, phone, place, service }: { adName: string; phone: string; place: string; service: string }) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [saved, setSaved] = useState(false);
  const text = `${name || "مشتری"} برای ${service} در ${adName}، ${place} نوبت می‌خواهد. شماره: ${mobile}`;

  return (
    <form
      className="h-fit rounded-3xl border border-line bg-card p-5 lg:col-span-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim() || mobile.trim().length < 8) return;
        saveLead({
          role: "customer",
          name: name.trim(),
          phone: mobile.trim(),
          place,
          service: adName,
          packageId: "",
          note: "نوبت از صفحهٔ سالن. تلفن رویال‌فام زنگ نخورد.",
        });
        setSaved(true);
      }}
    >
      <h2 className="text-xl font-bold">نوبت، شبانه‌روزی</h2>
      <p className="mt-2 text-sm text-muted">گوشی رویال‌فام زنگ نمی‌خورد. سفارش روی همین مرورگر می‌ماند و پیام را خودتان برای سالن می‌فرستید.</p>
      <label className="mt-4 grid gap-1 text-sm">
        نام
        <input className="min-h-11 rounded-xl border border-line px-3" value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label className="mt-3 grid gap-1 text-sm">
        موبایل شما
        <input className="min-h-11 rounded-xl border border-line px-3" inputMode="tel" value={mobile} onChange={(event) => setMobile(event.target.value)} />
      </label>
      <button type="submit" className="mt-4 min-h-11 rounded-full bg-wine px-5 text-sm font-medium text-paper">ثبت سفارش</button>
      {saved ? (
        <div className="mt-4 grid gap-2 text-sm">
          <p>ثبت شد. تلفنی با شما تماس گرفته نمی‌شود.</p>
          <a className="text-wine" href={waLink(phone, text)}>پیام به واتساپ سالن</a>
          <a className="text-wine" href={baleLink(text)}>متن آماده در بله</a>
          <pre className="whitespace-pre-wrap text-muted">{paymentText({ name, subject: `نوبت ${adName}`, amount: "" })}</pre>
        </div>
      ) : null}
    </form>
  );
}
