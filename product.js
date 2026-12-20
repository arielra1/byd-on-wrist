"use strict";
const byId = id => document.getElementById(id);
const hebrew = document.documentElement.lang === "he";
const menu = byId("menu");
const setMenu = open => {
  menu.setAttribute("aria-expanded", String(open));
  byId("primary").classList.toggle("open", open);
};
menu.onclick = () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  setMenu(open);
  if (open) byId("primary").querySelector("a").focus();
};
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
if (byId("search")) {
  const normalize = str => str.toLowerCase().replace(/[\s-]/g, "");
  function filter() {
    const power = byId("powertrain").value;
    const tested = byId("evidence").value;
    let count = 0;
    for (const card of document.querySelectorAll(".model")) {
      card.hidden = !(normalize(card.textContent).includes(normalize(byId("search").value)) &&
        (!power || power === card.dataset.power) && (!tested || tested === card.dataset.tested));
      if (!card.hidden) count++;
    }
    byId("count").textContent = (hebrew ? "מספר תוצאות: " : "Results: ") + count;
  }
  for (const id of ["search", "powertrain", "evidence"]) byId(id).oninput = filter;
  byId("reset").onclick = () => {
    for (const id of ["search", "powertrain", "evidence"]) byId(id).value = "";
    filter();
    byId("search").focus();
  };
  filter();
}
if (byId("topic")) {
  const draft = () => {
    byId("draft").textContent = byId("topic").value + (hebrew ?
      " — הייתי רוצה לראות בשעון … בזמן … זה יעזור לי …" :
      " — On my watch I’d like to see … when … This would help me …");
  };
  byId("topic").oninput = draft;
  draft();
}
if (byId("watch")) {
  const search = byId("watch"), layout = byId("layout");
  const normalize = value => value.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");
  const profiles = [...document.querySelectorAll("[data-profile]")].map(item => ({
    item, name: normalize(item.querySelector("summary").textContent),
    parts: normalize(item.querySelectorAll("p")[1].textContent)
  }));
  function match() {
    const term = normalize(search.value);
    let count = 0;
    for (const {item,name,parts} of profiles) {
      item.hidden = (layout.value && layout.value !== item.dataset.mode) ||
        !(name.includes(term) || parts.includes(term));
      if (!item.hidden) count++;
    }
    byId("total").textContent = count ? (hebrew ? "פרופילים: " : "Profiles: ") + count + " / " + profiles.length :
      (hebrew ? "לא נמצאו תוצאות. נסו שם קצר יותר באותיות לטיניות." : "No matches. Try a shorter model name or reset the filters.");
  }
  search.oninput = layout.onchange = match;
  byId("clear").onclick = () => {
    layout.value = search.value = "";
    match();
    search.focus();
  };
  match();
}

if (byId("country-search")) {
  const search=byId("country-search"), status=byId("country-status");
  const cards=[...document.querySelectorAll("[data-country]")];
  const normalize=value=>value.normalize("NFD").toLowerCase().replace(/\p{M}/gu,"").trim();
  const filter=()=>{
    const term=normalize(search.value);
    let count=0;
    for (const card of cards) {
      card.hidden=!(normalize(card.dataset.search).includes(term)&&(!status.value||status.value===card.dataset.status));
      if (!card.hidden) count++;
    }
    byId("country-count").textContent=(hebrew?"מדינות וטריטוריות: ":"Markets: ")+count+" / "+cards.length;
  };
  search.oninput=status.onchange=filter;
  byId("country-reset").onclick=()=>{search.value=status.value="";filter();search.focus();};
  filter();
}
