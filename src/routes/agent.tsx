import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import { TEHRAN_DISTRICTS, salonAds, salonsIn, type SalonAd } from "@/data/salon-ads";
import { AGENT_PLANS, freeAgentPack, paidAgentPack } from "@/lib/agent-plans";
import { analyzeIgFacts, customersForPage, loadIgTicks, saveIgTick, type IgSeoTick } from "@/lib/instagram-seo-geo";
import { readLeads, saveLead } from "@/lib/leads";
import { retrievePage, saveTarget } from "@/lib/page-watch";
import { salonBoard } from "@/lib/salon-board";
import { PAY, baleLink, paymentText, waLink } from "@/lib/pay";
import { faNum } from "@/lib/seo";

type Tab = "free" | "paid" | "order" | "watch";

export const Route = createFileRoute("/agent")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } => {
    const result: { tab?: Tab } = {};
    if (search.tab === "free" || search.tab === "paid" || search.tab === "order" || search.tab === "watch") result.tab = search.tab;
    return result;
  },
  head: () => ({
    meta: [
      { title: "عامل اینستاگرام رایگان و پولی | رویال فام" },
      {
        name: "description",
        content:
          "سئو و جئو فقط برای پیج اینستاگرام. تا سایت باز است همان آیدی سنجیده می‌شود و درخواست واقعی با لینک پیج فرستاده می‌شود.",
      },
    ],
  }),
  component: AgentPage,
});

function AgentPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab = search.tab ?? "free";
  const [slug, setSlug] = useState(salonAds[0]?.slug ?? "");
  const ad = salonAds.find((item) => item.slug === slug) ?? salonAds[0];

  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-4 pt-10">
        <p className="text-sm font-semibold text-wine">عامل اینستاگرام</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">رایگان را ببینید، پولی را سفارش دهید</h1>
        <p className="mt-3 max-w-2xl text-muted">
          عامل از نام، محله، خدمت و پیج همان آگهی متن می‌سازد. پیج را نمی‌خواند، پست نمی‌فرستد و امتیاز رضایت نمی‌سازد. صفحه در لوکال و بعد از انتشار روی ورسل همین مسیر است.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              ["free", "رایگان"],
              ["paid", "پولی"],
              ["order", "سفارش ۲۴ساعته"],
              ["watch", "سئو و جئو پیج"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => navigate({ search: { tab: id } })}
              className={tab === id ? "min-h-11 rounded-full bg-wine px-4 text-sm text-paper" : "min-h-11 rounded-full border border-line bg-card px-4 text-sm"}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="mt-4 grid max-w-sm gap-1 text-sm">
          سالن نمونه
          <select className="min-h-11 rounded-xl border border-line bg-card px-3" value={ad?.slug ?? ""} onChange={(event) => setSlug(event.target.value)}>
            {TEHRAN_DISTRICTS.map((district) => {
              const group = salonsIn(district);
              if (group.length === 0) return null;
              return (
                <optgroup key={district} label={`منطقه ${faNum(district)}`}>
                  {group.map((item) => (
                    <option key={item.slug} value={item.slug}>{item.name} · {item.neighborhood}</option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </label>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-8">
        {ad && tab === "free" ? <FreePane ad={ad} /> : null}
        {ad && tab === "paid" ? <PaidPane ad={ad} /> : null}
        {ad && tab === "order" ? <OrderPane salon={ad.name} /> : null}
        {ad && tab === "watch" ? <WatchPane ad={ad} /> : null}
      </div>
    </Shell>
  );
}

function WatchPane({ ad }: { ad: SalonAd }) {
  const [ticks, setTicks] = useState<IgSeoTick[]>([]);
  const pack = retrievePage(ad.handle, ad.district);
  const report = analyzeIgFacts({
    handle: pack.handle,
    known: Boolean(pack.mine),
    name: pack.mine?.name ?? ad.name,
    phone: pack.mine?.phone ?? ad.phone,
    neighborhood: pack.mine?.neighborhood ?? ad.neighborhood,
    district: pack.district,
    lat: pack.center?.lat ?? "",
    lon: pack.center?.lon ?? "",
    phraseCount: pack.phrases.length,
    caption: pack.phrases[0] ?? "",
  });
  const board = salonBoard({
    slug: ad.slug,
    name: ad.name,
    handle: ad.handle,
    phone: ad.phone,
    address: ad.address,
    neighborhood: ad.neighborhood,
    service: ad.service,
    site: ad.site,
    district: ad.district,
    lat: pack.center?.lat ?? "",
    lon: pack.center?.lon ?? "",
  });
  const waiting = customersForPage(readLeads(), {
    handle: ad.handle,
    name: ad.name,
    neighborhood: ad.neighborhood,
    district: ad.district,
  });

  useEffect(() => {
    if (ad.handle) saveTarget({ handle: ad.handle, district: ad.district });
    saveIgTick({
      at: Date.now(),
      handle: ad.handle,
      score: report.score,
      district: ad.district,
      waiting: customersForPage(readLeads(), {
        handle: ad.handle,
        name: ad.name,
        neighborhood: ad.neighborhood,
        district: ad.district,
      }).length,
    });
    setTicks(loadIgTicks());
    const id = window.setInterval(() => setTicks(loadIgTicks()), 1000);
    return () => window.clearInterval(id);
  }, [ad.handle, ad.district, ad.name, ad.neighborhood, report.score]);

  return (
    <section className="grid gap-4">
      <article className="rounded-3xl border border-line bg-card p-5">
        <h2 className="text-xl font-bold">سئو و جئو همین پیج</h2>
        <p className="mt-2 text-sm text-muted">
          فقط @{ad.handle || "بدون آیدی"}. اینستاگرام از سرور خوانده نمی‌شود. تا این سایت باز است، هر ۱۰۰ ثانیه همین پیج دوباره سنجیده می‌شود. مشتری وقتی فرستاده می‌شود که درخواست واقعی همان منطقه ثبت شده باشد.
        </p>
        <p className="mt-3 text-3xl font-bold text-wine">{faNum(report.score)}</p>
        <ul className="mt-3 grid gap-1 text-sm">
          {report.checks.map((check) => (
            <li key={check.id}>{check.ok ? "آماده" : "کم"} · {check.label}</li>
          ))}
        </ul>
        {report.geo ? (
          <p className="mt-3 text-sm">
            جئو منطقه: <bdi dir="ltr" className="font-mono">{report.geo}</bdi>
          </p>
        ) : null}
        <p className="mt-2 text-sm text-muted">{board.phrase}</p>
      </article>
      <article className="rounded-3xl border border-line bg-card p-5">
        <h2 className="text-xl font-bold">کانال‌های همین سالن</h2>
        <p className="mt-2 text-sm text-muted">اکسپلور، ترند، نشان، بله و اسنپ از اینجا خوانده نمی‌شوند. لینک و متن آماده است. جایی که لینک واقعی نداریم، خالی مانده.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {board.channels.map((channel) => (
            <li key={channel.id} className="rounded-2xl border border-line bg-paper p-4 text-sm">
              <p className="font-semibold">{channel.name} · {channel.ready ? "آماده" : "ناقص"}</p>
              <p className="mt-1 text-muted">{channel.detail}</p>
              {channel.href ? (
                <a className="mt-2 inline-flex min-h-11 items-center text-wine" href={channel.href}>
                  باز کردن
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </article>
      <Calendar title="تقویم یک‌روزه" days={board.one} />
      <Calendar title="تقویم سه‌روزه" days={board.three} />
      <Calendar title="تقویم پولی، هفت روز" days={board.paid} />
      <article className="rounded-3xl border border-line bg-card p-5">
        <h2 className="text-xl font-bold">فرستادن مشتری به این پیج</h2>
        {waiting.length === 0 ? (
          <p className="mt-2 text-sm text-muted">درخواست مشتری برای این منطقه نیست. کسی ساخته نمی‌شود.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {waiting.map((item) => (
              <li key={item.id} className="text-sm">
                <p className="font-semibold">{item.name}</p>
                <p className="mt-1 text-muted">{item.text}</p>
                <a className="mt-1 inline-flex min-h-11 items-center text-wine" href={waLink(item.phone, item.text)}>
                  فرستادن لینک پیج در واتساپ
                </a>
              </li>
            ))}
          </ul>
        )}
      </article>
      <article className="rounded-3xl border border-line bg-card p-5 text-sm">
        <h2 className="font-semibold">نوبت‌های پایش</h2>
        {ticks.length === 0 ? <p className="mt-2 text-muted">اولین سنجش تا ۱۰۰ ثانیهٔ بعد، یا با باز ماندن همین صفحه، ثبت می‌شود.</p> : null}
        <ul className="mt-2 grid gap-1">
          {ticks.slice(0, 6).map((tick) => (
            <li key={tick.at}>
              <bdi dir="ltr">{new Date(tick.at).toLocaleTimeString("fa-IR")}</bdi>
              <span> · @{tick.handle} · امتیاز {faNum(tick.score)} · مشتری منتظر {faNum(tick.waiting)}</span>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}

function Calendar({ title, days }: { title: string; days: { day: string; channel: string; line: string; note: string }[] }) {
  return (
    <article className="rounded-3xl border border-line bg-card p-5">
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-3 grid gap-3">
        {days.map((day) => (
          <li key={`${title}-${day.day}`} className="text-sm">
            <p className="font-semibold">{day.day} · {day.channel}</p>
            <p className="mt-1">{day.line}</p>
            <p className="mt-1 text-muted">{day.note}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}

function FreePane({ ad }: { ad: SalonAd }) {
  const pack = freeAgentPack(ad);
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <PlanCard title={AGENT_PLANS.free.name} price={AGENT_PLANS.free.price} line={AGENT_PLANS.free.line} />
      <article className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-semibold">خروجی رایگان</h2>
        <pre className="mt-3 whitespace-pre-wrap text-sm">{pack.bio}</pre>
        <pre className="mt-3 whitespace-pre-wrap text-sm text-muted">{pack.caption}</pre>
      </article>
    </section>
  );
}

function PaidPane({ ad }: { ad: SalonAd }) {
  const pack = paidAgentPack(ad);
  return (
    <section className="grid gap-4">
      <PlanCard title={AGENT_PLANS.paid.name} price={AGENT_PLANS.paid.price} line={AGENT_PLANS.paid.line} />
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-3xl border border-line bg-card p-5 text-sm">
          <h2 className="font-semibold">جواب دایرکت</h2>
          <ul className="mt-3 grid gap-3">
            {pack.replies.map((item) => (
              <li key={item.title}>
                <p className="font-medium">{item.title}</p>
                <p className="mt-1 text-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-3xl border border-line bg-card p-5 text-sm">
          <h2 className="font-semibold">کپشن و شعاع</h2>
          <ul className="mt-3 grid gap-3">
            {pack.posts.map((item) => (
              <li key={item.title}>
                <p className="font-medium">{item.title}</p>
                <pre className="mt-1 whitespace-pre-wrap text-muted">{item.caption}</pre>
              </li>
            ))}
          </ul>
          <ul className="mt-3 grid gap-1 text-muted">
            {pack.rings.map((item) => (
              <li key={item.km}>{item.caption}</li>
            ))}
          </ul>
          <Link to="/agent" search={{ tab: "order" }} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-wine px-5 text-paper">
            سفارش همین عامل
          </Link>
        </article>
      </div>
    </section>
  );
}

function PlanCard({ title, price, line }: { title: string; price: string; line: string }) {
  return (
    <article className="rounded-3xl border border-line bg-card p-5">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-1 text-wine">{price}</p>
      <p className="mt-2 text-sm text-muted">{line}</p>
    </article>
  );
}

function OrderPane({ salon }: { salon: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState<"free" | "paid">("paid");
  const [saved, setSaved] = useState(false);
  const amount = plan === "paid" ? AGENT_PLANS.paid.price : AGENT_PLANS.free.price;
  const text = paymentText({ name, subject: `${AGENT_PLANS[plan].name} برای ${salon}`, amount });

  return (
    <form
      className="grid max-w-xl gap-3 rounded-3xl border border-line bg-card p-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim() || phone.trim().length < 8) return;
        saveLead({
          role: "business",
          name: name.trim(),
          phone: phone.trim(),
          place: "d01",
          service: salon,
          packageId: plan === "paid" ? "instagram" : "",
          note: "سفارش عامل اینستاگرام. بدون زنگ زدن.",
        });
        setSaved(true);
      }}
    >
      <h2 className="text-xl font-bold">سفارش، بدون زنگ خوردن گوشی</h2>
      <p className="text-sm text-muted">شبانه‌روز باز است. سفارش در همین مرورگر ذخیره می‌شود. کارت را خودتان واریز می‌کنید و رسید را در واتساپ یا بله می‌فرستید. تماس خودکار نیست.</p>
      <label className="grid gap-1 text-sm">نام
        <input className="min-h-11 rounded-xl border border-line px-3" value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label className="grid gap-1 text-sm">موبایل
        <input className="min-h-11 rounded-xl border border-line px-3" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
      </label>
      <label className="grid gap-1 text-sm">طرح
        <select className="min-h-11 rounded-xl border border-line px-3" value={plan} onChange={(event) => setPlan(event.target.value === "free" ? "free" : "paid")}>
          <option value="free">رایگان</option>
          <option value="paid">پولی</option>
        </select>
      </label>
      <button type="submit" className="min-h-11 rounded-full bg-wine px-5 text-sm font-medium text-paper">ثبت سفارش</button>
      {saved ? (
        <div className="grid gap-2 text-sm">
          <p>ثبت شد. به {PAY.holder} زنگ زده نمی‌شود.</p>
          <pre className="whitespace-pre-wrap text-muted">{text}</pre>
          <a className="text-wine" href={waLink(phone, text)}>باز کردن واتساپ با متن رسید</a>
          <a className="text-wine" href={baleLink(text)}>متن در بله</a>
          <Link to="/desk" search={{ tab: "crm" }} className="text-wine">دیدن سفارش در میز کار</Link>
        </div>
      ) : null}
    </form>
  );
}
