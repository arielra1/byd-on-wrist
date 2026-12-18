"use strict";
const form = document.getElementById("charge-estimator");
function estimate(event) {
  event?.preventDefault();
  const read = id => byId(id).valueAsNumber;
  const result = byId("estimate-result");
  result.replaceChildren();
  if (!form.checkValidity()) return;
  const delta = read("target") - read("current");
  if (delta <= 0) {
    result.textContent = hebrew ? "יעד הטעינה חייב להיות גבוה מהטעינה הנוכחית." :
      "The target charge must be higher than the current charge.";
    return;
  }
  const energy = read("capacity") * delta / 100;
  const minutes = Math.max(1, Math.ceil(energy / read("power") * 60));
  const unit = byId("unit").value;
  const range = read("capacity") * read("target") / read("use") / (unit === "mi" ? 1.609344 : 1);
  const format = number => number.toLocaleString(hebrew ? "he-IL" : navigator.language, {maximumFractionDigits: 1});
  const time = Math.floor(minutes / 60) + " h " + minutes % 60 + " min";
  for (const line of [
    hebrew ? "זמן טעינה משוער " + time : "Estimated time: " + time + ".",
    (hebrew ? "טווח ביעד " : "Range at target · ") + format(range) + " " + unit,
    (hebrew ? "תוספת אנרגיה " : "Energy added · ") + format(energy) + " kWh"
  ]) {
    const item = document.createElement("p");
    item.textContent = line;
    result.append(item);
  }
}
form.onsubmit = estimate;
form.oninput = () => byId("estimate-result").replaceChildren();
estimate();
