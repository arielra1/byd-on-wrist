"use strict";

// On static hosting, block submissions before reading form data.
const local = location.origin === "http://127.0.0.1:8865";
function connect(formId, statusId, buildRequest) {
    const form = document.getElementById(formId);
    const status = document.getElementById(statusId);
    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (!local) {
            status.textContent = "This prototype accepts submissions only on the local test server.";
            return;
        }
        const request = buildRequest(new FormData(form), event.submitter);
        if (!request) return;
        const [route, body, success] = request;
        const buttons = form.querySelectorAll("button");
        buttons.forEach(button => { button.disabled = true; });
        try {
            const response = await fetch("/api/" + route, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const result = await response.json();
            status.textContent = response.ok ? success(result) : result.message;
            if (response.ok) form.reset();
        } catch {
            status.textContent = "The local test server did not respond.";
        } finally {
            buttons.forEach(button => { button.disabled = false; });
        }
    });
}
connect("register", "register-status", fields => [
    "register", { ...Object.fromEntries(fields), year: Number(fields.get("year")),
        testing: fields.has("testing"), updates: fields.has("updates") },
    () => "Request accepted. If a new demo record was created, use the code in the local server terminal.",
]);
connect("verify", "verify-status", fields => [
    "verify", { code: fields.get("code") },
    result => "Verified. Save this local management code: " + result.management_code,
]);
connect("manage", "manage-status", (fields, button) => {
    const route = button?.value;
    if (route !== "delete" && route !== "unsubscribe") return null;
    if (route === "delete" && !confirm("Delete this synthetic registration?")) return null;
    const body = { code: fields.get("code") };
    if (route === "unsubscribe") body.purpose = fields.get("purpose");
    return [route, body, () => route === "delete" ? "Registration deleted." : "Consent withdrawn."];
});
