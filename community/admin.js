"use strict";
const q = id => document.getElementById(id);
const dictionary = {
  "Reveal email":["חשיפת דוא״ל","Revelar correo"],"Export limited CSV":["ייצוא CSV מוגבל","Exportar CSV limitado"],
  "Correct profile":["תיקון פרופיל","Corregir perfil"],"Save profile":["שמירת פרופיל","Guardar perfil"],
  "Confirm deletion":["אישור מחיקה","Confirmar eliminación"],"Confirm deletion of this synthetic profile?":["לאשר מחיקת הפרופיל הבדיוני?","¿Confirmar la eliminación de este perfil ficticio?"],
  "Profile deleted":["הפרופיל נמחק","Perfil eliminado"],
  "Skip to content":["דילוג לתוכן","Saltar al contenido"], "Community Admin":["ניהול הקהילה","Administración comunitaria"],
  "Language":["שפה","Idioma"],"Sign out":["יציאה","Cerrar sesión"],"Private console":["מסוף פרטי","Consola privada"],
  "Community administration":["ניהול הקהילה","Administración de la comunidad"],"Synthetic data only. No emails are sent.":["נתונים בדיוניים בלבד. לא נשלח דוא״ל.","Solo datos ficticios. No se envían correos."],"Open local console":["פתיחת מסוף מקומי","Abrir consola local"],
  "Community workspace":["סביבת הקהילה","Espacio comunitario"],"Member overview":["סקירת חברים","Resumen de miembros"],"Synthetic preview":["תצוגה עם נתונים בדיוניים","Vista con datos ficticios"],
  "Analytics":["ניתוח נתונים","Analítica"],"Registrations and distributions":["הרשמות והתפלגויות","Registros y distribuciones"],
  "Member directory":["מדריך החברים","Directorio de miembros"],"Search":["חיפוש","Buscar"],"Country":["מדינה","País"],"All":["הכול","Todos"],
  "Verification":["אימות","Verificación"],"Verified":["מאומתים","Verificados"],"Pending":["ממתינים","Pendientes"],"Tester status":["מצב בדיקה","Estado de pruebas"],
  "Apply filters":["החלת סינון","Aplicar filtros"],"Previous":["הקודם","Anterior"],"Next":["הבא","Siguiente"],
  "Member profile":["פרופיל חבר","Perfil del miembro"],"Close":["סגירה","Cerrar"],"Testers":["בודקים","Participantes"],"Unknown":["לא ידוע","Desconocido"],
  "Store downloads (aggregate estimate)":["הורדות מהחנות (אומדן מצטבר)","Descargas de la tienda (estimación agregada)"],
  "Name":["שם","Nombre"],"Member ID":["מזהה חבר","ID de miembro"],"Email":["דוא״ל","Correo"],"Watch":["שעון","Reloj"],"Vehicle":["רכב","Vehículo"],"Year":["שנה","Año"],
  "Registered":["נרשם","Registrado"],"Verified at":["מועד אימות","Fecha de verificación"],"Expires":["תפוגה","Caduca"],"Last contact":["קשר אחרון","Último contacto"],"Follow-up":["מעקב","Seguimiento"],
  "Source":["מקור","Origen"],"Notice version":["גרסת הודעה","Versión del aviso"],"Testing consent":["הסכמה לבדיקות","Consentimiento para pruebas"],"Updates consent":["הסכמה לעדכונים","Consentimiento para novedades"],
  "Yes":["כן","Sí"],"No":["לא","No"],"Open profile":["פתיחת פרופיל","Abrir perfil"],"No matches on this page":["אין התאמות בעמוד זה","Sin coincidencias en esta página"],
  "Consent, verification and contact history":["היסטוריית הסכמה, אימות וקשר","Historial de consentimiento, verificación y contacto"],"History is limited to 100 events":["עד 100 אירועים","Historial limitado a 100 eventos"],
  "Tester workflow":["ניהול בודקים","Gestión de participantes"],"Issue number":["מספר משימה","Número de incidencia"],"Record contact":["רישום קשר","Registrar contacto"],
  "Feedback":["משוב","Comentarios"],"Save tester changes":["שמירת שינויים","Guardar cambios"],"Withdraw testing consent":["משיכת הסכמה לבדיקות","Retirar consentimiento para pruebas"],
  "Withdraw updates consent":["משיכת הסכמה לעדכונים","Retirar consentimiento para novedades"],"Request deletion":["בקשת מחיקה","Solicitar eliminación"],
  "Deletion requested. Elevated confirmation is required.":["המחיקה התבקשה. נדרש אישור מורשה.","Eliminación solicitada. Se requiere confirmación privilegiada."],
  "Saved":["נשמר","Guardado"],"Request could not be completed.":["לא ניתן להשלים את הבקשה.","No se pudo completar la solicitud."],
  "Page":["עמוד","Página"],"Signups":["הרשמות","Registros"],"Consent changes":["שינויי הסכמה","Cambios de consentimiento"],
  "Partial results (500-record limit)":["תוצאות חלקיות (עד 500 רשומות)","Resultados parciales (límite de 500 registros)"],
  "prospective":["מועמד","Candidato"],"invited":["הוזמן","Invitado"],"testing":["בבדיקה","En pruebas"],"completed":["הושלם","Completado"],"closed":["סגור","Cerrado"],
  "consent":["הסכמה","Consentimiento"],"verified":["אימות","Verificación"],"tester":["בודק","Participante"],"updates":["עדכונים","Novedades"],
  "community_form":["טופס קהילה","Formulario comunitario"],"passed":["עבר","Aprobado"],"needs_review":["דורש בדיקה","Requiere revisión"],"blocked":["חסום","Bloqueado"],"contacted":["נוצר קשר","Contactado"],"feedback":["משוב","Comentarios"],"Vehicle and year":["רכב ושנה","Vehículo y año"]
};
let language = "en", csrf, roles = [], cursors = [null], nextCursor, page = 0, filter = {}, current;
const deletionRequests = new Map();
const tr = key => (language === "en" ? key : dictionary[key]?.[language === "he" ? 0 : 1] || key);
const text = (tag, content, className) => {
  const item = document.createElement(tag);
  item.textContent = content;
  if (className) item.className = className;
  return item;
};
const date = time => time ? new Intl.DateTimeFormat(language,{dateStyle:"medium"}).format(new Date(time * 1000)) : tr("Unknown");
const shown = value => value === null || value === undefined || value === "" ? tr("Unknown") : typeof value === "boolean" ? tr(value ? "Yes" : "No") : tr(value);
const statuses = ["prospective","invited","testing","completed","closed"];
function button(label, action) {
  const item = text("button",tr(label));
  item.type = "button";
  item.addEventListener("click", () => run(action, true));
  return item;
}
async function request(path, payload = {}) {
  if (!["localhost", "127.0.0.1"].includes(location.hostname)) throw Error();
  const response = await fetch(path,{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json",...(csrf ? {"X-CSRF-Token":csrf} : {})},body:JSON.stringify(payload)});
  if (!response.ok) throw Error();
  return response.headers.get("Content-Type")?.startsWith("text/csv") ? response.blob() : response.json();
}
const act = (action, fields) => request("/admin/action",{action,...fields});
async function run(operation, detail = false) {
  const status = q(detail ? "detail-status" : "status");
  status.textContent = "";
  try { await operation(); } catch { status.textContent = tr("Request could not be completed."); }
}
function metric(label, value) {
  const card = text("div","","metric");
  card.append(text("span",tr(label)),text("strong",value));
  return card;
}
function chart(label, values) {
  const block = text("div","","chart");
  const list = text("ul","");
  for (const [key,count] of Object.entries(values)) {
    const item = text("li","");
    item.append(text("span",tr(key)),text("strong",count));
    list.append(item);
  }
  block.append(text("h3",tr(label)),list);
  return block;
}
async function analytics() {
  const data = await act("analytics");
  q("metrics").replaceChildren(metric("Verified",data.verified),metric("Pending",data.pending),metric("Testers",data.testers),
    metric("Consent changes",data.changes),metric("Store downloads (aggregate estimate)",shown(data.store_downloads)));
  const names = {country:"Country",language:"Language",watch:"Watch",vehicle:"Vehicle",year:"Year",vehicle_year:"Vehicle and year"};
  q("charts").replaceChildren(chart("Signups",data.signups),chart("Testing consent",{yes:data.consents.testing}),
    chart("Updates consent",{yes:data.consents.updates}),
    ...Object.entries(data.distribution).map(([key,values]) => chart(names[key],values)));
  if(data.partial) q("charts").prepend(text("p",tr("Partial results (500-record limit)")));
}
async function directory() {
  const data = await act("directory",{filters:filter,options:cursors[page] ? {cursor:cursors[page]} : {}});
  nextCursor = data.next;
  q("page").textContent = tr("Page") + " " + (page + 1);
  q("previous").disabled = page === 0;
  q("next").disabled = !nextCursor;
  q("directory-rows").replaceChildren(...data.rows.map(row => {
    const member = text("article","","member");
    const name = text("h3",shown(row.name));
    const open = button("Open profile", () => profile(row.id));
    open.setAttribute("aria-label",tr("Open profile") + " · " + shown(row.name));
    member.append(name,text("p",[row.email_masked,shown(row.country),shown(row.language)].join(" · "),"meta"),
      text("p",[shown(row.watch),shown(row.vehicle),shown(row.year)].join(" · ")),
      text("p",[tr(row.verified ? "Verified" : "Pending"),shown(row.status),date(row.created)].join(" · "),"meta"),
      text("p",tr("Last contact") + " · " + date(row.last_contact),"meta"),
      text("p",tr("Testing consent") + " · " + shown(row.consents.testing.on) + "  |  " + tr("Updates consent") + " · " + shown(row.consents.updates.on),"meta"),
      text("p",tr("Source") + " · " + shown(row.source) + "  |  " + row.id.slice(0,12),"meta"),open);
    return member;
  }));
  if (!data.rows.length) q("directory-rows").append(text("p",tr("No matches on this page")));
}
function labeled(label, input) {
  const wrapper = text("label",tr(label));
  wrapper.append(input);
  return wrapper;
}
function select(name, values, currentValue) {
  const field = text("select","");
  field.name = name;
  for (const value of values) {
    const option = text("option",value ? shown(value) : tr("Unknown"));
    option.value = value;
    option.selected = value === currentValue;
    field.append(option);
  }
  return field;
}
function field(name, type, value = "") {
  const node = text("input","");
  Object.assign(node,{name,type,value});
  return node;
}
async function profile(id) {
  const {profile: row, history, history_partial: partial} = await act("detail",{target:id});
  current = id;
  const details = text("dl","","details");
  const fields = [["Name",row.name],["Member ID",row.id],["Email",row.email_masked],["Country",row.country],
    ["Language",row.language],["Watch",row.watch],["Vehicle",row.vehicle],["Year",row.year],["Tester status",row.status],
    ["Verification",row.verified],["Source",row.source],["Registered",date(row.created)],["Verified at",date(row.verified_at)],
    ["Last contact",date(row.last_contact)],["Follow-up",date(row.follow_up)],["Expires",date(row.expires)],["Notice version",row.notice],
    ["Testing consent",row.consents.testing.on],["Updates consent",row.consents.updates.on]];
  for(const [key,value] of fields) {
    const item = text("div","");
    item.append(text("dt",tr(key)),text("dd",shown(value)));
    details.append(item);
  }
  const events = text("ul","","history");
  for (const event of history) events.append(text("li",
    [date(event.at),shown(event.kind),event.purpose && shown(event.purpose),event.on !== undefined && shown(event.on),
      event.notice,event.event && shown(event.event),event.feedback && shown(event.feedback),event.issue && "#" + event.issue].filter(Boolean).join(" · ")));
  const body = q("detail-body");
  body.replaceChildren(details,text("h3",tr("Consent, verification and contact history")),events);
  if (partial) body.append(text("p",tr("History is limited to 100 events")));
  const editor = text("form","","editor");
  editor.method = "dialog";
  const dateValue = row.follow_up ? new Date(row.follow_up * 1000).toISOString().slice(0,10) : "";
  const contact = field("contact","checkbox");
  const save = text("button",tr("Save tester changes"),"primary");
  editor.append(labeled("Tester status",select("status",statuses,row.status)),labeled("Follow-up",field("follow_up","date",dateValue)),
    labeled("Issue number",field("issue","number")),labeled("Feedback",select("feedback",["","passed","needs_review","blocked"],"")),
    labeled("Record contact",contact),save);
  editor.addEventListener("submit",event => {
    event.preventDefault();
    void run(async () => {
      const data = new FormData(editor);
      const options = {status:data.get("status"),follow_up:data.get("follow_up") ? Date.parse(data.get("follow_up")) / 1000 : null};
      if (data.get("issue")) options.issue = Number(data.get("issue"));
      if (data.get("feedback")) options.feedback = data.get("feedback");
      if (contact.checked) options.event = "contacted";
      await act("workflow",{target:id,purpose:"testing",options});
      await profile(id);
      q("detail-status").textContent = tr("Saved");
    },true);
  });
  const controls = text("div","","controls");
  for(const consent of ["testing","updates"]) controls.append(button(consent === "testing" ? "Withdraw testing consent" : "Withdraw updates consent", async () => {
    await act("withdraw",{target:id,purpose:"privacy_request",options:{consent}});
    await profile(id);
    q("detail-status").textContent = tr("Saved");
  }));
  controls.append(button("Request deletion", async () => {
    const data = await act("delete_request",{target:id,purpose:"privacy_request"});
    deletionRequests.set(id,data.confirmation);
    await profile(id);
    q("detail-status").textContent = tr("Deletion requested. Elevated confirmation is required.");
  }));
  if (roles.includes("superadmin")) {
    controls.append(button("Reveal email",async () => {
      const value = await act("reveal",{target:id,purpose:"support"});
      q("detail-status").textContent = value.email;
    }));
    if (deletionRequests.has(id)) controls.append(button("Confirm deletion",async () => {
      if (!confirm(tr("Confirm deletion of this synthetic profile?"))) return;
      await act("delete_confirm",{target:id,purpose:"privacy_request",options:{confirmation:deletionRequests.get(id)}});
      deletionRequests.delete(id);
      q("detail").close();
      await refresh();
      q("status").textContent = tr("Profile deleted");
    }));
    const correction = text("details","");
    const correctionForm = text("form","","editor");
    correctionForm.method = "dialog";
    const choices = [["name","Name","text"],["country","Country","text"],["language","Language","text"],
      ["watch","Watch","text"],["vehicle","Vehicle","text"],["year","Year","number"]];
    for(const [name,label,type] of choices) correctionForm.append(labeled(label,field(name,type,row[name] || "")));
    correctionForm.append(text("button",tr("Save profile")));
    correctionForm.addEventListener("submit",event => {
      event.preventDefault();
      void run(async () => {
        const fields = Object.fromEntries(new FormData(correctionForm));
        fields.year = Number(fields.year);
        await act("correct",{target:id,purpose:"support",options:{fields}});
        await profile(id);
        q("detail-status").textContent = tr("Saved");
      },true);
    });
    correction.append(text("summary",tr("Correct profile")),correctionForm);
    body.append(correction);
  }
  body.append(text("h3",tr("Tester workflow")),editor,controls);
  if (!q("detail").open) q("detail").showModal();
  q("detail-heading").focus();
}
async function refresh() {
  if (!csrf) return;
  q("analytics").hidden = !roles.some(role => ["superadmin","analyst"].includes(role));
  q("directory").hidden = !roles.some(role => ["superadmin","manager"].includes(role));
  q("export").hidden = !roles.includes("superadmin");
  if (!q("analytics").hidden) await analytics();
  if (!q("directory").hidden) await directory();
}
q("login").addEventListener("click",() => run(async () => {
  ({csrf,roles} = await request("/admin/session"));
  await refresh();
  q("welcome").hidden = true;
  q("console").hidden = false;
  q("logout").hidden = false;
  q("overview").focus();
}));
function clear() {
  csrf = current = nextCursor = undefined;
  roles = []; filter = {}; page = 0; cursors = [null];
  q("filters").reset();
  q("detail").close();
  for(const id of ["directory-rows","detail-body","metrics","charts"]) q(id).replaceChildren();
  deletionRequests.clear();
  q("console").hidden = q("logout").hidden = true;
  q("welcome").hidden = false;
  q("login").focus();
}
q("logout").addEventListener("click",() => run(async () => {
  try { await request("/admin/logout"); } finally { clear(); }
}));
q("detail").addEventListener("close",() => {
  current = undefined;
  q("detail-status").textContent = "";
  q("detail-body").replaceChildren();
  void run(refresh);
});
q("export").addEventListener("click", () => run(async () => {
  const csv = await act("export",{purpose:"reporting"});
  const url = URL.createObjectURL(csv);
  const link = document.createElement("a");
  link.href = url;
  link.download = "restricted-synthetic-export.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}));
q("filters").addEventListener("submit",event => {
  event.preventDefault();
  filter = Object.fromEntries([...new FormData(q("filters"))].filter(([,value]) => value.trim()));
  if (filter.country) filter.country = filter.country.toUpperCase();
  page = 0; cursors = [null];
  void run(directory);
});
q("next").addEventListener("click",() => {if(nextCursor) {cursors[++page] = nextCursor; void run(directory);}});
q("previous").addEventListener("click",() => {if(page) {page--; void run(directory);}});
function translate() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === "he" ? "rtl" : "ltr";
  for (const item of document.querySelectorAll("[data-copy]")) item.textContent = tr(item.dataset.copy);
  const selected = q("statuses").value;
  q("statuses").replaceChildren(...select("status",["",...statuses],selected).children);
  q("statuses").options[0].textContent = tr("All");
}
q("locale").addEventListener("change", () => {
  language = q("locale").value;
  translate();
  void run(async () => {await refresh(); if(current) await profile(current);});
});
translate();
