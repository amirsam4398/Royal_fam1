import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageIntro, Shell } from "@/components/shell";
import { CATEGORY_LABEL, SKILLS, emptySkillInput, runSkill, type SkillCategory, type SkillInput } from "@/lib/skill-catalog";
import { faNum } from "@/lib/seo";

export const Route = createFileRoute("/skills")({
  head: () => ({
    meta: [
      { title: "۶۶ مهارت سئو و محتوا | رویال فام" },
      {
        name: "description",
        content: "شصت‌وشش مهارت برای سئو و جئو رویال فام، تحلیل پیج و سایت مشتری، و تولید محتوا. بدون آمار بازدید ساختگی.",
      },
    ],
  }),
  component: SkillsPage,
});

const field = "min-h-11 w-full rounded-xl border border-line bg-card px-3 text-ink";

function SkillsPage() {
  const [group, setGroup] = useState<SkillCategory | "all">("all");
  const [active, setActive] = useState(SKILLS[0]?.name ?? "");
  const [form, setForm] = useState<SkillInput>(emptySkillInput);
  const [output, setOutput] = useState("");
  const visible = useMemo(() => SKILLS.filter((skill) => group === "all" || skill.category === group), [group]);
  const current = SKILLS.find((skill) => skill.name === active) ?? visible[0];

  function set<K extends keyof SkillInput>(key: K, value: SkillInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <Shell>
      <PageIntro
        kicker="مهارت‌ها"
        title={`${faNum(SKILLS.length)} مهارت سئو، جئو و محتوا`}
        text="این صفحه مهارت را روی همین متن اجرا می‌کند. بازدید گوگل، سشن ادپیکس، یا رتبه ساخته نمی‌شود. صفر بودن گزارش یعنی رویدادی نرسیده است."
      />
      <div className="mx-auto grid max-w-6xl gap-4 px-4 pb-16">
        <div className="flex flex-wrap gap-2">
          {(["all", "seo", "content", "instagram", "analytics", "leads", "automation", "engineering"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setGroup(item)}
              className={group === item ? "min-h-11 rounded-full bg-wine px-4 text-sm text-paper" : "min-h-11 rounded-full border border-line bg-card px-4 text-sm"}
            >
              {item === "all" ? "همه" : CATEGORY_LABEL[item]}
            </button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <ul className="grid max-h-[32rem] gap-2 overflow-auto">
            {visible.map((skill) => (
              <li key={skill.name}>
                <button
                  type="button"
                  onClick={() => {
                    setActive(skill.name);
                    setOutput("");
                  }}
                  className={current?.name === skill.name ? "min-h-11 w-full rounded-2xl bg-wine px-4 py-3 text-right text-paper" : "min-h-11 w-full rounded-2xl border border-line bg-card px-4 py-3 text-right"}
                >
                  <span className="block text-sm font-semibold">{skill.name}</span>
                  <span className="mt-1 block text-xs opacity-80">{CATEGORY_LABEL[skill.category]} · {skill.purpose}</span>
                </button>
              </li>
            ))}
          </ul>
          <form
            className="grid gap-3 rounded-3xl border border-line bg-card p-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (!current) return;
              setOutput(runSkill(current.name, form));
            }}
          >
            <h2 className="text-xl font-bold">{current?.name}</h2>
            <p className="text-sm text-muted">{current?.purpose}</p>
            <label className="grid gap-1 text-sm">خدمت
              <input className={field} value={form.service} onChange={(event) => set("service", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">مکان یا منطقه
              <input className={field} value={form.place} onChange={(event) => set("place", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">محله
              <input className={field} value={form.area} onChange={(event) => set("area", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">نام سالن
              <input className={field} value={form.name} onChange={(event) => set("name", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">آیدی پیج
              <input className={field} dir="ltr" value={form.handle} onChange={(event) => set("handle", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">تلفن
              <input className={field} dir="ltr" inputMode="tel" value={form.phone} onChange={(event) => set("phone", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">عنوان سایت
              <input className={field} value={form.title} onChange={(event) => set("title", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">توضیح سایت
              <input className={field} value={form.description} onChange={(event) => set("description", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">متن سایت یا نشانی
              <textarea className={`${field} min-h-20 py-2`} value={form.text} onChange={(event) => set("text", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">متن رقیب
              <input className={field} value={form.rival} onChange={(event) => set("rival", event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">متن یا کلمات، هر کدام یک خط
              <textarea className={`${field} min-h-24 py-2`} value={form.terms} onChange={(event) => set("terms", event.target.value)} />
            </label>
            <button type="submit" className="min-h-11 rounded-full bg-wine px-5 text-sm font-medium text-paper">اجرای همین مهارت</button>
            {output ? <pre className="whitespace-pre-wrap text-sm">{output}</pre> : null}
          </form>
        </div>
      </div>
    </Shell>
  );
}
