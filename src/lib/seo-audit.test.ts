import assert from "node:assert/strict";
import test from "node:test";
import { auditDocument, draftSeo, growthDelta, keywordCoverage } from "./seo-audit-rules.ts";

test("empty document fails the required fields", () => {
  const result = auditDocument({ title: "", description: "", h1: "", text: "", target: "سالن" });
  assert.equal(result.findings.some((item) => item.id === "title-missing" && item.severity === "bad"), true);
  assert.ok(result.score < 80);
});

test("a complete local page passes the target check", () => {
  const result = auditDocument({
    title: "سالن زیبایی زنانه در منطقه ۱ تهران | رویال فام",
    description:
      "جذب مشتری برای سالن زیبایی زنانه در منطقه ۱ تهران، از جمله تجریش و نیاوران. تبلیغ محلی و نوبت، بدون فهرست اسپم و با معرفی همان محله.",
    h1: "نوبت سالن زیبایی زنانه در منطقه ۱",
    text: "سالن زیبایی زنانه در منطقه ۱ تهران برای مشتری همان محله صفحهٔ ثابت دارد. نوبت رنگ و کوتاهی این هفته باز است و نام محله داخل متن آمده تا جستجو به همین صفحه برسد.",
    target: "سالن زیبایی زنانه",
  });
  assert.equal(result.findings.find((item) => item.id === "target-title")?.severity, "ok");
  assert.equal(result.findings.find((item) => item.id === "stuffing")?.severity, "ok");
  assert.ok(result.score >= 80);
});

test("keyword coverage only counts terms that are actually written", () => {
  const result = keywordCoverage("لیزر در ونک با نوبت", ["لیزر", "ونک", "کاشت مو"]);
  assert.deepEqual(result.present, ["لیزر", "ونک"]);
  assert.deepEqual(result.missing, ["کاشت مو"]);
});

test("draft needs both service and place", () => {
  assert.equal(draftSeo({ service: "لیزر", place: "" }), null);
  const draft = draftSeo({ service: "لیزر", place: "ونک" });
  assert.equal(draft?.target, "لیزر");
  assert.equal(draft?.title.includes("ونک"), true);
});

test("growth is null until two real checks exist", () => {
  assert.equal(growthDelta([{ at: 1, score: 40, label: "اول" }]), null);
  assert.deepEqual(growthDelta([
    { at: 2, score: 70, label: "دوم" },
    { at: 1, score: 40, label: "اول" },
  ]), { from: 40, to: 70, delta: 30, checks: 2 });
});

test("repeating the target is flagged as stuffing", () => {
  const target = "لیزر";
  const result = auditDocument({
    title: `${target} در تهران`,
    description: "توضیح کوتاه نیست و این جمله را طولانی کردیم تا حد توضیح متا را رد کند و هنوز دربارهٔ لیزر باشد برای مشتری محلی.",
    h1: "نوبت جدا",
    text: Array.from({ length: 10 }, () => target).join(" "),
    target,
  });
  assert.equal(result.findings.find((item) => item.id === "stuffing")?.severity, "bad");
});
