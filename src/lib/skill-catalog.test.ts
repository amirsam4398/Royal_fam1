import assert from "node:assert/strict";
import test from "node:test";
import { CATEGORY_LABEL, SKILLS, emptySkillInput, runSkill } from "./skill-catalog.ts";

test("the official manifest has 66 skills and every one can run", () => {
  assert.equal(SKILLS.length, 66);
  assert.equal(new Set(SKILLS.map((skill) => skill.name)).size, 66);
  for (const skill of SKILLS) {
    assert.equal(skill.category in CATEGORY_LABEL, true);
    const output = runSkill(skill.name, emptySkillInput());
    assert.match(output, /خلاصه:/);
    assert.match(output, /unknown/);
    assert.equal(/رتبهٔ [0-9]|بازدیدکنندهٔ جدید/.test(output), false);
  }
});

test("local seo uses the typed service and place", () => {
  const output = runSkill("local-seo", { ...emptySkillInput(), service: "رنگ مو", place: "تجریش" });
  assert.match(output, /رنگ مو تا ۱ کیلومتر تجریش/);
});
