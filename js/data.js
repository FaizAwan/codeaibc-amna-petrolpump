/* data.js — the only file that touches localStorage.
   Later this can be replaced by an API without changing the screens. */
const DB = (() => {
  const KEY = "ppms_db_v1";
  let db = null;

  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.meta || typeof db.meta.seq !== "number") db = { meta: { seq: 1 }, audit: [] };
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }

  function nextId() { return db.meta.seq++; }

  function audit(action, mod, detail) {
    db.audit.unshift({
      id: nextId(),
      at: new Date().toISOString(),
      user: (window.Session && Session.get()) ? Session.get().name : "system",
      module: mod, action: action, detail: detail
    });
  }

  function list(mod) { return db[mod] || []; }
  function get(mod, id) {
    id = Number(id);
    return list(mod).find(r => r.id === id);
  }
  function create(mod, obj) {
    obj.id = nextId();
    obj.created_at = new Date().toISOString();
    list(mod).unshift(obj);
    audit("create", mod, obj.name || obj.title || "#" + obj.id);
    save();
    return obj;
  }
  function update(mod, id, patch) {
    const r = get(mod, id);
    if (!r) return null;
    Object.assign(r, patch, { updated_at: new Date().toISOString() });
    audit("update", mod, r.name || r.title || "#" + r.id);
    save();
    return r;
  }
  function remove(mod, id) {
    const r = get(mod, id);
    if (!r) return false;
    db[mod] = list(mod).filter(x => x.id !== Number(id));
    audit("delete", mod, r.name || r.title || "#" + r.id);
    save();
    return true;
  }
  /* records that must never be erased get status "reversed" + a reason */
  function reverse(mod, id, reason) {
    return update(mod, id, { status: "reversed", reason: reason });
  }

  function exportJSON() { return JSON.stringify(db, null, 2); }
  function importJSON(text) {
    const obj = JSON.parse(text);
    if (!obj.meta || typeof obj.meta.seq !== "number") throw new Error("File is not a PPMS backup");
    db = obj; save();
  }
  function reset() { localStorage.removeItem(KEY); load(); }

  load();
  return { load, save, list, get, create, update, remove, reverse,
    audit: () => db.audit || [], exportJSON, importJSON, reset };
})();