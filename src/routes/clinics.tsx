import { createFileRoute, Link } from "@tanstack/react-router";
import { servicesOf } from "@/data/catalog";
import { Shell } from "@/components/shell";
import { faNum } from "@/lib/seo";

export const Route = createFileRoute("/clinics")({
  head: () => ({
    meta: [
      { title: "کلینیک‌های زیبایی | رویال فام" },
      {
        name: "description",
        content: "هشت دستهٔ کلینیک زیبایی با صفحهٔ نمونه کار، ثبت نظر و ستاره. نام کلینیک و تلفن تا ثبت صاحب کسب‌وکار نوشته نمی‌شود.",
      },
    ],
  }),
  component: ClinicsPage,
});

function ClinicsPage() {
  const clinics = servicesOf(2);
  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-sm font-semibold text-wine">کلینیک</p>
        <h1 className="mt-2 text-3xl font-bold">هر دستهٔ کلینیک، صفحهٔ نظر و نمونه کار دارد</h1>
        <p className="mt-3 max-w-2xl text-muted">
          {faNum(clinics.length)} دسته اینجاست. ستاره و نمونه کار فقط بعد از ثبت روی همان صفحه دیده می‌شود. کلینیک با تلفن ساختگی ساخته نشده.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {clinics.map((service) => (
            <li key={service.slug}>
              <Link to="/s/$service" params={{ service: service.slug }} className="block h-full rounded-3xl border border-line bg-card p-5">
                <h2 className="text-xl font-bold">{service.name}</h2>
                <p className="mt-2 text-sm text-muted">{service.line}</p>
                <p className="mt-3 text-sm font-semibold text-wine">نمونه کار و ستاره</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}
