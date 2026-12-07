import assert from "node:assert/strict";
import test from "node:test";
import { contentPack, shopReady } from "./paid-tools.ts";

test("paid pack uses only the shop's own words", () => {
  const shop = { name: "سالن نمونه", service: "رنگ مو", place: "تجریش", offer: "مشاوره", phone: "02100000000" };
  assert.equal(shopReady(shop), true);
  const pack = contentPack(shop, 14);
  assert.equal(pack.posts.length, 14);
  assert.match(pack.posts[0].caption, /سالن نمونه/);
  assert.equal(pack.posts.some((post) => /بازدیدکننده|درصد رشد|رتبه گوگل/.test(post.caption)), false);
  assert.match(pack.story, /تجریش/);
});
