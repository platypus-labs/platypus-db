// Unit tests of the holidays the platypus dresses up for (src/season.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { easter, seasonOf } from "../src/season.ts";

const on = (year, month, date) => seasonOf(new Date(year, month - 1, date, 12));
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

test("Easter falls on the known Sundays", () => {
  assert.equal(iso(easter(2024)), "2024-03-31");
  assert.equal(iso(easter(2025)), "2025-04-20");
  assert.equal(iso(easter(2026)), "2026-04-05");
  assert.equal(iso(easter(2027)), "2027-03-28");
  assert.equal(iso(easter(2038)), "2038-04-25");
});

test("Christmas runs from 8 December to Epiphany, across the year", () => {
  assert.equal(on(2026, 12, 7), null);
  assert.equal(on(2026, 12, 8), "christmas");
  assert.equal(on(2026, 12, 25), "christmas");
  assert.equal(on(2027, 1, 6), "christmas");
  assert.equal(on(2027, 1, 7), null);
});

test("New Year's Eve and Day win over Christmas", () => {
  assert.equal(on(2026, 12, 30), "christmas");
  assert.equal(on(2026, 12, 31), "newyear");
  assert.equal(on(2027, 1, 1), "newyear");
  assert.equal(on(2027, 1, 2), "christmas");
});

test("Carnival ends on Shrove Tuesday, 47 days before Easter", () => {
  assert.equal(on(2026, 2, 4), null);
  assert.equal(on(2026, 2, 5), "carnival");
  assert.equal(on(2026, 2, 17), "carnival");
  assert.equal(on(2026, 2, 18), null);
});

test("Easter runs from Palm Sunday to Easter Monday", () => {
  assert.equal(on(2026, 3, 28), null);
  assert.equal(on(2026, 3, 29), "easter");
  assert.equal(on(2026, 4, 6), "easter");
  assert.equal(on(2026, 4, 7), null);
  assert.equal(on(2027, 3, 29), "easter");
});

test("Halloween runs from 24 October to All Saints", () => {
  assert.equal(on(2026, 10, 23), null);
  assert.equal(on(2026, 10, 24), "halloween");
  assert.equal(on(2026, 11, 1), "halloween");
  assert.equal(on(2026, 11, 2), null);
});

test("an ordinary day has no season", () => {
  assert.equal(on(2026, 7, 15), null);
});
