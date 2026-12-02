import { initCatalogLanguage } from "./catalog-language.js";
const language = initCatalogLanguage();
const endpoint = "https://script.google.com/macros/s/AKfycbzxv6AlpOHwBG2hmSJWgix_HjQtpV9yjW2ZT9SU0ri5snG_LelhdbmZT-3mbAc7naybIA/exec";
let design, variant = 0, image = 0;
const status = document.querySelector("#product-status");
const id = new URLSearchParams(location.search).get("id") || "";
const win = window;
win.DeepaStudioCatalogCallbacks ?? (win.DeepaStudioCatalogCallbacks = {});
const key = `cb_${crypto.randomUUID().replace(/-/g, "")}`;
function hideLoader() { const loader = document.querySelector("#page-loader"); loader?.classList.add("page-loader--leaving"); window.setTimeout(() => loader?.remove(), 500); }
function updateContactLinks() { if (!design)
    return; const page = location.href, msg = language.get() === "hi" ? `नमस्ते Deepa Studio, मुझे ${design.title} (${design.variants[variant]?.color} · ${design.variants[variant]?.style}) पसंद है। ${page}` : language.get() === "hinglish" ? `Namaste Deepa Studio, mujhe ${design.title} (${design.variants[variant]?.color} · ${design.variants[variant]?.style}) pasand hai. ${page}` : `Hello Deepa Studio, I am interested in ${design.title} (${design.variants[variant]?.color} · ${design.variants[variant]?.style}). ${page}`; document.querySelector("#product-whatsapp").href = `https://wa.me/919927214243?text=${encodeURIComponent(msg)}`; document.querySelector("#product-email").href = `mailto:jdeepa890@gmail.com?subject=${encodeURIComponent("Design enquiry: " + design.title)}&body=${encodeURIComponent(msg)}`; }
win.DeepaStudioCatalogCallbacks[key] = r => { delete win.DeepaStudioCatalogCallbacks?.[key]; design = r.designs?.find(d => d.designId === id); if (!r.success || !design) {
    status.textContent = language.t("unavailable");
    hideLoader();
    return;
} status.hidden = true; document.querySelector("#product-content").hidden = false; document.querySelector("#product-title").textContent = design.title; document.querySelector("#product-category").textContent = design.category; const list = document.querySelector("#product-bullets"); design.bullets.forEach(b => { const li = document.createElement("li"); li.textContent = b; list.append(li); }); const choices = document.querySelector("#variant-choices"); design.variants.forEach((v, i) => { const b = document.createElement("button"); b.className = "variant-choice"; b.textContent = `${v.color} · ${v.style}`; b.setAttribute("aria-pressed", String(i === 0)); b.onclick = () => { variant = i; image = 0; choices.querySelectorAll("button").forEach((x, j) => x.setAttribute("aria-pressed", String(i === j))); renderImages(); updateContactLinks(); }; choices.append(b); }); renderImages(); updateContactLinks(); hideLoader(); document.querySelector("#product-order").onclick = () => { sessionStorage.setItem("deepa-selected-design", `${design.title} — ${design.variants[variant]?.color} / ${design.variants[variant]?.style}`); location.href = "index.html#contact"; }; };
const script = document.createElement("script");
script.src = `${endpoint}?action=publicDesigns&callback=${encodeURIComponent(`DeepaStudioCatalogCallbacks.${key}`)}&t=${Date.now()}`;
script.onerror = () => { status.textContent = language.t("loadError"); hideLoader(); };
document.head.append(script);
window.setTimeout(() => { if (win.DeepaStudioCatalogCallbacks?.[key]) {
    delete win.DeepaStudioCatalogCallbacks[key];
    script.remove();
    status.textContent = language.t("loadError");
    hideLoader();
} }, 12000);
function renderImages() { if (!design)
    return; const v = design.variants[variant], main = document.querySelector("#main-image"), full = document.querySelector("#full-image"), thumbs = document.querySelector("#thumbnails"); const imgs = v?.images || []; if (!imgs.length) {
    status.hidden = false;
    status.textContent = language.t("checkBack");
    return;
} image = Math.min(image, imgs.length - 1); main.src = imgs[image].url; full.href = imgs[image].url; thumbs.replaceChildren(); imgs.forEach((item, i) => { const b = document.createElement("button"), im = document.createElement("img"); im.src = item.url; im.alt = `${v.color}, view ${i + 1}`; b.append(im); b.onclick = () => { image = i; renderImages(); }; thumbs.append(b); }); }
document.querySelector("#full-view").addEventListener("click", () => window.open(document.querySelector("#full-image").href, "_blank", "noopener"));
const modal = document.querySelector("#measure-modal");
document.querySelector("#measure-open").addEventListener("click", () => modal.showModal());
document.querySelector("#measure-close").addEventListener("click", () => modal.close());
