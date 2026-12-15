import { createFileRoute, Link } from "@tanstack/react-router";
import { jobDesks } from "@/data/job-desks";
import { Shell } from "@/components/shell";
import { faNum } from "@/lib/seo";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "استخدام سالن زیبایی در ۲۲ منطقه تهران | رویال فام" },
      {
        name: "description",
        content: "برای هر منطقهٔ تهران چهار جایگاه استخدام سالن پر شده است: رنگ، ناخن، مژه و پذیرش. تلفن کارفرما تا وقتی خودش ثبت نکند نوشته نمی‌شود.",
      },
    ],
  }),
  component: JobsPage,
});

function JobsPage() {
  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-sm font-semibold text-wine">استخدام</p>
        <h1 className="mt-2 text-3xl font-bold">هر منطقه، چهار جایگاه پر</h1>
        <p className="mt-3 max-w-2xl text-muted">
          رنگ و لایت، ناخن، مژه و پذیرش برای هر ۲۲ منطقه نوشته شده است. این نقش شغلی است، نه اسم یک کارفرمای ساختگی. تلفن و نام صاحب سالن فقط بعد از ثبت خودش روی کارت می‌آید.
        </p>
        <div className="mt-8 grid gap-4">
          {jobDesks.map((desk) => (
            <article key={desk.slug} className="rounded-3xl border border-line bg-card p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">{desk.name}</h2>
                  <p className="mt-1 text-sm text-muted">{desk.areas.join("، ")}</p>
                </div>
                {desk.lat ? (
                  <p className="text-sm">
                    مختصات <bdi dir="ltr" className="font-mono">{desk.lat}, {desk.lon}</bdi>
                  </p>
                ) : null}
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {desk.roles.map((role) => (
                  <li key={role.role} className="rounded-2xl border border-line bg-paper p-4">
                    <p className="text-xs font-semibold text-wine">جایگاه {faNum(desk.district)}</p>
                    <h3 className="mt-1 font-bold">{role.title}</h3>
                    <p className="mt-2 text-sm text-muted">{role.line}</p>
                  </li>
                ))}
              </ul>
              <Link to="/request" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-wine">
                ثبت آگهی استخدام همین منطقه
              </Link>
            </article>
          ))}
        </div>
      </section>
    </Shell>
  );
}
