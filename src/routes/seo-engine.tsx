import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageIntro, Shell } from "@/components/shell";
import { faNum } from "@/lib/seo";
import { aiAnswerPhrases, directoryStylePhrases, hashtagsFromPhrases, kilometerRings, localRings, OBSERVED_DIRECTORY_PHRASES } from "@/lib/directory-style";
import { readPublicPage } from "@/lib/read-page";
import { auditDocument, draftSeo, growthDelta, keywordCoverage, type GrowthPoint } from "@/lib/seo-audit-rules";
import { catalogAudit } from "@/lib/seo-audit";
import { contentCalendar } from "@/lib/directory-style";
import { defaultServiceName, scopeBank } from "@/lib/scope-bank";

export const Route = createFileRoute("/seo-engine")({
  head: () => ({
    meta: [
      { title: "موتور سئو رویال فام" },
      {
        name: "description",
        content: "بررسی فنی عنوان، توضیح و متن صفحات رویال فام و متنی که خودتان وارد می‌کنید. بدون آمار ساختگی.",
      },
    ],
  }),
  component: SeoEnginePage,
});

const field = "min-h-11 w-full rounded-xl border border-line bg-card px-3 text-ink";
const GROWTH_KEY = "royalfam.seo-growth.v1";

function readGrowth(): GrowthPoint[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(GROWTH_KEY) ?? "[]") as GrowthPoint[];
    return Array.isArray(parsed) ? parsed.filter((point) => Number.isFinite(point.score) && Number.isFinite(point.at)) : [];
  } catch {
    return [];
  }
}

function SeoEnginePage() {
  const health = useMemo(() => catalogAudit(), []);
  const serviceName = defaultServiceName();
  const bank = useMemo(() => scopeBank(serviceName), [serviceName]);
  const calendar = contentCalendar(serviceName, "تهران");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [h1, setH1] = useState("");
  const [text, setText] = useState("");
  const [target, setTarget] = useState("");
  const [terms, setTerms] = useState("");
  const [rivalTitle, setRivalTitle] = useState("");
  const [rivalText, setRivalText] = useState("");
  const [service, setService] = useState("");
  const [place, setPlace] = useState("");
  const [ran, setRan] = useState(false);
  const [growth, setGrowth] = useState<GrowthPoint[]>([]);
  const [siteUrl, setSiteUrl] = useState("");
  const [pageError, setPageError] = useState("");
  const [reading, setReading] = useState(false);

  useEffect(() => {
    setGrowth(readGrowth());
  }, []);

  const custom = ran ? auditDocument({ title, description, h1, text, target }) : null;
  const coverage = custom ? keywordCoverage(`${title}\n${description}\n${h1}\n${text}`, terms.split("\n")) : null;
  const rival = ran && (rivalTitle.trim() || rivalText.trim())
    ? auditDocument({ title: rivalTitle, description: rivalText.slice(0, 170), h1: rivalTitle, text: rivalText, target })
    : null;
  const trend = growthDelta(growth);
  const rings = localRings(service || "سالن زیبایی", place || "تهران", ["پیروزی", "تهرانپارس"]);
  const kilometers = kilometerRings(service || "سالن زیبایی", place || "تهران");
  const tags = hashtagsFromPhrases([
    ...directoryStylePhrases(service || "سالن زیبایی", place || "تهران"),
    ...aiAnswerPhrases(service || "سالن زیبایی", place || "تهران"),
  ]);

  return (
    <Shell>
      <PageIntro
        kicker="موتور سئو"
        title="بررسی فنی صفحه، نه رتبهٔ ساختگی"
        text="این موتور عنوان، توضیح، تیتر و متن را با قاعده اندازه می‌گیرد. عدد بازدید یا جایگاه گوگل حدس زده نمی‌شود."
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-14">
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-lg font-semibold">عبارت خدمت در مکان</h2>
          <p className="mt-2 text-sm text-muted">
            این‌ها شکل عبارت‌اند، نه حجم جستجو و نه رتبه. رویال فام «خدمت در مکان» و «نزدیک من» را برای خدمت و منطقهٔ خودش در متای زنده می‌نویسد. ادعای برتر بودن نمی‌کند.
          </p>
          <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
            {OBSERVED_DIRECTORY_PHRASES.map((phrase) => (
              <li key={phrase}>{phrase}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            نمونهٔ تولیدشده: {directoryStylePhrases("سالن زیبایی زنانه", "تهران", ["پیروزی", "تهرانپارس"]).join("، ")}
          </p>
        </section>
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-lg font-semibold">حلقهٔ محلی، بدون کیلومتر ساختگی</h2>
          <p className="mt-2 text-sm text-muted">
            مشتری با «نزدیک من» و نام محله صفحه را پیدا می‌کند، نه با شعاع جعلی. حلقهٔ کیلومتری پایین، عبارت سایت و کپشن پیج است. تا نقشه و مختصات وصل نشود، فاصلهٔ واقعی کسی را اندازه نمی‌گیرد.
          </p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {rings.map((ring) => (
              <li key={ring.id} className="text-sm">
                <p className="font-semibold">{ring.label}</p>
                <p className="text-muted">{ring.phrases.join("، ")}</p>
              </li>
            ))}
          </ul>
          <h3 className="mt-4 text-sm font-semibold">میز اینستاگرام، ۱ تا ۵۰ کیلومتر</h3>
          <ul className="mt-2 grid gap-3">
            {kilometers.map((band) => (
              <li key={band.km} className="text-sm">
                <p className="font-semibold">تا {band.label} کیلومتر</p>
                <p>سایت: {band.site}</p>
                <p>پیج: {band.instagram}</p>
                <p className="text-muted">{band.tags.join(" ")}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">{tags.join(" ")}</p>
          <form
            className="mt-4 grid gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              setReading(true);
              setPageError("");
              try {
                const page = await readPublicPage({ data: { url: siteUrl } });
                setTitle(page.title);
                setDescription(page.description);
                setH1(page.h1);
                setText(page.text);
                setRan(false);
              } catch (error) {
                setPageError(error instanceof Error ? error.message : "خواندن صفحه انجام نشد.");
              } finally {
                setReading(false);
              }
            }}
          >
            <label className="grid gap-1 text-sm">
              آدرس سایت مشتری
              <input className={field} value={siteUrl} onChange={(event) => setSiteUrl(event.target.value)} placeholder="https://" />
            </label>
            <button type="submit" className="min-h-11 rounded-full bg-wine px-5 text-sm text-paper" disabled={reading}>
              {reading ? "در حال خواندن" : "خواندن عنوان و متن همین سایت"}
            </button>
            {pageError ? <p className="text-sm text-wine">{pageError}</p> : null}
          </form>
        </section>
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-lg font-semibold">کلمات رویال فام برای {serviceName}</h2>
          <p className="mt-2 text-sm text-muted">
            صد سایت رقیب خوانده نشد. الگوی «خدمت در مکان» از خود کاتالوگ ساخته شده. عددها تعداد عبارت منطقه، شهرستان، استان و شهر کانونی‌اند، نه حجم گوگل و نه رتبه.
          </p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <Stat label="محلی" value={faNum(bank.local.length)} />
            <Stat label="استانی" value={faNum(bank.province.length)} />
            <Stat label="کشوری" value={faNum(bank.country.length)} />
          </dl>
          <h3 className="mt-4 text-sm font-semibold">نمونهٔ سایت</h3>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {bank.site.slice(0, 12).map((phrase) => (
              <li key={phrase}>{phrase}</li>
            ))}
          </ul>
          <h3 className="mt-4 text-sm font-semibold">هشتگ اینستاگرام، از همان جمله‌ها</h3>
          <p className="mt-2 text-sm">{bank.instagram.join(" ")}</p>
          <h3 className="mt-4 text-sm font-semibold">موتور بازاریابی، تقویم دو روز</h3>
          <ul className="mt-2 grid gap-2 text-sm">
            {calendar.map((item) => (
              <li key={item.when}>
                {item.when} · {item.where}: {item.line}
                <span className="mt-1 block text-muted">{item.note}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-lg font-semibold">سلامت صفحات خود رویال فام</h2>
          <p className="mt-2 text-sm text-muted">از ترکیب واقعی منطقه و خدمت حساب شده، نه از یک نمونهٔ دستی.</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-4">
            <Stat label="صفحه" value={faNum(health.total)} />
            <Stat label="میانگین امتیاز" value={faNum(health.score)} />
            <Stat label="هشدار" value={faNum(health.warn)} />
            <Stat label="نقص" value={faNum(health.bad)} />
          </dl>
          <ul className="mt-4 grid gap-2 text-sm">
            {health.weakest.map((page) => (
              <li key={page.path} className="flex justify-between gap-3 border-t border-line pt-2">
                <span className="truncate">{page.title}</span>
                <span className="text-wine">{faNum(page.audit.score)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="grid gap-4 lg:grid-cols-2">
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const result = auditDocument({ title, description, h1, text, target });
              const point = { at: Date.now(), score: result.score, label: target.trim() || title.trim() || "بررسی" };
              const next = [point, ...readGrowth()].slice(0, 12);
              localStorage.setItem(GROWTH_KEY, JSON.stringify(next));
              setGrowth(next);
              setRan(true);
            }}
          >
            <h2 className="text-lg font-semibold">بررسی سایت یا متن مشتری</h2>
            <label className="grid gap-1 text-sm">
              عنوان
              <input className={field} value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              توضیح متا
              <textarea className={`${field} min-h-24 py-3`} value={description} onChange={(event) => setDescription(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              تیتر صفحه
              <input className={field} value={h1} onChange={(event) => setH1(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              عبارت هدف
              <input className={field} value={target} onChange={(event) => setTarget(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              کلیدواژه‌ها، هر خط یکی
              <textarea className={`${field} min-h-24 py-3`} value={terms} onChange={(event) => setTerms(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              عنوان رقیب
              <input className={field} value={rivalTitle} onChange={(event) => setRivalTitle(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              متن رقیب
              <textarea className={`${field} min-h-24 py-3`} value={rivalText} onChange={(event) => setRivalText(event.target.value)} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                خدمت برای پیش‌نویس
                <input className={field} value={service} onChange={(event) => setService(event.target.value)} />
              </label>
              <label className="grid gap-1 text-sm">
                مکان برای پیش‌نویس
                <input className={field} value={place} onChange={(event) => setPlace(event.target.value)} />
              </label>
            </div>
            <button
              type="button"
              className="min-h-11 rounded-full border border-line px-5 text-sm"
              onClick={() => {
                const draft = draftSeo({ service, place });
                if (!draft) return;
                setTitle(draft.title);
                setDescription(draft.description);
                setH1(draft.h1);
                setText(draft.text);
                setTarget(draft.target);
                setRan(false);
              }}
            >
              ساخت پیش‌نویس از خدمت و مکان
            </button>
            <label className="grid gap-1 text-sm">
              متن
              <textarea className={`${field} min-h-32 py-3`} value={text} onChange={(event) => setText(event.target.value)} />
            </label>
            <button type="submit" className="min-h-11 rounded-full bg-wine px-5 text-sm text-paper">
              بررسی همین متن
            </button>
          </form>
          <div className="rounded-2xl border border-line bg-card p-5">
            {!custom ? <p className="text-sm text-muted">بعد از بررسی، نقص‌ها و اصلاح پیشنهادی همین‌جا می‌آید.</p> : null}
            {custom ? (
              <>
                <p className="text-3xl font-bold text-wine">{faNum(custom.score)}</p>
                <ul className="mt-4 grid gap-3">
                  {custom.findings.map((item) => (
                    <li key={item.id} className="text-sm">
                      <p className={item.severity === "ok" ? "text-ink" : "text-wine"}>
                        {item.severity === "ok" ? "قبول" : item.severity === "warn" ? "هشدار" : "نقص"} · {item.message}
                      </p>
                      <p className="text-muted">{item.fix}</p>
                    </li>
                  ))}
                </ul>
                {coverage ? (
                  <p className="mt-4 text-sm text-muted">
                    داخل متن: {coverage.present.join("، ") || "هیچ‌کدام"}
                    {" · "}
                    غایب: {coverage.missing.join("، ") || "هیچ‌کدام"}
                  </p>
                ) : null}
                {rival && custom ? (
                  <p className="mt-2 text-sm">
                    اختلاف با رقیب: {faNum(custom.score - rival.score)} امتیاز. رقیب {faNum(rival.score)}، این متن {faNum(custom.score)}.
                  </p>
                ) : null}
              </>
            ) : null}
            <div className="mt-6 border-t border-line pt-4 text-sm">
              <h3 className="font-semibold">پایش همین دستگاه</h3>
              {trend ? (
                <p className="mt-2 text-muted">
                  از {faNum(trend.from)} به {faNum(trend.to)}، اختلاف {faNum(trend.delta)} در {faNum(trend.checks)} بررسی.
                </p>
              ) : (
                <p className="mt-2 text-muted">تا دو بررسی واقعی ثبت نشود، رشدی حساب نمی‌شود.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-2xl font-bold">{value}</dd>
    </div>
  );
}
