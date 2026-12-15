export type Severity = "ok" | "warn" | "bad";

export type Finding = {
  id: string;
  severity: Severity;
  message: string;
  fix: string;
};

export type AuditInput = {
  title: string;
  description: string;
  h1: string;
  text: string;
  target: string;
};

export type AuditResult = {
  score: number;
  findings: Finding[];
};

function chars(value: string) {
  return Array.from(value.trim()).length;
}

function countTerm(text: string, term: string) {
  const needle = term.trim();
  if (!needle) return 0;
  let count = 0;
  let from = 0;
  while (from < text.length) {
    const at = text.indexOf(needle, from);
    if (at < 0) break;
    count += 1;
    from = at + needle.length;
  }
  return count;
}

export function auditDocument(input: AuditInput): AuditResult {
  const title = input.title.trim();
  const description = input.description.trim();
  const h1 = input.h1.trim();
  const text = input.text.trim();
  const target = input.target.trim();
  const findings: Finding[] = [];

  const titleLen = chars(title);
  if (!title) {
    findings.push({ id: "title-missing", severity: "bad", message: "عنوان خالی است.", fix: "یک عنوان با نام خدمت و مکان بنویسید." });
  } else if (titleLen < 25 || titleLen > 65) {
    findings.push({
      id: "title-length",
      severity: "warn",
      message: `طول عنوان ${titleLen} نویسه است.`,
      fix: "عنوان را بین ۲۵ تا ۶۵ نویسه نگه دارید.",
    });
  } else {
    findings.push({ id: "title-length", severity: "ok", message: `طول عنوان مناسب است: ${titleLen} نویسه.`, fix: "عنوان را عوض نکنید." });
  }

  const descLen = chars(description);
  if (!description) {
    findings.push({ id: "desc-missing", severity: "bad", message: "توضیح متا خالی است.", fix: "یک توضیح ۷۰ تا ۱۶۰ نویسه‌ای بنویسید." });
  } else if (descLen < 70 || descLen > 170) {
    findings.push({
      id: "desc-length",
      severity: "warn",
      message: `طول توضیح ${descLen} نویسه است.`,
      fix: "توضیح را بین ۷۰ تا ۱۷۰ نویسه بنویسید.",
    });
  } else {
    findings.push({ id: "desc-length", severity: "ok", message: `طول توضیح مناسب است: ${descLen} نویسه.`, fix: "توضیح را ثابت نگه دارید." });
  }

  if (!h1) {
    findings.push({ id: "h1-missing", severity: "bad", message: "تیتر صفحه خالی است.", fix: "یک تیتر مشخص برای همان صفحه بگذارید." });
  } else if (title && h1 === title) {
    findings.push({ id: "h1-copy", severity: "warn", message: "تیتر عین عنوان متا است.", fix: "تیتر را خواندنی‌تر از عنوان متا بنویسید." });
  } else {
    findings.push({ id: "h1", severity: "ok", message: "تیتر صفحه جدا از عنوان متا است.", fix: "همین تمایز را حفظ کنید." });
  }

  if (target) {
    const inTitle = title.includes(target);
    findings.push(
      inTitle
        ? { id: "target-title", severity: "ok", message: "عبارت هدف داخل عنوان است.", fix: "آن را از عنوان برندارید." }
        : { id: "target-title", severity: "bad", message: "عبارت هدف داخل عنوان نیست.", fix: `«${target}» را در ابتدای عنوان بیاورید.` },
    );
    const repeats = countTerm(`${title} ${h1} ${text}`, target);
    findings.push(
      repeats > 8
        ? { id: "stuffing", severity: "bad", message: `عبارت هدف ${repeats} بار تکرار شده.`, fix: "تکرار را کم کنید تا صفحه اسپم نشود." }
        : { id: "stuffing", severity: "ok", message: `تکرار عبارت هدف قابل قبول است: ${repeats} بار.`, fix: "عبارت را بیشتر تکرار نکنید." },
    );
    if (!text.includes(target) && !h1.includes(target)) {
      findings.push({ id: "target-body", severity: "warn", message: "عبارت هدف در متن صفحه نیست.", fix: "همان عبارت را یک بار در پاراگراف اول بیاورید." });
    }
  }

  const textLen = chars(text);
  findings.push(
    textLen >= 180
      ? { id: "thin", severity: "ok", message: `متن صفحه ${textLen} نویسه است.`, fix: "متن را با جملهٔ تکراری بلند نکنید." }
      : { id: "thin", severity: "warn", message: `متن صفحه کوتاه است: ${textLen} نویسه.`, fix: "حداقل یک پاراگراف دربارهٔ خدمت و مکان اضافه کنید." },
  );

  const penalty = findings.reduce((sum, item) => sum + (item.severity === "bad" ? 20 : item.severity === "warn" ? 8 : 0), 0);
  return { score: Math.max(0, 100 - penalty), findings };
}

export function keywordCoverage(text: string, terms: readonly string[]) {
  const unique = [...new Set(terms.map((term) => term.trim()).filter(Boolean))];
  const present = unique.filter((term) => text.includes(term));
  const missing = unique.filter((term) => !text.includes(term));
  return { present, missing };
}

export function draftSeo(input: { service: string; place: string }) {
  const service = input.service.trim();
  const place = input.place.trim();
  if (!service || !place) return null;
  return {
    title: `${service} در ${place} | رویال فام`,
    description: `جذب مشتری برای ${service} در ${place}. نوبت، معرفی همان محدوده و مسیر تماس، بدون فهرست اسپم.`,
    h1: `نوبت ${service} در ${place}`,
    text: `${service} در ${place} باید یک صفحهٔ مشخص داشته باشد. مشتری نام همین خدمت را با نام همین مکان جستجو می‌کند و انتظار دارد نوبت و راه تماس را همان‌جا ببیند.`,
    target: service,
  };
}

export type GrowthPoint = { at: number; score: number; label: string };

export function growthDelta(points: readonly GrowthPoint[]) {
  const sorted = [...points].filter((point) => Number.isFinite(point.score)).sort((a, b) => a.at - b.at);
  if (sorted.length < 2) return null;
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last) return null;
  return { from: first.score, to: last.score, delta: last.score - first.score, checks: sorted.length };
}
