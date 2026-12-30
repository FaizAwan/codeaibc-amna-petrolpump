/* app.js — generic CRUD engine: every module screen comes from its config. */
let state = { mod: null, page: 1, q: "", filter: "", sort: "", dir: "desc" };

function route() {
  const hash = location.hash || "#/dashboard";
  const parts = hash.slice(2).split("/");
  closeModal();
  if (parts[0] === "m" && MOD[parts[1]]) return renderModule(parts[1]);
  if (parts[0] === "dashboard") return Views.dashboard();
  if (parts[0] === "reports") return Views.reports();
  if (parts[0] === "settings") return Views.settings();
  if (parts[0] === "superadmin") return Views.superadmin();
  return Views.dashboard();
}

function buildSidebar() {
  const sb = document.getElementById("sidebar");
  sb.textContent = "";
  GROUPS.forEach(g => {
    const mods = MODULES.filter(m => m.group === g);
    const link = m => el("a", { href: "#/m/" + m.id,
      class: state.mod === m.id ? "active" : "" }, m.name);
    sb.append(el("div", { class: "group" }, el("h3", {}, g), ...mods.map(link)));
  });
  sb.append(el("div", { class: "group" }, el("h3", {}, "Tools"),
    el("a", { href: "#/dashboard", class: state.mod ? "" : "active" }, "Dashboard"),
    el("a", { href: "#/reports" }, "Printable reports"),
    el("a", { href: "#/settings" }, "Backup and settings"),
    el("a", { href: "#/superadmin" }, "Super admin panel")));
}

function renderModule(modId) {
  state = { mod: modId, page: 1, q: "", filter: "", sort: "", dir: "desc" };
  buildSidebar();
  drawList();
}

function filteredRows(mod) {
  let rows = DB.list(mod.id);
  if (mod.id === "audit_log") rows = DB.audit();
  const q = state.q.toLowerCase();
  if (q) rows = rows.filter(r => mod.fields.some(f => String(r[f.k] || "").toLowerCase().includes(q)));
  const sf = mod.fields.find(f => f.k === "status" || f.k === "read");
  if (state.filter && sf) rows = rows.filter(r => String(r[sf.k]) === state.filter);
  if (state.sort) {
    const k = state.sort;
    rows = [...rows].sort((a, b) => {
      const x = a[k], y = b[k];
      if (typeof x === "number" && typeof y === "number") return state.dir === "asc" ? x - y : y - x;
      return state.dir === "asc" ? String(x).localeCompare(String(y)) : String(y).localeCompare(String(x));
    });
  }
  return rows;
}

function cellText(mod, f, r) {
  const v = r[f.k];
  if (v === "" || v == null) return "";
  if (f.t === "money") return fmtMoney(v);
  if (f.t === "number") return fmtNum(v);
  if (f.t === "ref") return refLabel(f.ref, v);
  if (f.k === "at") return new Date(v).toLocaleString();
  if (f.k === "status") return v;
  return String(v);
}
function statusBadge(v) {
  const cls = v === "active" || v === "yes" || v === "working" || v === "open" ? "ok"
    : v === "reversed" || v === "cancelled" || v === "past due" || v === "under repair" ? "err"
    : v === "closed" || v === "read" ? "mut" : "warn";
  return el("span", { class: "badge " + cls }, v);
}

function drawList() {
  const mod = MOD[state.mod];
  const main = document.getElementById("main");
  main.textContent = "";
  const cols = mod.fields.slice(0, 6);
  const rows = filteredRows(mod);
  const per = 10;
  const pages = Math.max(1, Math.ceil(rows.length / per));
  if (state.page > pages) state.page = pages;
  const slice = rows.slice((state.page - 1) * per, state.page * per);

  const filterField = mod.fields.find(f => f.k === "status" || f.k === "read");
  const filterSel = filterField && el("select", { "aria-label": "Filter by status", onchange: e => { state.filter = e.target.value; state.page = 1; drawList(); } },
    el("option", { value: "", text: "All statuses" }),
    filterField.opts.map(o => el("option", { value: o, text: o })));

  const table = el("table", {},
    el("thead", {}, el("tr", {}, ...cols.map(f =>
      el("th", { onclick: () => {
        if (state.sort === f.k) state.dir = state.dir === "asc" ? "desc" : "asc";
        else { state.sort = f.k; state.dir = "asc"; }
        drawList();
      } }, labelFor(mod, f.k), state.sort === f.k ? (state.dir === "asc" ? " ▲" : " ▼") : "")),
      el("th", { class: "no-print" }, "Actions"))),
    el("tbody", {}, ...slice.map(r => el("tr", {},
      ...cols.map(f => el("td", { class: f.t === "textarea" ? "wrap" : "" },
        f.k === "status" || f.k === "read" ? statusBadge(r[f.k]) : cellText(mod, f, r))),
      el("td", { class: "no-print" },
        el("button", { class: "btn btn-sm btn-ghost", onclick: () => openDetail(mod, r) }, "View"),
        " ",
        mod.readOnly ? "" : el("button", { class: "btn btn-sm btn-ghost", onclick: () => openForm(mod, r.id) }, "Edit"),
        " ",
        mod.readOnly ? "" : el("button", { class: "btn btn-sm btn-danger", onclick: () => confirmRemove(mod, r) }, mod.soft ? "Reverse" : "Delete"))))));

  main.append(
    el("div", { class: "page-head" },
      el("h1", {}, mod.name),
      el("span", { class: "spacer" }),
      mod.readOnly ? el("span", { class: "badge mut", text: "read only, written automatically" }) : null,
      el("button", { class: "btn btn-primary no-print", onclick: () => openForm(mod) }, "+ New " + mod.name.replace(/s$/, ""))),
    el("div", { class: "toolbar no-print" },
      el("input", { type: "search", placeholder: "Search…", value: state.q, "aria-label": "Search",
        oninput: e => { state.q = e.target.value; state.page = 1; drawList(); } }),
      filterSel || ""),
    rows.length === 0
      ? el("div", { class: "card empty" }, "Nothing here yet. Use the button above to add the first record.")
      : el("div", { class: "table-wrap" }, table,
          el("div", { class: "pager no-print" },
            el("button", { class: "btn btn-sm", disabled: state.page <= 1 ? "" : null,
              onclick: () => { state.page--; drawList(); } }, "Prev"),
            el("span", {}, "Page " + state.page + " of " + pages + " (" + rows.length + " records)"),
            el("button", { class: "btn btn-sm", disabled: state.page >= pages ? "" : null,
              onclick: () => { state.page++; drawList(); } }, "Next"))));
}

/* ---- create / update form ---- */
function openForm(mod, id) {
  const rec = id ? DB.get(mod.id, id) : {};
  const form = el("form", { class: "form-grid" });
  mod.fields.forEach(f => {
    if (f.k === "status" || f.k === "reason") return; // managed by the engine
    const wrap = el("div", { class: "field" });
    const input = f.t === "textarea"
      ? el("textarea", { id: "f_" + f.k })
      : f.t === "select"
        ? el("select", { id: "f_" + f.k }, f.opts.map(o => el("option", { value: o, text: o })))
        : f.t === "ref"
          ? el("select", { id: "f_" + f.k },
              el("option", { value: "", text: "Choose…" }),
              DB.list(f.ref).map(r => el("option", { value: r.id,
                text: r.name || r.code || r.title || r.key || "#" + r.id })))
          : el("input", { id: "f_" + f.k, type: f.t === "money" || f.t === "number" ? "number"
              : f.t === "date" ? "date" : f.t === "datetime" ? "datetime-local" : "text",
              step: f.t === "money" ? "0.01" : null });
    wrap.append(el("label", { for: "f_" + f.k }, f.l + (f.req ? " *" : "")), input,
      el("span", { class: "err-msg", hidden: "" }));
    if (rec[f.k] != null) input.value = rec[f.k];
    if (f.calc) input.addEventListener("input", () => recalc(form, mod));
    form.append(wrap);
  });
  form.addEventListener("submit", e => { e.preventDefault(); saveForm(mod, id, form); });
  openModal((id ? "Edit " : "New ") + mod.name.replace(/s$/, ""), form, [
    el("button", { class: "btn btn-ghost", type: "button", onclick: closeModal }, "Cancel"),
    el("button", { class: "btn btn-primary", type: "submit" }, id ? "Save changes" : "Create record")
  ]);
}
function recalc(form, mod) {
  const val = k => { const i = form.querySelector("#f_" + k); return i ? Number(i.value) || 0 : 0; };
  mod.fields.filter(f => f.calc).forEach(f => {
    const out = form.querySelector("#f_" + f.k);
    if (out) { out.value = f.calc.split(/[\s*+\-\/()]+/).filter(x => x && mod.fields.some(g => g.k === x))
      .reduce((acc, k) => acc.replace(k, val(k)), f.calc);
      try { out.value = Function('"use strict";return (' +
        f.calc.replace(/[a-z_]+/g, m => mod.fields.some(g => g.k === m) ? val(m) : m) + ')')(); } catch (e) {}
      out.value = Math.round((Number(out.value) || 0) * 100) / 100; }
  });
}
function saveForm(mod, id, form) {
  const obj = {};
  let ok = true;
  mod.fields.forEach(f => {
    if (f.k === "status" || f.k === "reason") return;
    const input = form.querySelector("#f_" + f.k);
    const err = input.closest(".field").querySelector(".err-msg");
    let v = input.value.trim();
    let bad = "";
    if (f.req && !v) bad = "This field is required.";
    else if ((f.t === "number" || f.t === "money") && v !== "" && (isNaN(v) || Number(v) < 0)) bad = "Enter a valid non-negative number.";
    if (bad) { ok = false; input.closest(".field").classList.add("invalid"); err.textContent = bad; err.hidden = false; }
    else { input.closest(".field").classList.remove("invalid"); err.hidden = true; }
    obj[f.k] = (f.t === "number" || f.t === "money") && v !== "" ? Number(v) : v;
    if (f.t === "ref") obj[f.k] = v ? Number(v) : "";
  });
  if (!ok) { toast("Please fix the errors in the form.", "err"); return; }
  if (id) { DB.update(mod.id, id, obj); toast("Record updated successfully."); }
  else { obj.status = obj.status || "active"; DB.create(mod.id, obj); toast("Record created successfully."); }
  closeModal();
  drawList();
}

/* ---- detail view ---- */
function openDetail(mod, r) {
  const list = el("ul", { class: "detail-list" },
    ...mod.fields.map(f => el("li", {},
      el("span", { class: "k" }, f.l),
      el("span", {}, f.k === "status" || f.k === "read" ? [statusBadge(r[f.k])] : cellText(mod, f, r) || "—")),
    el("li", {}, el("span", { class: "k" }, "Created"),
      el("span", {}, r.created_at ? new Date(r.created_at).toLocaleString() : "—"))));
  openModal(mod.name + " — detail", list, [
    el("button", { class: "btn", onclick: closeModal }, "Close"),
    mod.readOnly ? null : el("button", { class: "btn btn-primary", onclick: () => openForm(mod, r.id) }, "Edit")
  ].filter(Boolean));
}

/* ---- delete / reverse with confirm ---- */
function confirmRemove(mod, r) {
  const label = r.name || r.code || r.title || "#" + r.id;
  if (!mod.soft) {
    const body = el("div", {}, el("p", {}, "Delete \"" + label + "\"? This cannot be undone."));
    openModal("Confirm delete", body, [
      el("button", { class: "btn btn-ghost", onclick: closeModal }, "Cancel"),
      el("button", { class: "btn btn-danger", onclick: () => {
        DB.remove(mod.id, r.id); closeModal(); toast("Record deleted."); drawList();
      } }, "Yes, delete")
    ]);
    return;
  }
  if (mod.readOnly) { toast("The audit log is read only.", "err"); return; }
  const form = el("form", {},
    el("div", { class: "field" },
      el("label", { for: "rev_reason" }, "Reason for reversal *"),
      el("textarea", { id: "rev_reason", required: "" })),
    el("p", { class: "demo-note" }, "Records are never erased. They are marked reversed and stay in the history."));
  form.addEventListener("submit", e => {
    e.preventDefault();
    const reason = form.querySelector("#rev_reason").value.trim();
    if (!reason) { toast("A reason is required.", "err"); return; }
    DB.reverse(mod.id, r.id, reason);
    closeModal(); toast("Record reversed with reason."); drawList();
  });
  openModal("Reverse \"" + label + "\"", form, [
    el("button", { class: "btn btn-ghost", type: "button", onclick: closeModal }, "Cancel"),
    el("button", { class: "btn btn-danger", type: "submit" }, "Reverse record")
  ]);
}

document.addEventListener("DOMContentLoaded", () => {
  requireSession();
  seedIfEmpty();
  window.addEventListener("hashchange", route);
  document.getElementById("navToggle").addEventListener("click", () =>
    document.getElementById("sidebar").classList.toggle("open"));
  const s = Session.get();
  document.getElementById("userName").textContent = s.name + " (" + s.role + ")";
  document.getElementById("logoutBtn").addEventListener("click", () => { Session.clear(); location.href = "login.html"; });
  route();
});