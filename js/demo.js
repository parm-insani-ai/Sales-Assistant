// Sample data — a made-up month of business laid over the app so every
// screen has something to show, around the real owner book: a lot with
// new, certified used and the network's units, this month's programs,
// invented customers in play with texts, calls, outcomes, appointments,
// sales, a delivery in prep, the Marketplace posts and the leads they
// drew, lists, spifs, and a follow-up plan running. The owner book itself
// is never touched — no sample owner is added to it; Deal Radar, Timing
// and the lease pipeline keep reading the real one. Every record is tagged
// demo:true and every name, number and figure is invented. One tap removes
// all of it — including anything the plans created for a sample customer —
// without touching a real record. Settings → Your data → Load sample data.

import * as store from "./store.js";
import { startCadence } from "./cadence.js";
import { createList, addToList } from "./lists.js";

const COLLECTIONS = ["leads", "vehicles", "tasks", "appointments", "sales", "deliveries", "texts", "calls", "emails", "specials", "spifs", "events", "lists"];

const DAY = 86400000, HOUR = 3600000;
const pad = (n) => String(n).padStart(2, "0");
const iso = (ms) => new Date(ms).toISOString();
const dayOf = (ms) => iso(ms).slice(0, 10);
// A local wall-clock stamp, "YYYY-MM-DDTHH:MM", for appointments.
function localAt(ms, h, m = 0) { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(h)}:${pad(m)}`; }
// The same day at a given hour, as an ISO instant.
function at(ms, h, m = 0) { const d = new Date(ms); d.setHours(h, m, 0, 0); return d.toISOString(); }
// A birthday MM-DD a few days out (any year).
function birthdaySoon(days) { const d = new Date(Date.now() + days * DAY); return `1988-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

export function hasSampleData() {
  return COLLECTIONS.some((n) => store.all(n).some((x) => x && x.demo));
}

export function removeSampleData() {
  // One save, not one per record — see store.bulk().
  return store.bulk(() => store.withoutEvents(() => removeSampleData_()));
}
function removeSampleData_() {
  // Anything the plans or the session wrote for a sample customer goes with
  // them, so a removed demo leaves no orphan follow-ups behind.
  const demoLeads = new Set(store.all("leads").filter((l) => l && l.demo).map((l) => l.id));
  COLLECTIONS.forEach((name) => {
    store.all(name).filter((x) => x && (x.demo || (x.leadId && demoLeads.has(x.leadId)))).forEach((x) => store.remove(name, x.id));
  });
  // Plan tasks and anything else keyed to a sample customer, in every collection.
  store.all("tasks").filter((t) => t && t.leadId && demoLeads.has(t.leadId)).forEach((t) => store.remove("tasks", t.id));
}

export function loadSampleData() {
  // One save, not one per record; the records' own dates stand in for the
  // event log (see below), so the automatic "it happened now" events are off.
  return store.bulk(() => store.withoutEvents(() => loadSampleData_()));
}

function loadSampleData_() {
  removeSampleData_(); // avoid duplicates if run twice
  const now = Date.now();
  const ago = (days) => now - days * DAY;
  const D = { demo: true };
  const stamp = (ms) => ({ createdAt: iso(ms), updatedAt: iso(ms) });

  // ---- The lot: new, certified used, and the group's used across the network.
  const V = (o) => store.create("vehicles", { status: "available", ...D, ...stamp(ago(12)), ...o });
  const lot = {
    rogue: V({ year: 2026, make: "Nissan", model: "Rogue", trim: "SV", price: 38995, stock: "N2601", condition: "New", bodyStyle: "SUV", color: "Gun Metallic", fuelType: "Gasoline", transmission: "Automatic" }),
    kicks: V({ year: 2026, make: "Nissan", model: "Kicks", trim: "SR", price: 31450, stock: "N2602", condition: "New", bodyStyle: "SUV", color: "Monarch Orange", fuelType: "Gasoline", transmission: "Automatic" }),
    sentra: V({ year: 2026, make: "Nissan", model: "Sentra", trim: "SV", price: 26995, stock: "N2603", condition: "New", bodyStyle: "Sedan", color: "Bluestone Pearl", fuelType: "Gasoline", transmission: "Automatic" }),
    pathfinder: V({ year: 2026, make: "Nissan", model: "Pathfinder", trim: "SL", price: 52900, stock: "N2604", condition: "New", bodyStyle: "SUV", color: "Pearl White", fuelType: "Gasoline", transmission: "Automatic" }),
    frontier: V({ year: 2026, make: "Nissan", model: "Frontier", trim: "PRO-4X", price: 51250, stock: "N2605", condition: "New", bodyStyle: "Truck", color: "Tactical Green", fuelType: "Gasoline", transmission: "Automatic" }),
    murano: V({ year: 2026, make: "Nissan", model: "Murano", trim: "Platinum", price: 58400, stock: "N2606", condition: "New", bodyStyle: "SUV", color: "Deep Ocean Blue", fuelType: "Gasoline", transmission: "Automatic" }),
    uRogue23: V({ year: 2023, make: "Nissan", model: "Rogue", trim: "SL", price: 31900, stock: "P4411", condition: "Used", bodyStyle: "SUV", mileage: 41000, color: "White", certified: true }),
    uKicks22: V({ year: 2022, make: "Nissan", model: "Kicks", trim: "SV", price: 23900, stock: "P4412", condition: "Used", bodyStyle: "SUV", mileage: 52000, color: "Red", certified: true }),
    uRogue22: V({ year: 2022, make: "Nissan", model: "Rogue", trim: "SV", price: 29450, stock: "P4413", condition: "Used", bodyStyle: "SUV", mileage: 38000, color: "Gun Metallic", certified: true }),
    uMurano21: V({ year: 2021, make: "Nissan", model: "Murano", trim: "SL", price: 27900, stock: "P4414", condition: "Used", bodyStyle: "SUV", mileage: 61000, color: "Pearl White", certified: true }),
    uPath23: V({ year: 2023, make: "Nissan", model: "Pathfinder", trim: "SL", price: 42900, stock: "P4415", condition: "Used", bodyStyle: "SUV", mileage: 29000, color: "Deep Ocean Blue", certified: true }),
    uSentra21: V({ year: 2021, make: "Nissan", model: "Sentra", trim: "SV", price: 19900, stock: "P4416", condition: "Used", bodyStyle: "Sedan", mileage: 54000, color: "Red", certified: true }),
    uFrontier22: V({ year: 2022, make: "Nissan", model: "Frontier", trim: "SV", price: 36900, stock: "P4417", condition: "Used", bodyStyle: "Truck", mileage: 47000, color: "Glacier White", certified: true }),
  };
  const N = (dealer, o) => V({ lot: "network", dealer, condition: "Used", certified: true, ...o });
  N("O'Regan's Toyota Halifax", { year: 2022, make: "Toyota", model: "RAV4", trim: "XLE AWD", price: 33900, stock: "T8821", bodyStyle: "SUV", mileage: 44000, color: "Silver" });
  N("O'Regan's Nissan Dartmouth", { year: 2023, make: "Nissan", model: "Kicks", trim: "SR", price: 25900, stock: "D3310", bodyStyle: "SUV", mileage: 22000, color: "Monarch Orange" });
  N("O'Regan's Hyundai Dartmouth", { year: 2022, make: "Hyundai", model: "Tucson", trim: "Preferred AWD", price: 31500, stock: "H5522", bodyStyle: "SUV", mileage: 39000, color: "Amazon Gray" });
  N("O'Regan's Nissan Dartmouth", { year: 2022, make: "Nissan", model: "Frontier", trim: "PRO-4X", price: 43900, stock: "D3311", bodyStyle: "Truck", mileage: 35000, color: "Boulder Gray" });
  N("O'Regan's Kia Halifax", { year: 2023, make: "Kia", model: "Sportage", trim: "EX", price: 32900, stock: "K7710", bodyStyle: "SUV", mileage: 27000, color: "Wolf Gray" });
  N("O'Regan's Toyota Dartmouth", { year: 2021, make: "Nissan", model: "Rogue", trim: "SV", price: 27500, stock: "T8822", bodyStyle: "SUV", mileage: 48000, color: "Brilliant Silver" });

  // ---- This month's programs (made up; the Specials page has the real seeder).
  const S = (o) => store.create("specials", { expiry: dayOf(now + 45 * DAY), source: "Sample programs (made up)", ...D, ...stamp(ago(3)), ...o });
  S({ model: "Rogue", year: 2026, financeApr: 2.9, financeTerm: 84, cash: 1000, leasePayment: 429, leaseTerm: 36, leaseDown: 0 });
  S({ model: "Kicks", year: 2026, financeApr: 0, financeTerm: 60, cash: 500, leasePayment: 349, leaseTerm: 36, leaseDown: 0 });
  S({ model: "Sentra", year: 2026, financeApr: 1.9, financeTerm: 72, cash: 750 });
  S({ model: "Pathfinder", year: 2026, financeApr: 3.9, financeTerm: 84, cash: 3000 });
  S({ model: "Frontier", year: 2026, financeApr: 2.9, financeTerm: 72, cash: 1500 });

  // ---- Customers in play this month — ups, enquiries and this month's
  // buyers, none of them owners from the book. (The book itself stays
  // exactly as imported; Deal Radar, Timing and the lease pipeline read it.)
  const consent = (days) => ({ consent: { basis: "express", at: dayOf(ago(days)), note: "enquiry form" } });
  const L = (o, days = 6) => store.create("leads", { ...consent(days), ...D, ...stamp(ago(days)), ...o });
  const priya = L({ name: "Priya Sharma", phone: "9025559101", vehicleInterest: "Used Pathfinder", stage: "appointment", source: "Walk-in", loggedAt: iso(ago(5)), lastContacted: iso(ago(1)), shopping: "used", notes: "Two kids in car seats, wants the third row. Trading a 2016 CR-V." });
  const marcus = L({ name: "Marcus Bennett", phone: "9025559102", vehicleInterest: "2026 Rogue SV", stage: "negotiating", source: "Internet", loggedAt: iso(ago(9)), followUp: dayOf(now), lastContacted: iso(ago(3)), shopping: "new" }, 9);
  const ken = L({ name: "Ken Ito", phone: "9025559103", vehicleInterest: "Kicks SR", stage: "working", source: "Phone", loggedAt: iso(ago(2)), lastContacted: iso(now - 2 * HOUR) }, 2);
  const tanya = L({ name: "Tanya Boyd", phone: "9025559104", vehicleInterest: "2022 Nissan Kicks SV", stage: "working", source: "Facebook Marketplace", loggedAt: iso(ago(11)), lastContacted: iso(ago(8)) }, 11);
  const luis = L({ name: "Luis Ortega", phone: "9025559105", vehicleInterest: "2026 Sentra SV", stage: "sold", source: "Dealer Site", loggedAt: iso(ago(14)), lastContacted: iso(ago(2)), shopping: "new" }, 14);
  const mei = L({ name: "Mei Tanaka", phone: "9025559106", email: "mei.tanaka@example.com", vehicleInterest: "2025 Rogue SL", stage: "sold", source: "Referral", loggedAt: iso(ago(20)), lastContacted: iso(ago(4)), shopping: "new" }, 20);
  const ravi = L({ name: "Ravi Nair", phone: "9025559107", vehicleInterest: "2023 Rogue SL", stage: "delivered", source: "Facebook Marketplace", loggedAt: iso(ago(26)), lastContacted: iso(ago(6)), shopping: "used" }, 26);
  const chloe = L({ name: "Chloe Gagnon", phone: "9025559108", vehicleInterest: "2022 Nissan Rogue SV", stage: "working", source: "Facebook Marketplace", loggedAt: iso(ago(16)), lastContacted: iso(ago(9)) }, 16);
  const omar = L({ name: "Omar Haddad", phone: "9025559109", vehicleInterest: "2022 Frontier SV", stage: "appointment", source: "Facebook Marketplace", loggedAt: iso(ago(4)), lastContacted: iso(ago(1)) }, 4);
  const noah = L({ name: "Noah Pelletier", phone: "9025559110", vehicleInterest: "2026 Rogue SV", stage: "new", source: "Dealer Site", loggedAt: iso(now - 40 * 60000), lastContacted: iso(now - 40 * 60000), notes: "Wants the moonroof, Gun Metallic, has a 2019 Escape to trade." }, 0);
  const dana = L({ name: "Dana Muise", phone: "9025559111", email: "dana.muise@example.com", vehicleInterest: "2026 Rogue SV", stage: "appointment", source: "Internet", loggedAt: iso(ago(6)), lastContacted: iso(ago(2)), shopping: "new", notes: "Husband wants to see the Platinum too." }, 6);
  const farah = L({ name: "Farah Haddad", phone: "9025559112", vehicleInterest: "2026 Pathfinder SL", stage: "appointment", source: "Phone", loggedAt: iso(ago(3)), lastContacted: iso(ago(1)), shopping: "new", notes: "Lease coming off elsewhere in two months; wants lease options." }, 3);
  const carmen = L({ name: "Carmen Boudreau", phone: "9025559113", vehicleInterest: "2026 Sentra SV", stage: "working", source: "Phone", loggedAt: iso(ago(18)), lastContacted: iso(ago(15)), prospectSnoozedUntil: dayOf(now + 120 * DAY), lastConversationOutcome: "not_now" }, 18);
  const gavin = L({ name: "Gavin Thibodeau", phone: "9025559114", vehicleInterest: "2026 Frontier PRO-4X", stage: "working", source: "Walk-in", loggedAt: iso(ago(17)), lastContacted: iso(ago(14)), lastConversationOutcome: "interested" }, 17);
  const hana = L({ name: "Hana Saulnier", phone: "9025559115", vehicleInterest: "Altima", stage: "new", source: "Internet", loggedAt: iso(ago(13)), lastContacted: iso(ago(9)) }, 13);
  const kai = L({ name: "Kai Landry", phone: "9025559116", vehicleInterest: "2026 Kicks SR", stage: "delivered", source: "Walk-in", loggedAt: iso(ago(40)), lastContacted: iso(ago(12)), shopping: "new", dob: birthdaySoon(4) }, 40);
  const sofia = L({ name: "Sofia Pothier", phone: "9025559117", vehicleInterest: "Used Altima", stage: "lost", source: "Internet", loggedAt: iso(ago(12)), lastContacted: iso(ago(10)), badNumber: true }, 12);
  const theo = L({ name: "Theo Chiasson", phone: "9025559118", vehicleInterest: "2023 Pathfinder SL", stage: "working", source: "Referral", loggedAt: iso(ago(10)), lastContacted: iso(ago(8)), followUp: dayOf(now + 7 * DAY), lastConversationOutcome: "callback", shopping: "used" }, 10);
  const leah = L({ name: "Leah Melanson", phone: "9025559119", vehicleInterest: "2026 Sentra SR", stage: "working", source: "Walk-in", loggedAt: iso(ago(8)), lastContacted: iso(ago(5)), prospectSnoozedUntil: dayOf(now + 150 * DAY), lastConversationOutcome: "not_now" }, 8);

  // ---- Texts: a few threads, one reply waiting.
  const T = (lead, dir, body, ms, extra = {}) => store.create("texts", { leadId: lead.id, dir, body, phone: lead.phone, at: iso(ms), read: dir === "out" || !!extra.read, ...(dir === "out" ? { status: "sent" } : {}), ...D, ...stamp(ms), ...extra });
  T(ken, "out", "Hi Ken, it's your salesperson at the store. The Kicks SR you asked about is in — want to come see it this week?", now - 3 * HOUR);
  T(ken, "in", "Thursday after work could work. What time are you there till?", now - 25 * 60000);
  T(dana, "out", "Hi Dana, the Rogue SV you liked is in — want to see it?", ago(2) + 10 * HOUR);
  T(dana, "in", "Yes! Saturday morning?", ago(2) + 12 * HOUR, { read: true });
  T(dana, "out", "Saturday at 10 works, see you then.", ago(2) + 12.2 * HOUR);
  T(luis, "out", "Thanks again, Luis — enjoy the Sentra. If anything at all comes up, text me right here.", ago(1) + 9 * HOUR);
  T(priya, "out", "Hi Priya, looking forward to 3:00 today — the Pathfinder is washed and out front.", now - 5 * HOUR);
  T(priya, "in", "Perfect, see you then", now - 4.5 * HOUR, { read: true });

  // ---- Emails: one in, one out.
  const E = (lead, direction, subject, body, ms) => store.create("emails", { leadId: lead.id, direction, subject, body, via: direction === "out" ? "app" : "gmail", ...D, ...stamp(ms) });
  E(mei, "out", "Your Rogue SL — delivery Thursday", "Hi Mei,\n\nEverything is set for Thursday at 4. Bring your licence and the insurance binder; the mats and the cargo cover are in.\n\nSee you then.", ago(3) + 9 * HOUR);
  E(dana, "in", "Re: the Rogue", "Saturday works, can you hold the white one? My husband wants to see the Platinum too.", ago(2) + 14 * HOUR);

  // ---- Calls over the last three weeks, at the hours people pick up — and
  // one placed fifty minutes ago with no outcome yet.
  const Cl = (lead, ms, outcome, extra = {}) => store.create("calls", { leadId: lead.id, dir: "out", via: "call", at: iso(ms), outcome, notes: "", logged: outcome === "reached", ...D, ...stamp(ms), ...extra });
  Cl(carmen, at(ago(18), 10, 10), "voicemail"); Cl(carmen, at(ago(15), 16, 40), "reached", { conversationOutcome: "not_now", notes: "Spring, after tax season" });
  Cl(gavin, at(ago(17), 11, 5), "no_answer"); Cl(gavin, at(ago(14), 17, 20), "reached", { conversationOutcome: "interested", notes: "Wants to see the PRO-4X" });
  Cl(hana, at(ago(13), 9, 45), "voicemail"); Cl(hana, at(ago(9), 12, 30), "no_answer");
  Cl(kai, at(ago(42), 15, 15), "reached", { conversationOutcome: "appointment" });
  Cl(sofia, at(ago(10), 10, 50), "wrong_number");
  Cl(theo, at(ago(8), 18, 5), "reached", { conversationOutcome: "callback", notes: "Call back after the 15th" });
  Cl(marcus, at(ago(7), 11, 20), "reached", { conversationOutcome: "interested", notes: "Needs the payment under $500" });
  Cl(marcus, at(ago(3), 16, 10), "reached", { conversationOutcome: "appointment" });
  Cl(chloe, at(ago(9), 13, 35), "voicemail");
  Cl(leah, at(ago(5), 10, 25), "reached", { conversationOutcome: "not_now" });
  Cl(ken, now - 50 * 60000, "", { logged: false }); // back from the call, no outcome yet

  // ---- Appointments: today, tomorrow, and the month so far with outcomes.
  const A = (lead, when, o, ms = ago(2)) => store.create("appointments", { leadId: lead.id, customerName: lead.name, when, status: "scheduled", ...D, ...stamp(ms), ...o });
  A(priya, localAt(now, 15), { type: "testdrive", title: "Test drive", vehicle: "2023 Nissan Pathfinder SL", confirmed: true });
  A(marcus, localAt(now, 17, 30), { type: "appointment", title: "Numbers on the Rogue", vehicle: "2026 Nissan Rogue SV", confirmed: false });
  A(farah, localAt(now + DAY, 10, 30), { type: "appointment", title: "Lease options", vehicle: "2026 Nissan Pathfinder SL", confirmed: true });
  A(dana, localAt(now + 4 * DAY, 10), { type: "testdrive", title: "Test drive", vehicle: "2026 Nissan Rogue SV", confirmed: true });
  A(omar, localAt(now + 2 * DAY, 13), { type: "testdrive", title: "Test drive", vehicle: "2022 Nissan Frontier SV", confirmed: false });
  A(luis, localAt(ago(12), 10), { type: "appointment", title: "Appointment", outcome: "showed" }, ago(14));
  A(mei, localAt(ago(10), 11), { type: "testdrive", title: "Test drive", outcome: "showed" }, ago(13));
  A(ravi, localAt(ago(20), 14), { type: "testdrive", title: "Test drive", outcome: "showed" }, ago(22));
  A(tanya, localAt(ago(8), 13), { type: "testdrive", title: "Test drive", outcome: "no_show" }, ago(10));
  A(kai, localAt(ago(38), 15), { type: "appointment", title: "Appointment", outcome: "showed" }, ago(42));
  A(chloe, localAt(ago(5), 17), { type: "appointment", title: "Appointment", outcome: "no_show" }, ago(9));

  // ---- Sales: this month and last.
  const Sl = (lead, o, ms) => store.create("sales", { leadId: lead ? lead.id : null, customerName: lead ? lead.name : o.customerName, saleDate: dayOf(ms), ...D, ...stamp(ms), ...o });
  Sl(luis, { vehicle: "2026 Sentra SV", frontGross: 1450, backGross: 900, commission: 640, newUsed: "new" }, ago(2));
  Sl(mei, { vehicle: "2025 Rogue SL", frontGross: 2100, backGross: 1300, commission: 910, newUsed: "new" }, ago(4));
  Sl(ravi, { vehicle: "2023 Rogue SL", frontGross: 1900, backGross: 700, commission: 780, newUsed: "used" }, ago(6));
  Sl(kai, { vehicle: "2026 Kicks SR", frontGross: 1200, backGross: 1100, commission: 590, newUsed: "new" }, ago(36));
  Sl(null, { customerName: "Grace Lam", vehicle: "2026 Rogue SV", frontGross: 1750, backGross: 950, commission: 700, newUsed: "new" }, ago(41));

  // ---- A delivery in prep for Thursday, half the list done.
  const checklist = (store.getSettings().deliveryChecklist || ["Detail and wash", "Fuel", "Plates and registration", "Insurance binder", "Owner's manual and second key", "Set up the app and Bluetooth"]).map((label, i) => ({ label, done: i < 3 }));
  store.create("deliveries", { leadId: mei.id, customerName: mei.name, vehicle: "2025 Nissan Rogue SL", deliveryDate: dayOf(now + 2 * DAY), status: "prep", notes: "Cargo cover and all-weather mats sold — confirm they're in.", checklist, ...D, ...stamp(ago(3)) });

  // ---- To-dos: the physical ones. The queue fills from the plans below.
  const Tk = (o, ms = ago(1)) => store.create("tasks", { done: false, priority: "normal", ...D, ...stamp(ms), ...o });
  Tk({ title: "Call the bank about Marcus's approval", due: dayOf(now), priority: "high", leadId: marcus.id });
  Tk({ title: "Order all-weather mats for Mei's delivery", due: dayOf(now + DAY), leadId: mei.id });
  Tk({ title: "Pull the Pathfinder up front for Priya", due: dayOf(now) });
  Tk({ title: "Photograph the P4411 Rogue for Marketplace", due: dayOf(now + DAY) });

  // ---- Marketplace: the posts copied out of the builder, over two months.
  // The Facebook leads above named the models these posted; the scoreboard
  // lays one against the other.
  const post = (v, ms) => store.create("events", { kind: "fb_post", leadId: null, name: "", by: "rep", prompt: "", at: iso(ms), meta: { vehicleId: v.id, vehicle: `${v.year} ${v.make} ${v.model} ${v.trim}`, stock: v.stock }, ...D, ...stamp(ms) });
  post(lot.uRogue23, ago(45)); post(lot.uKicks22, ago(40)); post(lot.uRogue22, ago(30)); post(lot.uFrontier22, ago(21));
  post(lot.uMurano21, ago(20)); post(lot.uPath23, ago(17)); post(lot.uSentra21, ago(16)); post(lot.uRogue22, ago(9));
  // The log of the month's acts, dated when they happened, so Advanced
  // statistics and the week's read have something to read.
  const ev = (kind, lead, ms, meta = null) => store.create("events", { kind, leadId: lead ? lead.id : null, name: lead ? lead.name : "", by: "rep", prompt: "", at: iso(ms), ...(meta ? { meta } : {}), ...D, ...stamp(ms) });
  [priya, marcus, ken, tanya, luis, mei, ravi, chloe, omar, noah, dana, farah, carmen, gavin, hana, kai, sofia, theo, leah].forEach((l) => ev("logged", l, new Date(l.loggedAt).getTime(), { source: l.source, stage: l.stage }));
  ev("appt_set", luis, ago(14)); ev("appt_set", mei, ago(13)); ev("appt_set", ravi, ago(22)); ev("appt_set", tanya, ago(10)); ev("appt_set", kai, ago(42)); ev("appt_set", chloe, ago(9)); ev("appt_set", priya, ago(2)); ev("appt_set", marcus, ago(3)); ev("appt_set", farah, ago(1)); ev("appt_set", dana, ago(2)); ev("appt_set", omar, ago(1));
  ev("sold", luis, ago(2), { newUsed: "new" }); ev("sold", mei, ago(4), { newUsed: "new" }); ev("sold", ravi, ago(6), { newUsed: "used" });
  ev("text_out", ken, now - 3 * HOUR); ev("text_in", ken, now - 25 * 60000); ev("text_out", priya, now - 5 * HOUR); ev("text_in", priya, now - 4.5 * HOUR);

  // ---- Lists and spifs.
  const cb = createList("Callback list"); if (cb) { store.update("lists", cb.id, { demo: true }); addToList(cb.id, [theo.id, gavin.id, carmen.id]); }
  const ev2 = createList("Spring event"); if (ev2) { store.update("lists", ev2.id, { demo: true }); addToList(ev2.id, [chloe.id, tanya.id, omar.id, leah.id]); }
  const month = new Date().toISOString().slice(0, 7);
  store.create("spifs", { title: "Rogue SV — $150 a unit", amount: 150, match: "Rogue SV", target: 4, expiry: dayOf(now + 20 * DAY), notes: "", month, ...D, ...stamp(ago(5)) });
  store.create("spifs", { title: "Any certified used — $100", amount: 100, match: "Used", target: 3, expiry: dayOf(now + 20 * DAY), notes: "", month, ...D, ...stamp(ago(5)) });

  // ---- A plan running: the lead logged forty minutes ago, with the welcome
  // text in its five-minute hold and the month's touches behind it.
  startCadence(noah.id);
}
