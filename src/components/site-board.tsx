import { useEffect, useState } from "react";
import { servicesOf } from "@/data/catalog";
import { salonAds, TEHRAN_DISTRICTS, salonsIn } from "@/data/salon-ads";
import { readLeads } from "@/lib/leads";
import { readStore, starBuckets } from "@/lib/reputation";
import { faNum } from "@/lib/seo";
import type { WatchTick } from "@/lib/page-watch";

export function SiteBoard({ ticks }: { ticks: WatchTick[] }) {
  const [ready, setReady] = useState(false);
  const [leads, setLeads] = useState(0);
  const [reviews, setReviews] = useState(0);
  const [works, setWorks] = useState(0);
  const [buckets, setBuckets] = useState(starBuckets([]));

  useEffect(() => {
    const store = readStore();
    setLeads(readLeads().length);
    setReviews(store.reviews.length);
    setWorks(store.works.length);
    setBuckets(starBuckets(store.reviews));
    setReady(true);
  }, [ticks.length]);

  const filled = TEHRAN_DISTRICTS.filter((district) => salonsIn(district).length > 0).length;
  const empty = TEHRAN_DISTRICTS.length - filled;
  const salonServices = servicesOf(1).length;
  const clinicServices = servicesOf(2).length;
  const linePoints = [...ticks].reverse().map((tick) => tick.rivals);
  const maxStar = Math.max(1, ...buckets.map((bucket) => bucket.count));

  return (
    <section className="grid gap-4">
      <h2 className="text-2xl font-bold">داشبورد مدیریت سایت</h2>
      <p className="text-sm text-muted">عددها از آگهی‌های همین سایت، بانک واژه و ثبت‌های همین مرورگر است. بازدید گوگل اینجا نیست.</p>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="آگهی سالن" value={faNum(salonAds.length)} />
        <Stat label="دستهٔ کلینیک" value={faNum(clinicServices)} />
        <Stat label="دستهٔ سالن" value={faNum(salonServices)} />
        <Stat label="درخواست ذخیره‌شده" value={ready ? faNum(leads) : "…"} />
        <Stat label="نظر ثبت‌شده" value={ready ? faNum(reviews) : "…"} />
        <Stat label="نمونه کار" value={ready ? faNum(works) : "…"} />
        <Stat label="منطقه با آگهی" value={faNum(filled)} />
        <Stat label="پایش ثبت‌شده" value={faNum(ticks.length)} />
      </dl>
      <div className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-3xl border border-line bg-card p-5">
          <h3 className="font-bold">دونات پوشش منطقه</h3>
          <Donut filled={filled} empty={empty} />
          <p className="text-sm text-muted">{faNum(filled)} منطقه آگهی دارد، {faNum(empty)} منطقه هنوز ندارد.</p>
        </article>
        <article className="rounded-3xl border border-line bg-card p-5">
          <h3 className="font-bold">خط پایش رقیب</h3>
          <LineChart points={linePoints} />
          <p className="text-sm text-muted">هر نقطه تعداد رقیب دایرکتوری در یک نوبت پایش است.</p>
        </article>
        <article className="rounded-3xl border border-line bg-card p-5">
          <h3 className="font-bold">توزیع ستاره</h3>
          <ul className="mt-3 grid gap-2">
            {buckets.map((bucket) => (
              <li key={bucket.stars} className="grid grid-cols-[3rem_1fr_2rem] items-center gap-2 text-sm">
                <span>{faNum(bucket.stars)}</span>
                <span className="h-3 overflow-hidden rounded-full bg-paper">
                  <span className="block h-full bg-gold" style={{ width: `${(bucket.count / maxStar) * 100}%` }} />
                </span>
                <span>{ready ? faNum(bucket.count) : "…"}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-bold text-wine">{value}</dd>
    </div>
  );
}

function Donut({ filled, empty }: { filled: number; empty: number }) {
  const total = filled + empty || 1;
  const radius = 42;
  const turn = 2 * Math.PI * radius;
  const filledLen = (filled / total) * turn;
  return (
    <svg viewBox="0 0 120 120" className="mx-auto mt-3 h-36 w-36">
      <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="14" className="text-line" stroke="currentColor" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        strokeWidth="14"
        className="text-wine"
        stroke="currentColor"
        strokeDasharray={`${filledLen} ${turn - filledLen}`}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="64" textAnchor="middle" className="fill-ink text-sm">
        {filled}/{total}
      </text>
    </svg>
  );
}

function LineChart({ points }: { points: number[] }) {
  if (points.length < 2) return <p className="mt-6 text-sm text-muted">بعد از دو پایش، خط کشیده می‌شود.</p>;
  const width = 320;
  const height = 120;
  const max = Math.max(...points, 1);
  const path = points
    .map((value, index) => {
      const x = (index / (points.length - 1)) * width;
      const y = height - (value / max) * (height - 8) - 4;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mt-3 h-32 w-full text-wine">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
