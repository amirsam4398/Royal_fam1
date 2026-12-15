import assert from "node:assert/strict";
import test from "node:test";
import { retrievePage, tickFromTarget } from "./page-watch.ts";

test("a known salon handle is retrieved with the other salons of its district as rivals", () => {
  const pack = retrievePage("betisaa_salon", 1);
  assert.equal(pack.mine?.name, "بتی‌سا");
  assert.equal(pack.district, 2);
  assert.ok(pack.rivals.every((ad) => ad.district === 2));
  assert.equal(pack.rivals.some((ad) => ad.handle === "betisaa_salon"), false);
  assert.ok(pack.phrases.length > 4);
  assert.ok(pack.bank.total > 1000);
});

test("an unknown handle does not invent a profile or a follower count", () => {
  const pack = retrievePage("not-a-real-page", 7);
  assert.equal(pack.mine, null);
  assert.equal(pack.district, 7);
  assert.equal(pack.rivals.length, 0);
  assert.equal("followers" in pack, false);
});

test("a watch tick stores phrase-bank size, not a fake trend", () => {
  const tick = tickFromTarget({ handle: "@betisaa_salon", district: 2 }, 10);
  assert.equal(tick.at, 10);
  assert.equal(tick.handle, "betisaa_salon");
  assert.equal(tick.phrases > 1000, true);
  assert.equal(tick.rivals > 0, true);
});
