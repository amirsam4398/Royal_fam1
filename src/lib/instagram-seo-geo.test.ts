import assert from "node:assert/strict";
import test from "node:test";
import { analyzeIgFacts, customersForPage, type IgPageFacts } from "./instagram-seo-geo.ts";

const page: IgPageFacts = {
  handle: "betisaa_salon",
  known: true,
  name: "بتی‌سا",
  phone: "09125154024",
  neighborhood: "سعادت‌آباد",
  district: 2,
  lat: "35.76",
  lon: "51.36",
  phraseCount: 8,
  caption: "سالن زیبایی اطراف سعادت‌آباد",
};

test("a complete instagram page scores full and keeps geo", () => {
  const report = analyzeIgFacts(page);
  assert.equal(report.score, 100);
  assert.equal(report.geo, "35.76;51.36");
  assert.equal(report.checks.every((check) => check.ok), true);
});

test("customers are sent only to the matching instagram page", () => {
  const sent = customersForPage(
    [
      { id: "1", role: "customer", status: "new", name: "نگار", phone: "09120000000", place: "d02", service: "رنگ" },
      { id: "2", role: "customer", status: "new", name: "دیگر", phone: "09121111111", place: "d05", service: "ناخن" },
      { id: "3", role: "business", status: "new", name: "صاحب", phone: "09122222222", place: "d02", service: "سالن" },
    ],
    page,
  );
  assert.equal(sent.length, 1);
  assert.equal(sent[0]?.name, "نگار");
  assert.equal(sent[0]?.text.includes("instagram.com/betisaa_salon"), true);
});

test("without a handle nobody is sent", () => {
  const report = analyzeIgFacts({ ...page, handle: "", known: false, lat: "", lon: "", phraseCount: 0, phone: "" });
  assert.equal(report.score, 0);
  assert.equal(customersForPage([{ id: "1", role: "customer", status: "new", name: "نگار", phone: "09120000000", place: "d02", service: "رنگ" }], { ...page, handle: "" }).length, 0);
});
