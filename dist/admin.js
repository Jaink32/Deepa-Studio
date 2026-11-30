import { filterEnquiries } from "./admin-filter.js";
const apiUrl = "https://script.google.com/macros/s/AKfycbzxv6AlpOHwBG2hmSJWgix_HjQtpV9yjW2ZT9SU0ri5snG_LelhdbmZT-3mbAc7naybIA/exec";
const statuses = ["New", "Contacted", "Confirmed", "Completed", "Cancelled"];
const tokenKey = "deepa-admin-session", tbody = document.querySelector("#enquiry-rows"), feedback = document.querySelector("#dashboard-feedback"), dialog = document.querySelector("#enquiry-dialog"), form = document.querySelector("#enquiry-form"), photoFileInput = form.elements.namedItem("photoFile"), photoUrlInput = form.elements.namedItem("photoUrl"), clearPhotoInput = form.elements.namedItem("clearPhoto"), photoPreview = document.querySelector("#photo-preview"), photoPreviewFallback = document.querySelector("#photo-preview-fallback");
let records = [];
let busy = false;
let previewObjectUrl = "";
function newToken() { return crypto.randomUUID().replace(/-/g, ""); }
function poll(id) {  const w = window; w.DeepaStudioEnquiryCallbacks ?? (w.DeepaStudioEnquiryCallbacks = {}); const key = `cb_${id}`; return new Promise((resolve, reject) => { let script = null, done = false, timer = 0; const clean = () => { done = true; clearTimeout(timer); script?.remove(); delete w.DeepaStudioEnquiryCallbacks?.[key]; }; const timeout = window.setTimeout(() => { clean(); reject(Error("Request timed out.")); }, 30000); w.DeepaStudioEnquiryCallbacks[key] = (r) => { script?.remove(); script = null; if (r.pending) {
    timer = window.setTimeout(load, 350);
    return;
} clean(); resolve(r); }; const load = () => { if (done)
    return; script = document.createElement("script"); script.src = `${apiUrl}?requestToken=${id}&callback=DeepaStudioEnquiryCallbacks.${key}&t=${Date.now()}`; script.onerror = () => { script?.remove(); script = null; timer = window.setTimeout(load, 500); }; document.head.append(script); }; load(); }); }
async function api(action, data = {}) { const requestToken = newToken(), answer = poll(requestToken); void fetch(apiUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ action, requestToken, ...data }) }).catch(() => undefined); return answer; }
function message(text, error = false) { feedback.textContent = text; feedback.style.color = error ? "#a34740" : "#39734b"; }
function showPhotoPreview(url, temporary = false) { if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = "";
} photoPreview.hidden = true; photoPreviewFallback.hidden = true; if (!url)
    return; if (temporary)
    previewObjectUrl = url; photoPreview.onload = () => { photoPreview.hidden = false; photoPreviewFallback.hidden = true; }; photoPreview.onerror = () => { photoPreview.hidden = true; photoPreviewFallback.hidden = false; }; photoPreview.src = url; }
function readPhotoBase64(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => { const result = typeof reader.result === "string" ? reader.result : "", comma = result.indexOf(","); if (comma < 0)
    reject(new Error("Unable to read image"));
else
    resolve(result.slice(comma + 1)); }; reader.onerror = () => reject(new Error("Unable to read image")); reader.readAsDataURL(file); }); }
function filtered() { return filterEnquiries(records, { query: document.querySelector("#search-input").value, entryType: document.querySelector("#entry-type-filter").value, status: document.querySelector("#status-filter").value, occasion: document.querySelector("#occasion-filter").value, eventDate: document.querySelector("#event-filter").value, from: document.querySelector("#from-filter").value, to: document.querySelector("#to-filter").value }); }
function td(text) { const e = document.createElement("td"); e.textContent = text; return e; }
function render() { tbody.replaceChildren(); const list = filtered(); document.querySelector("#enquiry-count")?.replaceChildren(document.createTextNode(String(list.length))); document.querySelector("#empty-state").hidden = list.length > 0; list.forEach(r => { const tr = document.createElement("tr"); [r.enquiryId, new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(r.timestamp)), r.name, r.phone, r.occasion, r.eventDate || "—", r.details || "—"].forEach(v => tr.append(td(v))); const photo = td(""); if (r.photoUrl) {
    const thumbnailLink = document.createElement("a");
    thumbnailLink.className = "photo-thumb-link";
    thumbnailLink.href = r.photoUrl;
    thumbnailLink.target = "_blank";
    thumbnailLink.rel = "noopener noreferrer";
    thumbnailLink.setAttribute("aria-label", "Open reference image");
    const img = document.createElement("img");
    img.className = "photo-thumb";
    img.src = r.photoUrl;
    img.alt = "";
    img.loading = "lazy";
    img.onerror = () => { thumbnailLink.hidden = true; };
    thumbnailLink.append(img);
    photo.append(thumbnailLink);
    const urlLink = document.createElement("a");
    urlLink.className = "photo-url";
    urlLink.href = r.photoUrl;
    urlLink.target = "_blank";
    urlLink.rel = "noopener noreferrer";
    urlLink.textContent = r.photoUrl;
    photo.append(urlLink);
}
else
    photo.textContent = "No image"; tr.append(photo); const duplicate = r.status.trim().toLowerCase() === "duplicate"; const statusCell = td(""); if (duplicate) {
    const badge = document.createElement("span");
    badge.className = "status-pill status-Duplicate";
    badge.textContent = "Duplicate";
    statusCell.append(badge);
}
else {
    const select = document.createElement("select");
    select.className = "status-select";
    statuses.forEach(s => { const o = document.createElement("option"); o.textContent = s; o.value = s; o.selected = r.status === s; select.append(o); });
    select.onchange = async () => { select.disabled = true; try {
        const x = await api("adminUpdateStatus", { adminToken: sessionStorage.getItem(tokenKey), enquiryId: r.enquiryId, status: select.value });
        if (!x.success)
            throw Error(x.message || "Status update failed");
        r.status = select.value;
        message("Status updated.");
    }
    catch (e) {
        select.value = r.status;
        message(String(e), true);
    }
    finally {
        select.disabled = false;
    } };
    statusCell.append(select);
} tr.append(statusCell); const actions = td(""); actions.className = "actions"; if (duplicate) {
    actions.textContent = "Read only";
    actions.setAttribute("aria-label", "Duplicate enquiry; read only");
}
else {
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => openForm(r);
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "delete-action";
    del.onclick = () => void remove(r);
    actions.append(edit, del);
} tr.append(actions); tbody.append(tr); }); }
async function load() { if (busy)
    return; busy = true; message("Loading enquiries…"); try {
    const x = await api("adminList", { adminToken: sessionStorage.getItem(tokenKey) });
    if (!x.success || !x.enquiries)
        throw Error(x.message || "Could not load enquiries");
    records = x.enquiries.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp) || a.enquiryId.localeCompare(b.enquiryId));
    const occ = document.querySelector("#occasion-filter"), chosen = occ.value;
    occ.replaceChildren(new Option("All occasions", ""), ...Array.from(new Set(records.map(r => r.occasion))).sort().map(o => new Option(o, o)));
    occ.value = chosen;
    render();
    message(`${records.length} enquiries loaded.`);
}
catch (e) {
    message(String(e), true);
}
finally {
    busy = false;
} }
function openForm(r) { form.reset(); form.elements.namedItem("enquiryId").value = r?.enquiryId || ""; for (const key of ["name", "phone", "occasion", "eventDate", "details", "photoUrl", "status"]) {
    const el = form.elements.namedItem(key);
    el.value = r?.[key] || (key === "status" ? "New" : "");
} clearPhotoInput.checked = false; photoFileInput.value = ""; showPhotoPreview(r?.photoUrl || ""); document.querySelector("#dialog-title").textContent = r ? `Edit ${r.enquiryId}` : "New Enquiry"; dialog.showModal(); }
async function remove(r) { if (!confirm(`Permanently delete ${r.enquiryId} from the sheet?`))
    return; try {
    const x = await api("adminDelete", { adminToken: sessionStorage.getItem(tokenKey), enquiryId: r.enquiryId });
    if (!x.success)
        throw Error(x.message || "Delete failed");
    message(`${r.enquiryId} deleted.`);
    await load();
}
catch (e) {
    message(String(e), true);
} }
form.addEventListener("submit", async (e) => { e.preventDefault(); const button = form.querySelector('button[type="submit"]'); const formFeedback = document.querySelector("#form-feedback"); const file = photoFileInput.files?.[0]; const allowedPhotoTypes = new Set(["image/jpeg", "image/png", "image/webp"]); const typeByExtension = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }; const extensionType = file ? typeByExtension[file.name.split(".").pop()?.toLowerCase() || ""] || "" : ""; const photoType = file ? (file.type.toLowerCase() || extensionType) : ""; if (file && (file.size > 5 * 1024 * 1024 || !allowedPhotoTypes.has(photoType) || (file.type && file.type.toLowerCase() !== photoType))) {
    formFeedback.textContent = "Choose a JPEG, PNG or WebP image no larger than 5 MB.";
    return;
} button.disabled = true; formFeedback.textContent = "Saving enquiry…"; const d = new FormData(form), payload = Object.fromEntries(["enquiryId", "name", "phone", "occasion", "eventDate", "details", "photoUrl", "status"].map(k => [k, String(d.get(k) || "").trim()])); const editing = Boolean(payload.enquiryId); try {
    const photoBase64 = file ? await readPhotoBase64(file) : "";
    const x = await api(editing ? "adminEdit" : "adminCreate", { adminToken: sessionStorage.getItem(tokenKey), ...payload, photoBase64, photoType, clearPhoto: clearPhotoInput.checked });
    if (!x.success)
        throw Error(x.message || "Save failed");
    dialog.close();
    message(editing ? "Enquiry updated." : `Enquiry ${x.enquiryId} created.`);
    await load();
}
catch (err) {
    formFeedback.textContent = String(err);
}
finally {
    button.disabled = false;
} });
document.querySelector("#replace-image").addEventListener("click", () => photoFileInput.click());
dialog.addEventListener("close", () => showPhotoPreview(""));
document.querySelector("#clear-image").addEventListener("click", () => { clearPhotoInput.checked = true; photoFileInput.value = ""; photoUrlInput.value = ""; showPhotoPreview(""); document.querySelector("#form-feedback").textContent = "Image will be cleared when you save."; });
photoFileInput.addEventListener("change", () => { const file = photoFileInput.files?.[0]; if (!file)
    return; const allowed = new Set(["image/jpeg", "image/png", "image/webp"]); const extensions = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }; const extensionType = extensions[file.name.split(".").pop()?.toLowerCase() || ""] || ""; const mime = file.type.toLowerCase() || extensionType; if (file.size > 5 * 1024 * 1024 || !allowed.has(mime) || (file.type && file.type.toLowerCase() !== mime)) {
    photoFileInput.value = "";
    document.querySelector("#form-feedback").textContent = "Choose a JPEG, PNG or WebP image no larger than 5 MB.";
    return;
} clearPhotoInput.checked = false; document.querySelector("#form-feedback").textContent = ""; showPhotoPreview(URL.createObjectURL(file), true); });
photoUrlInput.addEventListener("input", () => { if (clearPhotoInput.checked)
    clearPhotoInput.checked = false; if (!photoFileInput.files?.length)
    showPhotoPreview(photoUrlInput.value.trim()); });
const login = document.querySelector("#admin-login");
login.onsubmit = async (e) => { e.preventDefault(); const b = login.querySelector("button"), p = document.querySelector("#admin-password"); b.disabled = true; try {
    const x = await api("adminLogin", { password: p.value });
    if (!x.success || !x.sessionToken)
        throw Error(x.message || "Login failed");
    sessionStorage.setItem(tokenKey, x.sessionToken);
    p.value = "";
    document.querySelector("#login-shell").hidden = true;
    document.querySelector("#crm-shell").hidden = false;
    await load();
}
catch (err) {
    document.querySelector("#login-feedback").textContent = String(err);
}
finally {
    b.disabled = false;
} };
document.querySelector("#new-enquiry").addEventListener("click", () => openForm());
document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
document.querySelector("#dialog-cancel").addEventListener("click", () => dialog.close());
document.querySelector("#refresh-button").addEventListener("click", () => void load());
document.querySelector("#logout-button").addEventListener("click", () => { sessionStorage.removeItem(tokenKey); location.reload(); });
document.querySelector("#clear-filters").addEventListener("click", () => { document.querySelectorAll(".filters input,.filters select").forEach(e => e.value = ""); document.querySelector("#entry-type-filter").value = "all"; render(); });
document.querySelectorAll(".filters input,.filters select").forEach(e => { e.addEventListener("input", render); e.addEventListener("change", render); });
if (sessionStorage.getItem(tokenKey)) {
    document.querySelector("#login-shell").hidden = true;
    document.querySelector("#crm-shell").hidden = false;
    void load();
}
