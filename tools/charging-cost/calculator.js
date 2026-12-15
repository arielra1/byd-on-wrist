"use strict";

function estimateCharge(capacity, start, target, tariff, efficiency) {
    if (![capacity, start, target, tariff, efficiency].every(Number.isFinite) ||
        capacity < 0.1 || capacity > 500 || start < 0 || target > 100 ||
        target <= start || tariff < 0 || tariff > 1000000 ||
        efficiency < 10 || efficiency > 100) {
        throw new RangeError("Enter valid values and set a target above the starting charge.");
    }
    const batteryKwh = capacity * (target - start) / 100;
    const gridKwh = batteryKwh / (efficiency / 100);
    return { batteryKwh, gridKwh, cost: gridKwh * tariff };
}

if (typeof module !== "undefined") { module.exports = estimateCharge; }

if (typeof document !== "undefined") {
    const form = document.getElementById("charging-form");
    const result = document.getElementById("estimate");
    const number = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    form.addEventListener("input", () => { result.textContent = ""; });
    form.addEventListener("submit", event => {
        event.preventDefault();
        const value = name => form.elements.namedItem(name).valueAsNumber;
        try {
            const estimate = estimateCharge(value("capacity"), value("start"), value("target"),
                value("tariff"), value("efficiency"));
            result.textContent = "Estimated grid energy " + number.format(estimate.gridKwh) +
                " kWh. Estimated cost " + number.format(estimate.cost) + " in your tariff currency.";
        } catch (error) {
            result.textContent = error.message;
        }
    });
}
