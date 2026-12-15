import assert from "node:assert/strict";
import test from "node:test";
import { averageStars, starBuckets, type Review } from "./reputation.ts";

function review(stars: Review["stars"]): Review {
  return { id: String(stars), target: "salon:a", name: "مشتری", stars, text: "نظر واقعی", at: 1 };
}

test("average is zero until a review exists", () => {
  assert.equal(averageStars([]), 0);
  assert.equal(averageStars([review(5), review(3)]), 4);
});

test("star buckets count only the stars that were given", () => {
  const buckets = starBuckets([review(5), review(5), review(2)]);
  assert.equal(buckets.find((bucket) => bucket.stars === 5)?.count, 2);
  assert.equal(buckets.find((bucket) => bucket.stars === 1)?.count, 0);
});
