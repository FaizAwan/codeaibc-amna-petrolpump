/* seed.js — realistic demo data, written straight into storage. */
function buildSeed() {
  const now = new Date();
  const d = n => { const x = new Date(now); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  const dt = n => d(n) + "T08:00";
  let id = 1;
  const row = o => Object.assign({ id: id++ }, o);
  const db = {
    meta: { seq: 400 }, audit: [],
    fuel_types: [
      row({ name:"Petrol", code:"PM", price:264.50, active:"yes" }),
      row({ name:"High Octane (HOBC)", code:"HO", price:287.30, active:"yes" }),
      row({ name:"Diesel", code:"HSD", price:271.80, active:"yes" })
    ],
    tanks: [
      row({ name:"Tank A (Petrol)", fuel_type:1, capacity:20000, current_stock:12400, low_level:3000 }),
      row({ name:"Tank B (Diesel)", fuel_type:3, capacity:25000, current_stock:18100, low_level:4000 }),
      row({ name:"Tank C (HOBC)", fuel_type:2, capacity:10000, current_stock:2600, low_level:2000 })
    ],
    pumps: [
      row({ name:"Pump 1", brand:"Gilbarco", tank:1, status:"working" }),
      row({ name:"Pump 2", brand:"Tokheim", tank:2, status:"working" })
    ],
    nozzles: [
      row({ code:"N1-A", pump:1, fuel_type:1, status:"working" }),
      row({ code:"N1-B", pump:1, fuel_type:1, status:"working" }),
      row({ code:"N2-A", pump:2, fuel_type:3, status:"working" }),
      row({ code:"N2-B", pump:2, fuel_type:3, status:"under repair" })
    ],
    shifts: [
      row({ name:"Morning shift", started_at:dt(0), ended_at:"", operator:5, status:"open" }),
      row({ name:"Night shift", started_at:dt(1), ended_at:d(1)+"T22:00", operator:6, status:"closed" }),
      row({ name:"Morning shift (yesterday)", started_at:dt(1), ended_at:d(1)+"T14:00", operator:5, status:"closed" })
    ],
    meter_readings: [
      row({ nozzle:1, shift:3, prev_reading:45210, curr_reading:45380, litres:170, rate:264.50, amount:44965, status:"active" }),
      row({ nozzle:3, shift:3, prev_reading:88100, curr_reading:88420, litres:320, rate:271.80, amount:86976, status:"active" }),
      row({ nozzle:2, shift:2, prev_reading:30120, curr_reading:30260, litres:140, rate:264.50, amount:37030, status:"active" }),
      row({ nozzle:3, shift:2, prev_reading:87780, curr_reading:88100, litres:320, rate:271.80, amount:86976, status:"active" })
    ],
    dip_readings: [
      row({ tank:1, dip_date:d(1), dip_cm:142, stock_litres:11250, expected_litres:11280, difference:-30, reason:"Temperature expansion loss" }),
      row({ tank:2, dip_date:d(1), dip_cm:168, stock_litres:17980, expected_litres:17960, difference:20, reason:"" })
    ],
    fuel_purchases: [
      row({ supplier:1, fuel_type:1, tank:1, invoice_no:"PSO-8812", litres:6000, rate:252.00, amount:1512000, purchase_date:d(2), status:"active" }),
      row({ supplier:2, fuel_type:3, tank:2, invoice_no:"ATO-4431", litres:8000, rate:258.40, amount:2067200, purchase_date:d(3), status:"active" }),
      row({ supplier:1, fuel_type:2, tank:3, invoice_no:"PSO-8790", litres:2000, rate:274.10, amount:548200, purchase_date:d(5), status:"active" })
    ],
    suppliers: [
      row({ name:"PSO Depot Sheikhupura", phone:"042-111-786-111", ntn:"2234567-8", address:"Depot Road, Sheikhupura" }),
      row({ name:"Attoh Petroleum", phone:"042-3521-0099", ntn:"3345678-9", address:"Ring Road, Lahore" })
    ],
    cash_sales: [
      row({ shift:3, fuel_type:1, litres:170, rate:264.50, amount:44965, sale_date:d(0), status:"active" }),
      row({ shift:3, fuel_type:3, litres:320, rate:271.80, amount:86976, sale_date:d(0), status:"active" }),
      row({ shift:2, fuel_type:1, litres:140, rate:264.50, amount:37030, sale_date:d(1), status:"active" }),
      row({ shift:2, fuel_type:3, litres:320, rate:271.80, amount:86976, sale_date:d(1), status:"active" })
    ],
    credit_customers: [
      row({ name:"Wapda Water Tankers", phone:"0300-4412233", vehicle_no:"LEB-4521", credit_limit:200000, balance:62500 }),
      row({ name:"Khan Transport Co", phone:"0321-8801122", vehicle_no:"LES-1188", credit_limit:300000, balance:131000 }),
      row({ name:"City School Buses", phone:"042-3577-8811", vehicle_no:"LZA-9034", credit_limit:150000, balance:40250 })
    ],
    credit_sales: [
      row({ customer:1, fuel_type:3, litres:200, rate:271.80, amount:54360, sale_date:d(1), due_date:d(10), status:"active" }),
      row({ customer:2, fuel_type:3, litres:400, rate:271.80, amount:108720, sale_date:d(2), due_date:d(8), status:"active" }),
      row({ customer:3, fuel_type:1, litres:120, rate:264.50, amount:31740, sale_date:d(2), due_date:d(12), status:"active" })
    ],
    lub_stock: [
      row({ name:"ZIC X5 20W-50 (4L)", brand:"ZIC", qty:24, unit:"carton", cost_price:6800, sale_price:7400 }),
      row({ name:"Shell Rimula R4 15W-40 (5L)", brand:"Shell", qty:12, unit:"piece", cost_price:5900, sale_price:6500 }),
      row({ name:"Caltex Havoline (1L)", brand:"Caltex", qty:40, unit:"piece", cost_price:1450, sale_price:1650 })
    ],
    price_changes: [
      row({ fuel_type:1, old_price:259.40, new_price:264.50, effective_date:d(2), status:"active" }),
      row({ fuel_type:3, old_price:268.20, new_price:271.80, effective_date:d(2), status:"active" })
    ],
    staff: [
      row({ name:"Ahmed Raza", role:"owner", phone:"0300-1112223", cnic:"35201-1111111-1", salary:0, joined_date:"2021-03-01", active:"yes" }),
      row({ name:"Bilal Hussain", role:"manager", phone:"0301-2223334", cnic:"35201-2222222-2", salary:65000, joined_date:"2021-06-15", active:"yes" }),
      row({ name:"Usman Ali", role:"cashier", phone:"0333-3334445", cnic:"35201-3333333-3", salary:42000, joined_date:"2022-01-10", active:"yes" }),
      row({ name:"Rashid Mehmood", role:"nozzle operator", phone:"0345-4445556", cnic:"35201-4444444-4", salary:35000, joined_date:"2022-08-20", active:"yes" }),
      row({ name:"Kashif Nawaz", role:"nozzle operator", phone:"0312-5556667", cnic:"35201-5555555-5", salary:35000, joined_date:"2023-02-05", active:"yes" }),
      row({ name:"Sajid Khan", role:"nozzle operator", phone:"0308-6667778", cnic:"35201-6666666-6", salary:35000, joined_date:"2023-09-12", active:"yes" })
    ],
    salaries: [
      row({ staff:2, month:"2024-06", amount:65000, paid_date:d(4), status:"active" }),
      row({ staff:3, month:"2024-06", amount:42000, paid_date:d(4), status:"active" })
    ],
    expenses: [
      row({ category:"electricity", description:"WAPDA bill June", amount:38500, expense_date:d(3), status:"active" }),
      row({ category:"repair", description:"Nozzle N2-B seal replacement", amount:6500, expense_date:d(2), status:"active" }),
      row({ category:"rent", description:"Shop rent June", amount:50000, expense_date:d(4), status:"active" }),
      row({ category:"misc", description:"Printer paper and register", amount:1800, expense_date:d(1), status:"active" })
    ],
    shift_closing: [
      row({ shift:2, cash_collected:123800, expected_cash:124006, difference:-606, closed_at:d(1)+"T22:10", status:"active" })
    ],
    users: [
      row({ name:"Ahmed Raza", username:"ahmed", role:"owner", branch:1, active:"yes" }),
      row({ name:"Bilal Hussain", username:"bilal", role:"manager", branch:1, active:"yes" }),
      row({ name:"Usman Ali", username:"usman", role:"cashier", branch:1, active:"yes" }),
      row({ name:"Super Admin", username:"admin", role:"super admin", branch:1, active:"yes" })
    ],
    branches: [
      row({ name:"Main Branch GT Road", city:"Sheikhupura", address:"GT Road near Kacheri", phone:"056-3781122" }),
      row({ name:"Branch Ferozewala", city:"Sheikhupura", address:"Ferozewala Bypass", phone:"056-3780099" })
    ],
    settings: [
      row({ key:"business_name", value:"Al-Madina Petroleum Service" }),
      row({ key:"currency", value:"PKR" }),
      row({ key:"low_stock_alert", value:"yes" })
    ],
    notifications: [
      row({ title:"Tank C is below low level", message:"Tank C (HOBC) stock 2600 L is below the 2000 L alert line. Plan the next purchase.", date:d(0), read:"no" }),
      row({ title:"Shift closing difference", message:"Night shift closed with a difference of PKR -606. Please review.", date:d(1), read:"no" })
    ],
    contact_messages: [
      row({ name:"Imran Sheikh", email:"imran@example.com", message:"I want the system for my two pumps in Kasur.", received_at:dt(2), status:"new" }),
      row({ name:"Faisal Motors", email:"info@faisalmotors.example", message:"Do you support diesel-only stations?", received_at:dt(4), status:"read" })
    ],
    tenants: [
      row({ name:"Al-Madina Petroleum Service", owner:"Ahmed Raza", plan:1, status:"active" }),
      row({ name:"Chishti Filling Station", owner:"M. Aslam Chishti", plan:1, status:"past due" })
    ],
    plans: [
      row({ name:"Standard", price:6000, features:"All 27 modules, 3 branches, printable reports, JSON export" }),
      row({ name:"Standard (annual)", price:60000, features:"Same as Standard, 12 months for the price of 10" })
    ],
    subscriptions: [
      row({ tenant:1, plan:1, start_date:d(20), end_date:d(-10), status:"active" }),
      row({ tenant:2, plan:1, start_date:d(35), end_date:d(5), status:"past due" })
    ],
    subscription_payments: [
      row({ subscription:1, amount:6000, paid_date:d(20), method:"bank transfer", status:"active" }),
      row({ subscription:2, amount:6000, paid_date:d(35), method:"easypaisa", status:"active" })
    ]
  };
  return db;
}