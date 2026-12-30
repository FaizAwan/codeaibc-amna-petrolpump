# Petrol Pump Management System (front-end demo)

Static HTML/CSS/JS demo. Open `index.html` by double-clicking it, then go to
Log in (any username/password works, pick a role) to enter the app.

- Data: localStorage only, through `js/data.js` (list/get/create/update/remove per module).
- Modules: all 27 from the request, each with full CRUD (audit log is read-only; money
  records use Reverse with a reason instead of delete).
- Tank rule: dashboard shows purchases minus nozzle sales vs book stock, with differences.
- Export/import JSON and printable reports are in Settings and Reports.
- Demo only: no real passwords or card details are collected.

Upgrade path (Python + PostgreSQL) is explained on `upgrade.html`.