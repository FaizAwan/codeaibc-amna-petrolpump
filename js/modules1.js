/* modules1.js — module definitions, part 1 (modules 1 to 14).
   t: text | number | money | date | datetime | select | textarea | ref
   ref: options come from another module (its name field). */
const MODS1 = [
  { id:"fuel_types", name:"Fuel types", group:"Fuel and stock", soft:false,
    fields:[
      {k:"name",l:"Name",t:"text",req:1},
      {k:"code",l:"Code",t:"text",req:1},
      {k:"price",l:"Price per litre (PKR)",t:"money",req:1},
      {k:"active",l:"Active",t:"select",opts:["yes","no"]}
    ]},
  { id:"tanks", name:"Tanks", group:"Fuel and stock", soft:false,
    fields:[
      {k:"name",l:"Tank name",t:"text",req:1},
      {k:"fuel_type",l:"Fuel type",t:"ref",ref:"fuel_types",req:1},
      {k:"capacity",l:"Capacity (litres)",t:"number",req:1},
      {k:"current_stock",l:"Current stock (litres)",t:"number",req:1},
      {k:"low_level",l:"Low level alert (litres)",t:"number",req:1}
    ]},
  { id:"pumps", name:"Pumps", group:"Fuel and stock", soft:false,
    fields:[
      {k:"name",l:"Pump name",t:"text",req:1},
      {k:"brand",l:"Brand",t:"text"},
      {k:"tank",l:"Tank",t:"ref",ref:"tanks",req:1},
      {k:"status",l:"Status",t:"select",opts:["working","under repair"]}
    ]},
  { id:"nozzles", name:"Nozzles", group:"Fuel and stock", soft:false,
    fields:[
      {k:"code",l:"Nozzle code",t:"text",req:1},
      {k:"pump",l:"Pump",t:"ref",ref:"pumps",req:1},
      {k:"fuel_type",l:"Fuel type",t:"ref",ref:"fuel_types",req:1},
      {k:"status",l:"Status",t:"select",opts:["working","under repair"]}
    ]},
  { id:"shifts", name:"Shifts", group:"Operations", soft:false,
    fields:[
      {k:"name",l:"Shift name",t:"text",req:1},
      {k:"started_at",l:"Started at",t:"datetime",req:1},
      {k:"ended_at",l:"Ended at",t:"datetime"},
      {k:"operator",l:"Operator",t:"ref",ref:"staff",req:1},
      {k:"status",l:"Status",t:"select",opts:["open","closed"]}
    ]},
  { id:"meter_readings", name:"Meter readings", group:"Operations", soft:true,
    fields:[
      {k:"nozzle",l:"Nozzle",t:"ref",ref:"nozzles",req:1},
      {k:"shift",l:"Shift",t:"ref",ref:"shifts",req:1},
      {k:"prev_reading",l:"Previous reading",t:"number",req:1},
      {k:"curr_reading",l:"Current reading",t:"number",req:1},
      {k:"litres",l:"Litres sold",t:"number",req:1},
      {k:"rate",l:"Rate (PKR)",t:"money",req:1},
      {k:"amount",l:"Amount (PKR)",t:"money",calc:"litres*rate"},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]},
  { id:"dip_readings", name:"Dip readings", group:"Operations", soft:false,
    fields:[
      {k:"tank",l:"Tank",t:"ref",ref:"tanks",req:1},
      {k:"dip_date",l:"Dip date",t:"date",req:1},
      {k:"dip_cm",l:"Dip (cm)",t:"number"},
      {k:"stock_litres",l:"Measured stock (litres)",t:"number",req:1},
      {k:"expected_litres",l:"Expected stock (litres)",t:"number",req:1},
      {k:"difference",l:"Difference (litres)",t:"number",calc:"stock_litres-expected_litres"},
      {k:"reason",l:"Reason for difference",t:"textarea"}
    ]},
  { id:"fuel_purchases", name:"Fuel purchases", group:"Fuel and stock", soft:true,
    fields:[
      {k:"supplier",l:"Supplier",t:"ref",ref:"suppliers",req:1},
      {k:"fuel_type",l:"Fuel type",t:"ref",ref:"fuel_types",req:1},
      {k:"tank",l:"Into tank",t:"ref",ref:"tanks",req:1},
      {k:"invoice_no",l:"Invoice no",t:"text",req:1},
      {k:"litres",l:"Litres",t:"number",req:1},
      {k:"rate",l:"Rate (PKR)",t:"money",req:1},
      {k:"amount",l:"Amount (PKR)",t:"money",calc:"litres*rate"},
      {k:"purchase_date",l:"Purchase date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]},
  { id:"suppliers", name:"Suppliers", group:"Fuel and stock", soft:false,
    fields:[
      {k:"name",l:"Name",t:"text",req:1},
      {k:"phone",l:"Phone",t:"text"},
      {k:"ntn",l:"NTN",t:"text"},
      {k:"address",l:"Address",t:"textarea"}
    ]},
  { id:"cash_sales", name:"Cash sales", group:"Sales", soft:true,
    fields:[
      {k:"shift",l:"Shift",t:"ref",ref:"shifts",req:1},
      {k:"fuel_type",l:"Fuel type",t:"ref",ref:"fuel_types",req:1},
      {k:"litres",l:"Litres",t:"number",req:1},
      {k:"rate",l:"Rate (PKR)",t:"money",req:1},
      {k:"amount",l:"Amount (PKR)",t:"money",calc:"litres*rate"},
      {k:"sale_date",l:"Sale date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]},
  { id:"credit_customers", name:"Credit customers", group:"Sales", soft:false,
    fields:[
      {k:"name",l:"Name",t:"text",req:1},
      {k:"phone",l:"Phone",t:"text"},
      {k:"vehicle_no",l:"Vehicle no",t:"text"},
      {k:"credit_limit",l:"Credit limit (PKR)",t:"money"},
      {k:"balance",l:"Balance (PKR)",t:"money"}
    ]},
  { id:"credit_sales", name:"Credit sales", group:"Sales", soft:true,
    fields:[
      {k:"customer",l:"Customer",t:"ref",ref:"credit_customers",req:1},
      {k:"fuel_type",l:"Fuel type",t:"ref",ref:"fuel_types",req:1},
      {k:"litres",l:"Litres",t:"number",req:1},
      {k:"rate",l:"Rate (PKR)",t:"money",req:1},
      {k:"amount",l:"Amount (PKR)",t:"money",calc:"litres*rate"},
      {k:"sale_date",l:"Sale date",t:"date",req:1},
      {k:"due_date",l:"Due date",t:"date"},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]},
  { id:"lub_stock", name:"Lubricant stock", group:"Fuel and stock", soft:false,
    fields:[
      {k:"name",l:"Product",t:"text",req:1},
      {k:"brand",l:"Brand",t:"text"},
      {k:"qty",l:"Quantity",t:"number",req:1},
      {k:"unit",l:"Unit",t:"select",opts:["piece","carton","litre"]},
      {k:"cost_price",l:"Cost price (PKR)",t:"money"},
      {k:"sale_price",l:"Sale price (PKR)",t:"money"}
    ]},
  { id:"price_changes", name:"Price changes", group:"Sales", soft:true,
    fields:[
      {k:"fuel_type",l:"Fuel type",t:"ref",ref:"fuel_types",req:1},
      {k:"old_price",l:"Old price (PKR)",t:"money",req:1},
      {k:"new_price",l:"New price (PKR)",t:"money",req:1},
      {k:"effective_date",l:"Effective date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]}
];