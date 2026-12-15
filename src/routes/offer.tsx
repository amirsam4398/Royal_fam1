import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageIntro, Shell } from "@/components/shell";
import { faNum } from "@/lib/seo";
import {
  applyPlan,
  buildBrief,
  CARD,
  contentDays,
  FREE_CALENDAR_DAYS,
  freshLedger,
  PAID_CALENDAR_DAYS,
  PLANS,
  spendToken,
  type Ledger,
  type PlanId,
} from "@/lib/offer";

const KEY = "royalfam.ledger.v1";
const field = "min-h-11 w-full rounded-xl border border-line bg-card px-3 text-ink";

export const Route = createFileRoute("/offer")({
  head: () => ({
    meta: [
      { title: "پلن و تولید محتوا | رویال فام" },
      {
        name: "description",
        content: "ده توکن شروع، پلن یک تا شش ماه، کارت‌به‌کارت، تقویم دو روز رایگان و پیش‌نویس متن با شمارش واژهٔ واقعی.",
      },
    ],
  }),
  component: OfferPage,
});

function OfferPage() {
  const [ledger, setLedger] = useState<Ledger>(freshLedger());
  const [ready, setReady] = useState(false);
  const [planId, setPlanId] = useState<PlanId>("m1");
  const [receipt, setReceipt] = useState("");
  const [notice, setNotice] = useState("");
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [service, setService] = useState("");
  const [terms, setTerms] = useState("");
  const [brief, setBrief] = useState("");
  const [days, setDays] = useState<ReturnType<typeof contentDays>>([]);

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) ?? "") as Ledger;
      if (parsed && Number.isFinite(parsed.tokens)) setLedger(parsed);
    } catch {
      setLedger(freshLedger());
    }
    setReady(true);
  }, []);

  function save(next: Ledger) {
    setLedger(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  return (
    <Shell>
      <PageIntro
        kicker="فروش"
        title="ده توکن برای شروع، بعد پلن زمانی"
        text="تعرفه‌ها فهرست خود رویال فام است، نه نتیجهٔ خواندن قیمت رقبا. واریز کارت‌به‌کارت را بانک به سایت خبر نمی‌دهد. شماره رسید را خودتان ثبت می‌کنید و توکن روی همین دستگاه اضافه می‌شود."
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-14">
        <section className="rounded-2xl border border-wine bg-wine p-6 text-paper">
          <p className="text-sm">کارت‌به‌کارت</p>
          <p dir="ltr" lang="en" className="mt-2 text-left font-mono text-2xl font-bold tracking-wide">
            {"\u2066"}
            {CARD.grouped}
            {"\u2069"}
          </p>
          <p className="mt-2">به‌نام {CARD.holder}</p>
          <p className="mt-4 text-sm">توکن باقی‌مانده: {ready ? faNum(ledger.tokens) : "…"}</p>
        </section>
        <ul className="grid gap-3 md:grid-cols-2">
          {PLANS.map((plan) => (
            <li key={plan.id} className="rounded-2xl border border-line bg-card p-5">
              <h2 className="text-xl font-bold">{plan.label}</h2>
              <p className="mt-1 text-wine">{plan.price}</p>
              <p className="mt-2 text-sm text-muted">
                {faNum(plan.days)} روز · {faNum(plan.tokens)} توکن
              </p>
              <button
                type="button"
                className="mt-4 min-h-11 rounded-full border border-line px-4 text-sm"
                onClick={() => setPlanId(plan.id)}
              >
                {planId === plan.id ? "برای ثبت انتخاب شد" : "انتخاب این پلن"}
              </button>
            </li>
          ))}
        </ul>
        <form
          className="grid gap-3 rounded-2xl border border-line bg-card p-5"
          onSubmit={(event) => {
            event.preventDefault();
            const next = applyPlan(ledger, planId, receipt);
            if (next === ledger) {
              setNotice("شماره یا توضیح رسید باید حداقل چهار نویسه باشد. بدون رسید توکن اضافه نمی‌شود.");
              return;
            }
            save(next);
            setNotice("توکن این پلن روی همین دستگاه اضافه شد. این به‌معنای تأیید بانک نیست.");
          }}
        >
          <label className="grid gap-1 text-sm">
            شماره یا توضیح رسید واریز
            <input className={field} value={receipt} onChange={(event) => setReceipt(event.target.value)} />
          </label>
          <button type="submit" className="min-h-11 rounded-full bg-wine px-5 text-sm text-paper">
            ثبت رسید و افزودن توکن
          </button>
          {notice ? <p className="text-sm text-muted">{notice}</p> : null}
        </form>
        <section className="grid gap-4 lg:grid-cols-2">
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const spent = spendToken(ledger, 1);
              if (!spent.ok) {
                setNotice("توکن کافی نیست. ده توکن اول که تمام شود، باید یک پلن ثبت شود.");
                return;
              }
              const made = buildBrief({
                name,
                place,
                service,
                terms: terms.split("\n"),
              });
              save(spent.ledger);
              setBrief(made.text);
              setNotice(`پیش‌نویس ${faNum(made.words)} واژه است. یک توکن کم شد. متن تا ده هزار واژه باد داده نمی‌شود.`);
            }}
          >
            <h2 className="text-lg font-semibold">پیش‌نویس پیج یا سایت مشتری</h2>
            <input className={field} placeholder="نام" value={name} onChange={(event) => setName(event.target.value)} />
            <input className={field} placeholder="مکان" value={place} onChange={(event) => setPlace(event.target.value)} />
            <input className={field} placeholder="خدمت" value={service} onChange={(event) => setService(event.target.value)} />
            <textarea
              className={`${field} min-h-24 py-3`}
              placeholder="کلیدواژه‌ها، هر خط یکی"
              value={terms}
              onChange={(event) => setTerms(event.target.value)}
            />
            <button type="submit" className="min-h-11 rounded-full bg-ink px-5 text-sm text-paper">
              ساخت پیش‌نویس با یک توکن
            </button>
            <button
              type="button"
              className="min-h-11 rounded-full border border-line px-5 text-sm"
              onClick={() => setDays(contentDays({ name, service, place, days: FREE_CALENDAR_DAYS }))}
            >
              تقویم دو روز، رایگان
            </button>
            <button
              type="button"
              className="min-h-11 rounded-full border border-line px-5 text-sm"
              onClick={() => {
                const spent = spendToken(ledger, 2);
                if (!spent.ok) {
                  setNotice("تقویم دو هفته‌ای دو توکن می‌خواهد.");
                  return;
                }
                save(spent.ledger);
                setDays(contentDays({ name, service, place, days: PAID_CALENDAR_DAYS }));
              }}
            >
              تقویم {faNum(PAID_CALENDAR_DAYS)} روز با دو توکن
            </button>
          </form>
          <div className="grid gap-3">
            {brief ? <pre className="whitespace-pre-wrap rounded-2xl border border-line bg-card p-4 text-sm">{brief}</pre> : null}
            {days.length > 0 ? (
              <ol className="grid gap-2 rounded-2xl border border-line bg-card p-4 text-sm">
                {days.map((item) => (
                  <li key={item.day}>
                    روز {faNum(item.day)}: {item.line}
                  </li>
                ))}
              </ol>
            ) : null}
            <p className="text-sm text-muted">
              ده رقیب محلی، استانی و کشوری در{" "}
              <Link to="/analyze" className="text-wine">
                تحلیل
              </Link>{" "}
              است و فقط با عددی که وارد کنید نمودار می‌کشد. سرچ کنسول و گوگل ترند به این سایت وصل نیستند.
            </p>
          </div>
        </section>
      </div>
    </Shell>
  );
}
