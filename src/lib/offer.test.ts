import assert from "node:assert/strict";
import test from "node:test";
import { applyPlan, buildBrief, contentDays, countWords, freshLedger, spendToken } from "./offer.ts";

test("a new ledger starts with ten tokens and no plan", () => {
  const ledger = freshLedger();
  assert.equal(ledger.tokens, 10);
  assert.equal(ledger.planId, null);
});

test("plan tokens are added only when a receipt reference exists", () => {
  const skipped = applyPlan(freshLedger(), "m1", "12");
  assert.equal(skipped.tokens, 10);
  const paid = applyPlan(freshLedger(), "m1", "رسید-۱۲۳۴");
  assert.equal(paid.tokens, 50);
  assert.equal(paid.planId, "m1");
});

test("spending stops at zero", () => {
  const empty = { tokens: 0, planId: null, receipt: "" };
  assert.equal(spendToken(empty, 1).ok, false);
  assert.equal(spendToken(freshLedger(), 1).ledger.tokens, 9);
});

test("brief word count matches the text and does not invent a huge page", () => {
  const brief = buildBrief({ name: "سالن ناز", place: "ونک", service: "رنگ مو", terms: ["لایت", "مش"] });
  assert.equal(brief.words, countWords(brief.text));
  assert.ok(brief.words < 400);
  assert.equal(brief.text.includes("رنگ مو"), true);
  assert.equal(contentDays({ name: "سالن ناز", service: "رنگ مو", place: "ونک", days: 2 }).length, 2);
});
