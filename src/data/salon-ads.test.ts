import assert from "node:assert/strict";
import test from "node:test";
import { TEHRAN_DISTRICTS, salonAds, salonsIn } from "./salon-ads.ts";

test("every Tehran district is listed and no district is padded with fake ads", () => {
  assert.equal(TEHRAN_DISTRICTS.length, 22);
  for (const district of TEHRAN_DISTRICTS) {
    const ads = salonsIn(district);
    assert.ok(ads.length <= 10);
    for (const ad of ads) {
      assert.ok(ad.phone.length >= 8);
      assert.equal(ad.district, district);
    }
  }
  assert.equal(salonsIn(1).length, 10);
  assert.equal(salonsIn(2).length, 10);
  assert.equal(salonsIn(4).length, 10);
  assert.equal(salonsIn(21).length, 10);
  assert.equal(salonsIn(5).length, 7);
  assert.equal(salonsIn(8).length, 6);
  assert.equal(salonsIn(22).length, 5);
  assert.equal(salonsIn(2)[0]?.handle, "betisaa_salon");
  assert.ok(salonsIn(7).length === 0);
  assert.equal(salonAds.some((ad) => ad.phone.includes("1234567")), false);
});
