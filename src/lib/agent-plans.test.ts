import assert from "node:assert/strict";
import test from "node:test";
import { salonAds } from "../data/salon-ads.ts";
import { freeAgentPack, paidAgentPack } from "./agent-plans.ts";

test("free pack is one bio and paid pack does not invent a price", () => {
  const ad = salonAds[0];
  const free = freeAgentPack(ad);
  const paid = paidAgentPack(ad);
  assert.match(free.bio, /سیلوانا/);
  assert.equal(paid.ready, true);
  assert.equal(paid.posts.length, 4);
  assert.equal(paid.rings.length, 5);
  assert.equal(paid.posts.some((post) => post.caption.includes("درصد")), false);
});
