/* seedboot.js — load sample data the first time only. */
function seedIfEmpty() {
  if (DB.list("fuel_types").length === 0) {
    DB.importJSON(JSON.stringify(buildSeed()));
    DB.audit && DB.update; // no-op guard
  }
}