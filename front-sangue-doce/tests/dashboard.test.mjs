import assert from "node:assert/strict";
import test from "node:test";
import { mapDashboardData } from "../src/app/dashboard/dashboard.mapper.ts";

test("sem registros e sem conexão têm estados distintos", () => {
  const empty = mapDashboardData([], []);
  assert.deepEqual(
    empty.tiles.map((tile) => tile.value),
    ["—", "0", "0", "—"],
  );
  assert.deepEqual(empty.events, []);
  assert.deepEqual(
    mapDashboardData(null, null).tiles.map((tile) => tile.value),
    ["—", "—", "—", "—"],
  );
});

test("seis momentos e relógio de Manaus, sem converter duas vezes a glicemia", () => {
  const notes = [
    "BEFORE_BREAKFAST",
    "AFTER_BREAKFAST",
    "BEFORE_LUNCH",
    "AFTER_LUNCH",
    "BEFORE_DINNER",
    "AFTER_DINNER",
  ];
  const readings = notes
    .map((noteType, i) => ({
      id: String(i),
      noteType,
      glucoseValueMgDl: 100 + i,
      measuredAt: "2026-12-26T" + ["06", "08", "12", "14", "18", "20"][i] + ":00:00.008Z",
    }))
    .reverse();
  const meals = [
    { id: 1, consumedAt: "2026-12-27T03:59:00Z", totalCarbohydratesG: "10.25" },
    { id: 2, consumedAt: "2026-12-26T04:00:00Z", totalCarbohydratesG: 5.25 },
  ];
  const { tiles, events } = mapDashboardData(readings, meals);
  assert.deepEqual(
    tiles.map((tile) => tile.value),
    ["105", "6", "2", "15,5"],
  );
  assert.deepEqual(
    events.map((e) => e.time),
    ["23:59", "20:00", "18:00", "14:00", "12:00", "08:00", "06:00", "00:00"],
  );
  assert.equal(mapDashboardData([readings[0], readings[0]], null).tiles[1].value, "1");
  assert.equal(mapDashboardData(null, meals).events.length, 2);
});
