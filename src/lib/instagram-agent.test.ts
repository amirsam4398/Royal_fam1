import assert from "node:assert/strict";
import test from "node:test";
import { instagramAction, shouldRun } from "./instagram-agent.ts";

test("an online pass writes a site line and an instagram caption", () => {
  const action = instagramAction("سالن زیبایی زنانه", "سعادت‌آباد", 0, 1000);
  assert.equal(action?.km, 1);
  assert.equal(action?.siteLine, "سالن زیبایی زنانه تا ۱ کیلومتر سعادت‌آباد");
  assert.equal(action?.caption.includes("اینستاگرام منتشر شد"), false);
});

test("the agent does not fire again within a minute", () => {
  assert.equal(shouldRun(null, 10_000), true);
  assert.equal(shouldRun(10_000, 20_000), false);
  assert.equal(shouldRun(10_000, 70_000), true);
});

test("empty names produce no action and no invented customer", () => {
  assert.equal(instagramAction("  ", "تهران", 1), null);
});
