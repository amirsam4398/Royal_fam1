import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { saveLead } from "@/lib/leads";
import { PAID_PLANS, contentPack, shopReady, type PaidPlanId, type Shop } from "@/lib/paid-tools";
import { PAY, baleLink, paymentText, waLink } from "@/lib/pay";

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: "ابزار محتوای پولی سالن | رویال فام" },
      {
        name: "description",
        content:
          "تقویم محتوا، جواب دایرکت، استوری و متن گوگل‌مپ از نام و خدمت خود سالن. نمونه دو روز رایگان است. ۱۴ و ۳۰ روز با کارت‌به‌کارت فروخته می‌شود.",
      },
    ],
  }),
  component: ToolsPage,
});

const empty: Shop = { name: "", service: "رنگ مو", place: "", offer: "", phone: "" };

function ToolsPage() {
  const [shop, setShop] = useState<Shop>(empty);
  const [plan, setPlan] = useState<PaidPlanId>("free");
  const [buyer, setBuyer] = useState("");
  const [saved, setSaved] = useState(false);
  const chosen = PAID_PLANS.find((item) => item.id === plan) ?? PAID_PLANS[0];
  const ready = shopReady(shop);
  const pack = useMemo(() => (ready ? contentPack(shop, chosen.days) : null), [shop, chosen.days, ready]);
  const pay = paymentText({ name: buyer || shop.name, subject: ` ){chosen.name} برای ${shop.name || "سالن"}`, amount: chosen.price });

  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-sm font-semibold text-wine">ابزار فروش محتوا</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold sm:text-4xl">مشتری متن را می‌بیند، بعد همان را می‌خرد</h1>
        <p className="mt-3 max-w-2xl text-muted">
          دو روز رایگان است. ۱۴ و ۳۰ روز پولی است. متن از نام، خدمت، محله و پیشنهادی ساخته می‌شود که خودتان می‌نویسید. پست خودکار نمی‌رود و رتبهٔ گوگل ساخته نمی‌شود.
        </p>
        <form className="mt-6 grid gap-3 rounded-3xl border border-line bg-card p-5 md:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
          <Field label="نام سالن" value={shop.name} onChange={(name) => setShop({ ...shop, name })} />
          <Field label="خدمت" value={shop.service} onChange={(service) => setShop({ ...shop, service })} />
          <Field label="محله" value={shop.place} onChange={(place) => setShop({ ...shop, place })} />
          <Field label="تلفن سالن" value={shop.phone} onChange={(phone) => setShop({ ...shop, phone })} />
          <label className="grid gap-1 text-sm md:col-span-2">
            پیشنهاد یا قیمت، اگر دارید
            <input className="min-h-11 rounded-xl border border-line px-3" value={shop.offer} onChange={(event) => setShop({ ...shop, offer: event.target.value })} />
          </label>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          {PAID_PLANS.map((item) => (
            <button key={item.id} type="button" onClick={() => setPlan(item.id)} className={plan === item.id ? "min-h-11 rounded-full bg-wine px-4 text-sm text-paper" : "min-h-11 rounded-full border border-line bg-card px-4 text-sm"}>
              {item.name} · {item.price}
            </button>
          ))}
        </div>
        {!ready || !pack ? <p className="mt-6 text-sm text-muted">نام، خدمت و محله را بنویسید تا متن ساخته شود.</p> : <PackView pack={pack} paid={plan !== "free"} />}
        <form
          className="mt-8 grid max-w-xl gap-3 rounded-3xl border border-line bg-card p-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!ready || buyer.trim().length < 2 || shop.phone.trim().length < 8) return;
            saveLead({
              role: "business",
              name: buyer.trim(),
              phone: shop.phone.trim(),
              place: shop.place.trim(),
              service: shop.service.trim(),
              packageId: plan === "free" ? "" : "instagram",
              note: `سفارش ${chosen.name} برای ${shop.name}. بدون تماس تلفنی.`,
            });
            setSaved(true);
          }}
        >
          <h2 className="text-xl font-bold">خرید همین بسته</h2>
          <p className="text-sm text-muted">گوشی رویال‌فام زنگ نمی‌خورد. مبلغ را کارت‌به‌کارت می‌کنید و رسید را خودتان می‌فرستید. سفارش روی همین مرورگر می‌ماند.</p>
          <Field label="نام خریدار" value={buyer} onChange={setBuyer} />
          <button type="submit" className="min-h-11 rounded-full bg-wine px-5 text-sm font-medium text-paper">ثبت سفارش {chosen.price}</button>
          {saved ? (
            <div className="grid gap-2 text-sm">
              <p>ثبت شد. به {PAY.holder} زنگ زده نمی‌شود.</p>
              <pre className="whitespace-pre-wrap text-muted">{pay}</pre>
              <a className="text-wine" href={waLink(shop.phone, pay)}>متن رسید در واتساپ</a>
              <a className="text-wine" href={baleLink(pay)}>متن در بله</a>
              <Link to="/desk" search={{ tab: "crm" }} className="text-wine">دیدن سفارش در میز کار</Link>
            </div>
          ) : null}
        </form>
      </section>
    </Shell>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1 text-sm">
      {label}
      <input className="min-h-11 rounded-xl border border-line px-3" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function PackView({ pack, paid }: { pack: ReturnType<typeof contentPack>; paid: boolean }) {
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <article className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-semibold">{paid ? "تقویم کامل" : "دو روز نمونه"}</h2>
        <ul className="mt-3 grid gap-3 text-sm">
          {pack.posts.map((post) => (
            <li key={post.day}>
              <p className="font-medium">روز {post.day} · {post.angle}</p>
              <pre className="mt-1 whitespace-pre-wrap text-muted">{post.caption}</pre>
            </li>
          ))}
        </ul>
      </article>
      <article className="rounded-3xl border border-line bg-card p-5 text-sm">
        <h2 className="font-semibold">دایرکت، استوری، نقشه، پیگیری</h2>
        <ul className="mt-3 grid gap-3">
          {pack.replies.map((item) => (
            <li key={item.title}><p className="font-medium">{item.title}</p><p className="mt-1 text-muted">{item.text}</p></li>
          ))}
        </ul>
        <p className="mt-4 font-medium">استوری</p>
        <p className="mt-1 text-muted">{pack.story}</p>
        <p className="mt-4 font-medium">متن گوگل‌مپ</p>
        <p className="mt-1 text-muted">{pack.mapPost}</p>
        <p className="mt-4 font-medium">پیام بعد از خدمت</p>
        <p className="mt-1 text-muted">{pack.followup}</p>
      </article>
    </div>
  );
}
