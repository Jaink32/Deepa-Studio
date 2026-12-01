import { initCatalogLanguage } from "./catalog-language.js";
const language = initCatalogLanguage();
const endpoint = "https://script.google.com/macros/s/AKfycbzxv6AlpOHwBG2hmSJWgix_HjQtpV9yjW2ZT9SU0ri5snG_LelhdbmZT-3mbAc7naybIA/exec";
const grid = document.querySelector("#catalog-grid"), count = document.querySelector("#result-count"), empty = document.querySelector("#catalog-empty"), occasion = document.querySelector("#occasion-filter"), style = document.querySelector("#style-filter"), color = document.querySelector("#color-filter");
let designs = [];
function paint() { const selected = designs.filter(d => (!occasion.value || d.category === occasion.value) && (!style.value || d.variants.some(v => v.style === style.value)) && (!color.value || d.variants.some(v => v.color === color.value))); if (document.querySelector("#sort-order").value === "title")
    selected.sort((a, b) => a.title.localeCompare(b.title));
else
    selected.sort((a, b) => Number(b.featured) - Number(a.featured)); grid.replaceChildren(); count.textContent = `${selected.length} design${selected.length === 1 ? "" : "s"}`; empty.hidden = selected.length > 0; selected.forEach(d => { const a = document.createElement("a"); a.className = "catalog-card"; a.href = `design.html?id=${encodeURIComponent(d.designId)}`; const first = d.variants[0], image = first?.images[0]?.url || "assets/hero-placeholder.svg", img = document.createElement("img"); img.src = image; img.alt = d.title; img.loading = "lazy"; const title = document.createElement("h2"); title.textContent = d.title; const detail = document.createElement("p"); detail.textContent = `${d.category} · ${first?.style || "Custom design"}${d.bullets[0] ? ` · ${d.bullets[0]}` : ""}`; const swatches = document.createElement("div"); swatches.className = "catalog-swatches"; const shown = new Set(); d.variants.forEach(v => { if (shown.has(v.color))
    return; shown.add(v.color); const dot = document.createElement("span"); dot.className = "catalog-swatch"; dot.title = `${v.color} · ${v.style}`; dot.style.setProperty("--swatch", v.color); swatches.append(dot); }); a.append(img, title, detail, swatches); grid.append(a); }); }
function fill(select, label, values) { const old = select.value; select.replaceChildren(new Option(label, ""), ...values.sort().map(v => new Option(v, v))); select.value = old; }
function hideLoader() { const loader = document.querySelector("#page-loader"); loader?.classList.add("page-loader--leaving"); window.setTimeout(() => loader?.remove(), 500); }
function error() { hideLoader(); count.textContent = language.t("catalogUnavailable"); grid.replaceChildren(); empty.textContent = language.t("checkBack"); empty.hidden = false; }
const w = window;
w.DeepaStudioCatalogCallbacks ?? (w.DeepaStudioCatalogCallbacks = {});
const key = `cb_${crypto.randomUUID().replace(/-/g, "")}`;
w.DeepaStudioCatalogCallbacks[key] = r => { delete w.DeepaStudioCatalogCallbacks?.[key]; if (!r.success) {
    error();
    return;
} designs = r.designs || []; fill(occasion, "All occasions", Array.from(new Set(designs.map(d => d.category)))); fill(style, "All styles", Array.from(new Set(designs.flatMap(d => d.variants.map(v => v.style))))); fill(color, "All colors", Array.from(new Set(designs.flatMap(d => d.variants.map(v => v.color))))); paint(); hideLoader(); };
const script = document.createElement("script");
script.src = `${endpoint}?action=publicDesigns&callback=${encodeURIComponent(`DeepaStudioCatalogCallbacks.${key}`)}&t=${Date.now()}`;
script.onerror = error;
document.head.append(script);
window.setTimeout(() => { script.remove(); if (w.DeepaStudioCatalogCallbacks?.[key]) {
    delete w.DeepaStudioCatalogCallbacks[key];
    error();
} }, 12000);
[occasion, style, color, document.querySelector("#sort-order")].forEach(el => { el.addEventListener("change", paint); });
document.querySelector("#clear-filters").addEventListener("click", () => { occasion.value = ""; style.value = ""; color.value = ""; paint(); });
