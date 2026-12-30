/* auth.js — DEMO ONLY. No real passwords are stored or checked.
   The role switcher just picks which demo user is signed in. */
const Session = {
  KEY: "ppms_session",
  get() { try { return JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { return null; } },
  set(u) { localStorage.setItem(this.KEY, JSON.stringify(u)); },
  clear() { localStorage.removeItem(this.KEY); }
};
function requireSession() {
  const s = Session.get();
  if (!s) { location.href = "login.html"; return null; }
  return s;
}