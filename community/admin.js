"use strict";
const find = id => document.getElementById(id);
let token;
async function post(path, body = {}) {
  const response = await fetch(path, {method: "POST", headers: {
    "Content-Type": "application/json", ...(token ? {Authorization: "Bearer " + token} : {}),
  }, body: JSON.stringify(body), credentials: "omit"});
  if (!response.ok) throw new Error("Request denied");
  return response;
}
function element(tag, text) {
  const result = document.createElement(tag);
  result.textContent = text;
  return result;
}
const filters = () => Object.fromEntries(new FormData(find("filters")));
const date = value => value ? new Date(value * 1000).toLocaleDateString() : "—";
async function list() {
  const data = await (await post("/api/admin", {action: "list", filters: filters()})).json();
  find("metrics").replaceChildren(...Object.entries({verified: "Verified", pending: "Pending verification", testers: "Prospective testers"}).map(([key, label]) => {
    const card = element("div", label);
    card.append(element("strong", data[key]));
    return card;
  }));
  find("distribution").replaceChildren(...Object.entries(data.distribution).flatMap(([key, values]) =>
    [element("dt", key), element("dd", Object.entries(values).map(([value, count]) => value + " · " + count).join(", ") || "—")]));
  find("rows").replaceChildren(...data.rows.map(row => {
    const card = element("article", "");
    card.append(element("h3", row.name || "Unnamed registration"),
      element("p", [row.country, row.language, row.watch, row.vehicle + " " + row.year].join(" · ")),
      element("p", (row.verified ? "Verified" : "Pending") + " · " + row.status + " · Registered " + date(row.created) + " · Last contact " + date(row.last_contact)));
    const controls = element("div", "");
    controls.className = "actions";
    const set = async (action, purpose) => {
      if (action === "delete" && !window.confirm("Delete this synthetic registration?")) return;
      await post("/api/admin", {action, target: row.id, purpose});
      await list();
    };
    for (const [purpose, consent] of Object.entries(row.consents)) {
      card.append(element("p", purpose + ": " + (consent.on ? "consented" : "off") + " · " + date(consent.at)));
      if (consent.on) addButton(controls, "Withdraw " + purpose, () => set("withdraw", purpose));
    }
    addButton(controls, "Record contact", () => set("contact"));
    addButton(controls, "Mark invited", () => set("status", "invited"));
    addButton(controls, "Delete", () => set("delete"));
    card.append(controls);
    return card;
  }));
}
const handle = action => async event => {
  event.preventDefault();
  try { await action(); find("status").textContent = ""; }
  catch { find("status").textContent = "The request could not be completed."; }
};
function addButton(parent, title, action) {
  const button = element("button", title);
  button.className = "button secondary";
  button.addEventListener("click", handle(action));
  parent.append(button);
}
find("login").addEventListener("click", handle(async () => {
  if (!["127.0.0.1", "localhost"].includes(location.hostname)) throw new Error();
  token = (await (await post("/api/local/admin")).json()).token;
  await list();
  find("dashboard").hidden = false;
  find("login").hidden = true;
  find("dashboard-heading").focus();
}));
find("filters").addEventListener("submit", handle(list));
find("export").addEventListener("click", handle(async () => {
  const response = await post("/api/admin", {action: "export", filters: filters()});
  const url = URL.createObjectURL(await response.blob());
  const link = element("a", "");
  link.href = url;
  link.download = "synthetic-registrations.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}));
