import assert from "node:assert/strict";
import test from "node:test";
import { salonBoard } from "./salon-board.ts";

const salon = {
  slug: "betisa",
  name: "بتی‌سا",
  handle: "betisaa_salon",
  phone: "09125154024",
  address: "سعادت‌آباد",
  neighborhood: "سعادت‌آباد",
  service: "سالن زیبایی",
  site: "",
  district: 2,
  lat: "35.76",
  lon: "51.36",
};

test("each salon board names the ad channels without inventing explore volume", () => {
  const board = salonBoard(salon);
  const names = board.channels.map((channel) => channel.name);
  assert.deepEqual(names, ["پیج اینستاگرام", "اکسپلور", "گوگل ترند", "نشان", "بله", "اسنپ", "سایت سالن", "آگهی رویال فام"]);
  assert.equal(board.channels.find((channel) => channel.id === "instagram")?.href, "https://instagram.com/betisaa_salon");
  assert.equal(board.channels.find((channel) => channel.id === "trends")?.href.includes("trends.google.com"), true);
  assert.equal(board.channels.find((channel) => channel.id === "explore")?.href, "");
  assert.equal(board.channels.find((channel) => channel.id === "snapp")?.href, "");
  assert.equal(board.channels.find((channel) => channel.id === "site")?.ready, false);
});

test("calendars are one day, three days, then seven paid days", () => {
  const board = salonBoard(salon);
  assert.equal(board.one.length, 1);
  assert.equal(board.one[0]?.paid, false);
  assert.equal(board.three.length, 3);
  assert.equal(board.paid.length, 7);
  assert.equal(board.paid.every((day) => day.paid), true);
});
