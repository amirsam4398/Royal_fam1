import assert from "node:assert/strict";
import test from "node:test";
import { contentCalendar, directoryStylePhrases, hashtagsFromPhrases, kilometerRings, localRings, OBSERVED_DIRECTORY_PHRASES, scopeLines } from "./directory-style.ts";

test("observed list is the phrases actually read, not a generated volume", () => {
  assert.equal(OBSERVED_DIRECTORY_PHRASES.includes("سالن زیبایی در تهران"), true);
  assert.equal(OBSERVED_DIRECTORY_PHRASES.includes("آرایشگاه زنانه در نزدیکی من"), true);
});

test("rings stay labeled and do not invent a kilometer radius", () => {
  const rings = localRings("سالن زیبایی", "تهران", ["پیروزی"]);
  assert.deepEqual(rings.map((ring) => ring.label), ["نزدیک", "منطقه", "شهر", "استان"]);
  assert.equal(JSON.stringify(rings).includes("کیلومتر"), false);
  assert.equal(rings[0]?.phrases[0], "سالن زیبایی در نزدیکی من");
});

test("hashtags come only from the phrases given", () => {
  assert.deepEqual(hashtagsFromPhrases(["سالن زیبایی در تهران", "سالن زیبایی در تهران"]), ["#سالن_زیبایی_در_تهران"]);
});

test("scope lines are two phrases per place and the calendar needs a place", () => {
  assert.deepEqual(scopeLines("لیزر", ["تهران", "اصفهان"]), [
    "لیزر در تهران",
    "نوبت لیزر در تهران",
    "لیزر در اصفهان",
    "نوبت لیزر در اصفهان",
  ]);
  assert.equal(contentCalendar("لیزر", "").length, 0);
  assert.equal(contentCalendar("لیزر", "تهران")[1]?.where, "سایت");
});

test("kilometer rings are 1 through 50 and name both site and instagram", () => {
  const rings = kilometerRings("سالن زیبایی", "سعادت‌آباد");
  assert.deepEqual(rings.map((ring) => ring.km), [1, 5, 10, 20, 50]);
  assert.equal(rings[0]?.site, "سالن زیبایی تا ۱ کیلومتر سعادت‌آباد");
  assert.equal(rings[4]?.instagram.includes("۵۰ کیلومتر"), true);
  assert.equal(rings[0]?.tags[0]?.startsWith("#"), true);
});

test("style phrases follow service + place, best, and near me", () => {
  assert.deepEqual(directoryStylePhrases("سالن زیبایی زنانه", "منطقه ۱ تهران", ["تجریش"]), [
    "سالن زیبایی زنانه در منطقه ۱ تهران",
    "نوبت سالن زیبایی زنانه در منطقه ۱ تهران",
    "سالن زیبایی زنانه در نزدیکی من",
    "سالن زیبایی زنانه در تجریش",
  ]);
});
