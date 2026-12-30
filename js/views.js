/* views.js — dashboard, reports, settings, super admin panel. */
const Views = (() => {

  function main() { return document.getElementById("main"); }

  function dashboard() {
    state.mod = null; buildSidebar();
    const m = main(); m.textContent = "";
    const act = id => DB.list(id).filter(r => r.status !== "reversed");

    const stock = DB.list("tanks").reduce((s, t) => s + (Number(t.current_stock) || 0), 0);
    const today = new Date().toISOString().slice(0, 10);
    const cashToday = act("cash_sales").filter(r => r.sale_date === today)
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const creditOut = DB.list("credit_customers").reduce((s, c) => s + (Number(c.balance) || 0), 0);
    const monthExp = act("expenses").filter(r => (r.expense_date || "").slice(0, 7) === today.slice(0, 7))
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const openShifts = DB.list("shifts").filter(r => r.status === "open").length;
    const lowTanks = DB.list("tanks").filter(t => Number(t.current_stock) <= Number(t.low_level));

    const kpi = (l, v) => el("div", { class: "kpi" }, el("div", { class: "v" }, v), el("div", { class: "l" }, l));
    m.append(
      el("div", { class: "banner" },
        el("strong", { text: "Do you want to make this DYNAMIC?" }),
        el("span", {}, "Right now the data lives only in this browser."),
        el("a", { class: "btn btn-primary btn-sm", href: "upgrade.html" }, "See the upgrade path")),
      el("div", { class: "kpis" },
        kpi("Total tank stock (litres)", fmtNum(stock)),
        kpi("Cash sales today", fmtMoney(cashToday)),
        kpi("Credit outstanding", fmtMoney(creditOut)),
        kpi("Expenses this month", fmtMoney(monthExp)),
        kpi("Open shifts", String(openShifts)),
        kpi("Tanks below low level", String(lowTanks.length))));

    /* stock reconciliation: purchases minus nozzle sales vs book stock */
    const recon = el("table", {},
      el("thead", {}, el("tr", {}, el("th", {}, "Tank"), el("th", {}, "Purchases in (L)"),
        el("th", {}, "Nozzle sales out (L)"), el("th", {}, "Expected (L)"),
        el("th", {}, "Book stock (L)"), el("th", {}, "Difference (L)"))),
      el("tbody", {}, ...DB.list("tanks").map(t => {
        const ft = t.fuel_type;
        const inL = act("fuel_purchases").filter(p => p.tank === t.id).reduce((s, p) => s + (Number(p.litres) || 0), 0);
        const outL = act("meter_readings").filter(r => {
          const nz = DB.get("nozzles", r.nozzle);
          return nz && nz.fuel_type === ft;
        }).reduce((s, r) => s + (Number(r.litres) || 0), 0);
        const expected = inL - outL;
        const diff = (Number(t.current_stock) || 0) - expected;
        return el("tr", {},
          el("td", {}, t.name), el("td", {}, fmtNum(inL)), el("td", {}, fmtNum(outL)),
          el("td", {}, fmtNum(expected)), el("td", {}, fmtNum(t.current_stock)),
          el("td", {}, el("span", { class: "badge " + (Math.abs(diff) <= 50 ? "ok" : "err") }, fmtNum(diff))));
      })));
    m.append(el("h2", { style: "margin-bottom:12px" }, "Tank stock reconciliation"),
      el("p", { style: "margin-bottom:12px;color:var(--muted)" },
        "Rule: tank stock should equal purchases minus nozzle sales. Every difference is recorded and should be explained with a dip reading."),
      el("div", { class: "table-wrap" }, recon));
    if (lowTanks.length) m.append(el("div", { class: "banner", style: "margin-top:16px" },
      el("strong", {}, "Low stock: "), lowTanks.map(t => t.name).join(", ")));
  }

  function reports() {
    state.mod = null; buildSidebar();
    const m = main(); m.textContent = "";
    const sel = el("select", { "aria-label": "Choose a module to print" },
      MODULES.map(x => el("option", { value: x.id, text: x.name })));
    const box = el("div", {});
    const draw = () => {
      const mod = MOD[sel.value];
      box.textContent = "";
      const rows = mod.id === "audit_log" ? DB.audit() : DB.list(mod.id);
      const cols = mod.fields.slice(0, 7);
      box.append(el("h2", { style: "margin:16px 0" }, mod.name + " report"),
        rows.length === 0 ? el("p", {}, "No records to print yet.")
          : el("div", { class: "table-wrap" }, el("table", {},
            el("thead", {}, el("tr", {}, ...cols.map(f => el("th", {}, f.l)))),
            el("tbody", {}, ...rows.map(r => el("tr", {},
              ...cols.map(f => el("td", {}, cellText(mod, f, r)))))))));
    };
    sel.addEventListener("change", draw);
    m.append(el("div", { class: "page-head" }, el("h1", {}, "Printable reports"),
      el("span", { class: "spacer" }),
      el("div", { class: "no-print" }, sel, " ",
        el("button", { class: "btn btn-primary", onclick: () => window.print() }, "Print"))), box);
    draw();
  }

  function settings() {
    state.mod = null; buildSidebar();
    const m = main(); m.textContent = "";
    m.append(el("div", { class: "page-head" }, el("h1", {}, "Backup and settings")));
    const card = el("div", { class: "card" },
      el("h3", {}, "Export data as JSON"),
      el("p", { style: "margin:8px 0 12px" }, "Download a full backup of everything stored in this browser."),
      el("button", { class: "btn btn-primary", onclick: () => {
        download("ppms-backup-" + new Date().toISOString().slice(0, 10) + ".json", DB.exportJSON());
        toast("Backup downloaded.");
      } }, "Export JSON"));
    const imp = el("div", { class: "card", style: "margin-top:16px" },
      el("h3", {}, "Import data from JSON"),
      el("p", { style: "margin:8px 0 12px" }, "Restore a previous backup. This replaces the current data."),
      el("input", { type: "file", accept: "application/json", "aria-label": "Choose backup file",
        onchange: e => {
          const f = e.target.files[0]; if (!f) return;
          const rd = new FileReader();
          rd.onload = () => { try { DB.importJSON(rd.result); toast("Data imported."); route(); }
            catch (err) { toast("Import failed: " + err.message, "err"); } };
          rd.readAsText(f);
        } }));
    const resetCard = el("div", { class: "card", style: "margin-top:16px" },
      el("h3", {}, "Reset demo data"),
      el("p", { style: "margin:8px 0 12px" }, "Bring back the original sample data. All your changes are lost."),
      el("button", { class: "btn btn-danger", onclick: () => {
        openModal("Confirm reset", el("p", {}, "Reset all data to the original sample data? This cannot be undone."), [
          el("button", { class: "btn btn-ghost", onclick: closeModal }, "Cancel"),
          el("button", { class: "btn btn-danger", onclick: () => { DB.reset(); seedIfEmpty(); closeModal(); toast("Demo data restored."); route(); } }, "Yes, reset")
        ]);
      } }, "Reset demo data"));
    m.append(card, imp, resetCard);
  }

  function superadmin() {
    state.mod = null; buildSidebar();
    const m = main(); m.textContent = "";
    m.append(el("div", { class: "page-head" }, el("h1", {}, "Super admin panel"),
      el("span", { class: "badge mut", text: "demo data only" })));
    m.append(el("p", { style: "margin-bottom:16px" },
      "Manage tenants, plans, subscriptions and subscription payments. In the live product this panel is only visible to the platform owner."));
    ["tenants", "plans", "subscriptions", "subscription_payments"].forEach(id => {
      const mod = MOD[id];
      m.append(el("h2", { style: "margin:20px 0 8px" }, mod.name),
        el("div", { class: "table-wrap" }, miniTable(mod)),
        el("a", { class: "btn btn-sm", style: "margin-top:8px", href: "#/m/" + id }, "Open full " + mod.name + " screen"));
    });
  }

  function miniTable(mod) {
    const cols = mod.fields.slice(0, 4);
    const rows = DB.list(mod.id);
    if (!rows.length) return el("div", { class: "empty" }, "No records yet.");
    return el("table", {}, el("thead", {}, el("tr", {}, ...cols.map(f => el("th", {}, f.l)))),
      el("tbody", {}, ...rows.map(r => el("tr", {}, ...cols.map(f => el("td", {}, cellText(mod, f, r)))))));
  }

  return { dashboard, reports, settings, superadmin };
})();