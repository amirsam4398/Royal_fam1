import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageIntro, Shell } from "@/components/shell";
import { SiteBoard } from "@/components/site-board";
import { loadTarget, loadTicks, pushTick, retrievePage, saveTarget, type WatchTick } from "@/lib/page-watch";
import { faNum } from "@/lib/seo";

const field = "min-h-11 w-full rounded-xl border border-line bg-card px-3 text-ink";

export const Route = createFileRoute("/analyze")({
  head: () => ({
    meta: [
      { title: "تحلیل پیج و پایش واژه‌ها | رویال فام" },
      {
        name: "description",
        content: "با وارد کردن آیدی پیج، آگهی همان منطقه و عبارت‌های سئوی سایت بازیابی می‌شود. نمودار از تعداد عبارت و آگهی واقعی است، نه از اینستاگرام.",
      },
    ],
  }),
  component: AnalyzePage,
});

function AnalyzePage() {
  const [handle, setHandle] = useState("");
  const [district, setDistrict] = useState(2);
  const [ticks, setTicks] = useState<WatchTick[]>([]);
  const pack = useMemo(() => retrievePage(handle, district), [handle, district]);
  const maxBar = Math.max(1, ...pack.bars.map((bar) => bar.value));
  const maxDistrict = Math.max(1, ...pack.districtBars.map((bar) => bar.value));

  useEffect(() => {
    const saved = loadTarget();
    if (saved) {
      setHandle(saved.handle);
      setDistrict(saved.district);
    }
    setTicks(loadTicks());
    const id = window.setInterval(() => setTicks(loadTicks()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Shell>
      <PageIntro
        kicker="تحلیل"
        title="آیدی پیج را بگذارید، بازیابی از خود سایت انجام می‌شود"
        text="اینستاگرام و گوگل ترند از اینجا خوانده نمی‌شوند. اگر آیدی در آگهی‌های همین سایت باشد، همان سالن پیدا می‌شود و بقیهٔ سالن‌های همان منطقه رقیب دایرکتوری‌اند. نمودار، اندازهٔ بانک واژه و تعداد آگهی واقعی است."
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-14">
        <form
          className="grid gap-3 rounded-3xl border border-line bg-card p-5 md:grid-cols-[1fr_10rem_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            const target = { handle, district };
            saveTarget(target);
            setTicks(pushTick({ at: Date.now(), handle: pack.handle, district: pack.district, phrases: pack.bank.total, rivals: pack.rivals.length }));
          }}
        >
          <label className="grid gap-1 text-sm">
            آیدی پیج
            <input className={field} value={handle} onChange={(event) => setHandle(event.target.value)} placeholder="betisaa_salon" />
          </label>
          <label className="grid gap-1 text-sm">
            منطقه
            <select className={field} value={district} onChange={(event) => setDistrict(Number(event.target.value))}>
              {pack.districtBars.map((bar) => (
                <option key={bar.district} value={bar.district}>
                  منطقه {bar.district}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="min-h-11 self-end rounded-full bg-wine px-5 text-sm text-paper">
            بازیابی و شروع پایش
          </button>
        </form>

        <SiteBoard ticks={ticks} />

        <section className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-3xl border border-line bg-card p-5">
            <h2 className="text-lg font-bold">پیج واردشده</h2>
            {pack.mine ? (
              <>
                <p className="mt-3 text-2xl font-bold">{pack.mine.name}</p>
                <p className="mt-1 text-sm text-muted">{pack.mine.address}</p>
                <p className="mt-2 text-sm">
                  <bdi dir="ltr">{pack.mine.phone}</bdi> · @{pack.mine.handle}
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">
                {pack.handle ? `@${pack.handle}` : "هنوز آیدی نیست."} در آگهی‌های تأییدشدهٔ سایت پیدا نشد. رقیب و فالوئر ساختگی ساخته نمی‌شود.
              </p>
            )}
            <p className="mt-3 text-sm">
              محدوده: {pack.placeName}
              {pack.center ? (
                <>
                  {" "}
                  · <bdi dir="ltr" className="font-mono">{pack.center.lat}, {pack.center.lon}</bdi>
                </>
              ) : null}
            </p>
          </article>
          <article className="rounded-3xl border border-line bg-card p-5">
            <h2 className="text-lg font-bold">رقیب‌های همان منطقه در همین سایت</h2>
            {pack.rivals.length === 0 ? (
              <p className="mt-3 text-sm text-muted">در این منطقه آگهی تأییدشدهٔ دیگری نیست.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {pack.rivals.map((ad) => (
                  <li key={ad.slug} className="text-sm">
                    <span className="font-semibold">{ad.name}</span>
                    <span className="text-muted"> · {ad.neighborhood} · </span>
                    <bdi dir="ltr">{ad.phone}</bdi>
                    {ad.handle ? <span> · @{ad.handle}</span> : null}
                  </li>
                ))}
              </ul>
            )}
          </article>
        </section>

        <section className="rounded-3xl border border-line bg-card p-5">
          <h2 className="text-lg font-bold">بانک واژهٔ خود سایت</h2>
          <p className="mt-1 text-sm text-muted">جمع {faNum(pack.bank.total)} عبارت ساخته‌شده. این حجم گوگل نیست.</p>
          <ul className="mt-4 grid gap-3">
            {pack.bars.map((bar) => (
              <li key={bar.label}>
                <div className="flex justify-between text-sm">
                  <span>{bar.label}</span>
                  <span>{faNum(bar.value)}</span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-paper">
                  <div className="h-full bg-wine" style={{ width: `${Math.max(4, (bar.value / maxBar) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-line bg-card p-5">
          <h2 className="text-lg font-bold">آگهی تأییدشده در ۲۲ منطقه</h2>
          <div className="mt-4 flex h-40 items-end gap-1">
            {pack.districtBars.map((bar) => (
              <div key={bar.district} className="flex h-full flex-1 flex-col justify-end">
                <div
                  className="rounded-t bg-wine"
                  style={{ height: `${Math.max(bar.value === 0 ? 2 : 8, (bar.value / maxDistrict) * 100)}%` }}
                  title={`${bar.district}: ${bar.value}`}
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">هر ستون یک منطقه است. ارتفاع، تعداد آگهی با تلفن عمومی است نه امتیاز.</p>
        </section>

        <section className="rounded-3xl border border-line bg-card p-5">
          <h2 className="text-lg font-bold">عبارت‌های بازیابی‌شده برای این محدوده</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {pack.phrases.slice(0, 12).map((phrase) => (
              <li key={phrase} className="rounded-full border border-line px-3 py-2 text-sm">
                {phrase}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-line bg-card p-5">
          <h2 className="text-lg font-bold">پایش تا وقتی سایت باز است</h2>
          <p className="mt-2 text-sm text-muted">
            هر ۱۰۰ ثانیه بانک واژه و تعداد رقیب همین پیج دوباره شمرده می‌شود. این کار فقط در مرورگر باز انجام می‌شود. سروری که اینستاگرام را شبانه‌روزی بخواند اینجا نیست.
          </p>
          {ticks.length === 0 ? <p className="mt-3 text-sm text-muted">هنوز پایشی ثبت نشده.</p> : null}
          <ul className="mt-3 grid gap-2">
            {ticks.slice(0, 8).map((tick) => (
              <li key={tick.at} className="text-sm">
                <bdi dir="ltr">{new Date(tick.at).toLocaleTimeString("fa-IR")}</bdi>
                <span> · @{tick.handle || "بدون آیدی"} · {faNum(tick.phrases)} واژه · {faNum(tick.rivals)} رقیب در منطقه {faNum(tick.district)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Shell>
  );
}
