/* ui.js — small shared helpers: DOM builder, toasts, modals, formatting. */
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const k in attrs) {
    if (k === "class") n.className = attrs[k];
    else if (k === "text") n.textContent = attrs[k];
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), attrs[k]);
    else n.setAttribute(k, attrs[k]);
  }
  kids.flat().forEach(c => { if (c == null) return; n.append(c.nodeType ? c : document.createTextNode(c)); });
  return n;
}
function toast(msg, type = "ok") {
  const box = document.querySelector(".toasts");
  if (!box) return;
  const t = el("div", { class: "toast " + type, role: "status" }, msg);
  box.append(t);
  setTimeout(() => t.remove(), 3800);
}
function openModal(title, bodyNode, actions) {
  closeModal();
  const back = el("div", { class: "modal-back", onclick: e => { if (e.target === back) closeModal(); } },
    el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-label": title },
      el("h2", {}, title), bodyNode,
      el("div", { class: "row" }, ...actions)));
  document.body.append(back);
  const f = back.querySelector("input,select,textarea,button");
  if (f) f.focus();
}
function closeModal() { const m = document.querySelector(".modal-back"); if (m) m.remove(); }
function fmtMoney(v) {
  const n = Number(v) || 0;
  return "PKR " + n.toLocaleString("en-PK", { maximumFractionDigits: 0 });
}
function fmtNum(v) { return (Number(v) || 0).toLocaleString("en-PK"); }
function refLabel(modId, id) {
  const r = DB.get(modId, id);
  return r ? (r.name || r.code || r.title || r.key || "#" + r.id) : "(deleted)";
}
function labelFor(mod, k) {
  const f = mod.fields.find(x => x.k === k);
  return f ? f.l : k;
}
function download(filename, text) {
  const a = el("a", { href: URL.createObjectURL(new Blob([text], { type: "application/json" })), download: filename });
  document.body.append(a); a.click(); a.remove();
}