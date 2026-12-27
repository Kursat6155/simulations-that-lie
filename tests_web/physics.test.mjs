import assert from "node:assert/strict";
import test from "node:test";
import { CASES, Gas, onsagerEnergy } from "../web/js/physics.js";
import { TEXT } from "../web/js/cases.js";

function run(Sim, lie, seed, seconds) {
  const sim = new Sim(lie, seed);
  for (let f = 0; f < seconds * 60; f += 1) sim.step(1 / 60);
  return sim.reading();
}

for (const { id, Sim, tolerance, settle } of CASES) {
  test(`${id}: after ${settle} s the instrument separates honest from lying`, () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const honest = Math.abs(run(Sim, false, seed * 101, settle) - Sim.reference);
      const lying = Math.abs(run(Sim, true, seed * 101 + 1, settle) - Sim.reference);
      assert.ok(honest < tolerance, `honest off by ${honest}`);
      assert.ok(lying > tolerance && lying > 1.5 * honest, `lying off by only ${lying}`);
    }
  });
  test(`${id}: text is complete and the reference fits the chart`, () => {
    const t = TEXT[id];
    for (const key of ["title", "before", "instrument", "expected", "lie", "why", "wrong", "right", "file"]) {
      assert.ok(t[key], key);
    }
    assert.ok(t.range[0] < Sim.reference && Sim.reference < t.range[1]);
    assert.match(t.live[1], /^https:\/\/eigenarium\.com\/en\/sim\/[a-z-]+\/$/);
  });
}

test("both gases conserve energy", () => {
  for (const lie of [false, true]) {
    const gas = new Gas(lie, 5);
    const start = gas.energy();
    for (let f = 0; f < 600; f += 1) gas.step(1 / 60);
    assert.ok(Math.abs(gas.energy() / start - 1) < 1e-9);
  }
});

test("Onsager energy at the critical point is -sqrt(2)", () => {
  const critical = 2 / Math.log(1 + Math.SQRT2);
  assert.ok(Math.abs(onsagerEnergy(critical + 1e-9) + Math.SQRT2) < 1e-6);
});
