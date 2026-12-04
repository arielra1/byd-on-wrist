"use strict";
const spanish = document.documentElement.lang === "es";
const words = (en, es) => spanish ? es : en;
let session = null;
async function request(path, data = {}, token = null) {
  const response = await fetch(path, {
    method: "POST",
    headers: {"Content-Type": "application/json", ...(token ? {Authorization: "Bearer " + token} : {})},
    body: JSON.stringify(data),
    credentials: "omit",
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}
function form(id, callback) {
  document.querySelector("#" + id).addEventListener("submit", async event => {
    event.preventDefault();
    const status = document.querySelector("#" + id + "-status");
    if (!["localhost", "127.0.0.1"].includes(location.hostname)) {
      status.textContent = words("This preview only runs on a local test server.", "Esta vista previa solo funciona en un servidor local de pruebas.");
      return;
    }
    const button = event.submitter;
    if (button) button.disabled = true;
    try {
      status.textContent = await callback(Object.fromEntries(new FormData(event.currentTarget)), button?.value);
    } catch (error) {
      status.textContent = error.message === "429"
        ? words("Too many requests. Try again later.", "Demasiadas solicitudes. Inténtalo más tarde.")
        : words("Request could not be completed. Check your data or code.", "No se pudo completar. Revisa los datos o el código.");
    } finally {
      if (button) button.disabled = false;
    }
  });
}
const accepted = words("Request received. Check the local mock inbox.", "Solicitud recibida. Revisa el buzón de prueba local.");
form("register", async data => {
  await request("/api/register", {...data, year: Number(data.year), testing: data.testing === "on", updates: data.updates === "on"});
  return accepted;
});
form("request", async data => {
  await request("/api/manage/request", data);
  return accepted;
});
form("verify", async (data, kind) => {
  const result = await request("/api/exchange", {...data, kind: kind || "verify"});
  session = result.session;
  return session ? words("Management session opened for 10 minutes.", "Sesión de gestión iniciada por 10 minutos.")
    : words("Email verified.", "Correo verificado.");
});
form("manage", async (data, action) => {
  await request("/api/manage", {action, purpose: action === "delete" ? data.confirmation : data.purpose}, session);
  if (action === "delete") {
    session = null;
    document.getElementById("manage").reset();
    return words("Registration deleted.", "Registro eliminado.");
  }
  return action === "reauth" ? accepted : words("Consent withdrawn.", "Consentimiento retirado.");
});
document.getElementById("inbox").addEventListener("click", async () => {
  const list = document.getElementById("messages");
  if (!["localhost", "127.0.0.1"].includes(location.hostname)) {
    list.textContent = words("Local preview only.", "Solo para vista previa local.");
    return;
  }
  try {
    const data = await request("/api/local/inbox");
    list.replaceChildren(...data.messages.map(({kind, code}) => {
      const item = document.createElement("li");
      const labels = {verify: words("Verification", "Verificación"), manage: words("Management", "Gestión"),
        delete: words("Deletion", "Eliminación")};
      item.textContent = labels[kind] + " · " + code;
      return item;
    }));
  } catch {
    list.textContent = words("Mock inbox unavailable.", "El buzón de prueba no está disponible.");
  }
});
