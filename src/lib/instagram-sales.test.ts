import assert from "node:assert/strict";
import test from "node:test";
import { instagramSalesPlan, visiblePlan } from "./instagram-sales.ts";

test("the agent waits until the customer writes name, place and service", () => {
  const plan = instagramSalesPlan({ name: "", place: "سعادت‌آباد", service: "رنگ مو", handle: "", offer: "" });
  assert.equal(plan.ready, false);
  assert.deepEqual(plan.missing, ["نام کسب‌وکار"]);
  assert.equal(plan.posts.length, 0);
});

test("a ready plan is sales, marketing and content from the words they typed", () => {
  const plan = instagramSalesPlan({
    name: "سالن ملکه",
    place: "سعادت‌آباد",
    service: "رنگ مو",
    handle: "@maleke",
    offer: "نوبت رنگ این هفته",
  });
  assert.equal(plan.ready, true);
  assert.equal(plan.replies.length, 3);
  assert.equal(plan.posts.length, 4);
  const text = JSON.stringify(plan);
  assert.equal(text.includes("سعادت‌آباد"), true);
  assert.equal(text.includes("دنبال‌کنندهٔ ساختگی"), false);
  assert.equal(text.includes("۱۰۰۰۰"), false);
  assert.equal(plan.replies[0]?.text.includes("نوبت رنگ این هفته"), true);
});

test("without an offer, the agent does not invent a price", () => {
  const plan = instagramSalesPlan({
    name: "سالن ملکه",
    place: "تجریش",
    service: "کاشت ناخن",
    handle: "",
    offer: "",
  });
  assert.equal(plan.replies[0]?.text.includes("حدس نمی‌زنیم"), true);
});

test("the free agent keeps one reply and the paid agent keeps the full set", () => {
  const plan = instagramSalesPlan({
    name: "سالن بتی‌سا",
    place: "تهران",
    service: "سالن زیبایی زنانه",
    handle: "betisaa_salon",
    offer: "",
  });
  assert.equal(visiblePlan(plan, "free").replies.length, 1);
  assert.equal(visiblePlan(plan, "free").posts.length, 1);
  assert.equal(visiblePlan(plan, "paid").posts.length, plan.posts.length);
});

