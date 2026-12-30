/* modules2.js — module definitions, part 2 (modules 15 to 27). */
const MODS2 = [
  { id:"staff", name:"Staff", group:"People", soft:false,
    fields:[
      {k:"name",l:"Name",t:"text",req:1},
      {k:"role",l:"Role",t:"select",opts:["owner","manager","cashier","nozzle operator"]},
      {k:"phone",l:"Phone",t:"text"},
      {k:"cnic",l:"CNIC",t:"text"},
      {k:"salary",l:"Monthly salary (PKR)",t:"money",req:1},
      {k:"joined_date",l:"Joined date",t:"date"},
      {k:"active",l:"Active",t:"select",opts:["yes","no"]}
    ]},
  { id:"salaries", name:"Salaries", group:"People", soft:true,
    fields:[
      {k:"staff",l:"Staff",t:"ref",ref:"staff",req:1},
      {k:"month",l:"Month",t:"text",req:1},
      {k:"amount",l:"Amount (PKR)",t:"money",req:1},
      {k:"paid_date",l:"Paid date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]},
  { id:"expenses", name:"Expenses", group:"Finance", soft:true,
    fields:[
      {k:"category",l:"Category",t:"select",opts:["electricity","repair","rent","misc"],req:1},
      {k:"description",l:"Description",t:"textarea",req:1},
      {k:"amount",l:"Amount (PKR)",t:"money",req:1},
      {k:"expense_date",l:"Date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]},
  { id:"shift_closing", name:"Shift closing", group:"Operations", soft:true,
    fields:[
      {k:"shift",l:"Shift",t:"ref",ref:"shifts",req:1},
      {k:"cash_collected",l:"Cash collected (PKR)",t:"money",req:1},
      {k:"expected_cash",l:"Expected cash (PKR)",t:"money",req:1},
      {k:"difference",l:"Difference (PKR)",t:"money",calc:"cash_collected-expected_cash"},
      {k:"closed_at",l:"Closed at",t:"datetime",req:1},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]},
  { id:"users", name:"Users and roles", group:"System", soft:false,
    fields:[
      {k:"name",l:"Full name",t:"text",req:1},
      {k:"username",l:"Username",t:"text",req:1},
      {k:"role",l:"Role",t:"select",opts:["owner","manager","cashier","nozzle operator","super admin"],req:1},
      {k:"branch",l:"Branch",t:"ref",ref:"branches"},
      {k:"active",l:"Active",t:"select",opts:["yes","no"]}
    ]},
  { id:"branches", name:"Branches", group:"System", soft:false,
    fields:[
      {k:"name",l:"Branch name",t:"text",req:1},
      {k:"city",l:"City",t:"text",req:1},
      {k:"address",l:"Address",t:"textarea"},
      {k:"phone",l:"Phone",t:"text"}
    ]},
  { id:"settings", name:"Settings", group:"System", soft:false,
    fields:[
      {k:"key",l:"Setting key",t:"text",req:1},
      {k:"value",l:"Value",t:"text",req:1}
    ]},
  { id:"notifications", name:"Notifications", group:"System", soft:false,
    fields:[
      {k:"title",l:"Title",t:"text",req:1},
      {k:"message",l:"Message",t:"textarea",req:1},
      {k:"date",l:"Date",t:"date",req:1},
      {k:"read",l:"Read",t:"select",opts:["no","yes"]}
    ]},
  { id:"audit_log", name:"Audit log", group:"System", soft:true, readOnly:true,
    fields:[
      {k:"at",l:"Time",t:"text"},
      {k:"user",l:"User",t:"text"},
      {k:"module",l:"Module",t:"text"},
      {k:"action",l:"Action",t:"text"},
      {k:"detail",l:"Detail",t:"text"}
    ]},
  { id:"contact_messages", name:"Contact messages", group:"System", soft:false,
    fields:[
      {k:"name",l:"Name",t:"text",req:1},
      {k:"email",l:"Email",t:"text",req:1},
      {k:"message",l:"Message",t:"textarea",req:1},
      {k:"received_at",l:"Received at",t:"datetime"},
      {k:"status",l:"Status",t:"select",opts:["new","read"]}
    ]},
  { id:"tenants", name:"Tenants", group:"SaaS admin", soft:false,
    fields:[
      {k:"name",l:"Pump name",t:"text",req:1},
      {k:"owner",l:"Owner",t:"text",req:1},
      {k:"plan",l:"Plan",t:"ref",ref:"plans"},
      {k:"status",l:"Status",t:"select",opts:["active","past due","cancelled"]}
    ]},
  { id:"plans", name:"Plans", group:"SaaS admin", soft:false,
    fields:[
      {k:"name",l:"Plan name",t:"text",req:1},
      {k:"price",l:"Price per month (PKR)",t:"money",req:1},
      {k:"features",l:"Features",t:"textarea"}
    ]},
  { id:"subscriptions", name:"Subscriptions", group:"SaaS admin", soft:true,
    fields:[
      {k:"tenant",l:"Tenant",t:"ref",ref:"tenants",req:1},
      {k:"plan",l:"Plan",t:"ref",ref:"plans",req:1},
      {k:"start_date",l:"Start date",t:"date",req:1},
      {k:"end_date",l:"End date",t:"date",req:1},
      {k:"status",l:"Status",t:"select",opts:["active","past due","cancelled"]},
      {k:"reason",l:"Reason",t:"textarea"}
    ]},
  { id:"subscription_payments", name:"Subscription payments", group:"SaaS admin", soft:true,
    fields:[
      {k:"subscription",l:"Subscription",t:"ref",ref:"subscriptions",req:1},
      {k:"amount",l:"Amount (PKR)",t:"money",req:1},
      {k:"paid_date",l:"Paid date",t:"date",req:1},
      {k:"method",l:"Method",t:"select",opts:["bank transfer","easypaisa","jazzcash"]},
      {k:"status",l:"Status",t:"select",opts:["active","reversed"]}
    ]}
];
const MODULES = [...MODS1, ...MODS2];
const MOD = {};
MODULES.forEach(m => MOD[m.id] = m);
const GROUPS = [];
MODULES.forEach(m => { if (!GROUPS.includes(m.group)) GROUPS.push(m.group); });