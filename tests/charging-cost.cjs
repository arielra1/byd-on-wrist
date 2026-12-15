const assert = require("node:assert/strict");
const test = require("node:test");
const estimate = require("../tools/charging-cost/calculator.js");

test("cost uses grid energy rather than battery energy", () => {
    assert.deepEqual(estimate(60, 20, 80, 0.25, 90), {batteryKwh:36, gridKwh:40, cost:10});
    assert.deepEqual(estimate(20, 0, 100, 0, 100), {batteryKwh:20, gridKwh:20, cost:0});
});

test("rejects unknown input, reversed charge, impossible efficiency and negative tariff", () => {
    for (const args of [[NaN,0,100,1,90],[50,80,20,1,90],[50,0,110,1,90],
        [50,0,100,1,0],[50,0,100,-1,90],[50,0,100,Infinity,90]]) {
        assert.throws(() => estimate(...args), RangeError);
    }
});
