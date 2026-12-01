// Sample data: one tap lays a made-up month over every screen — the owner
// book with reasons, the lot and the network, the programs, customers in
// play with texts, calls, outcomes, appointments, sales, a delivery, the
// Marketplace posts, lists, spifs and a plan running — and one tap removes
// all of it, plan tasks included, leaving a real record untouched.
const { launch } = require("./browser.js");
(async () => {
const APP = "http://127.0.0.1:8137";
const b = await launch();
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" })).newPage();
const errs = []; p.on("pageerror", (e) => errs.push(e.message));
const fail = (m) => { console.error("FAIL: " + m); process.exitCode = 1; };

await p.addInitScript(() => {
  localStorage.setItem("viniva:auth", JSON.stringify({ access_token: "t", refresh_token: "r", user: { id: "00000000-0000-4000-8000-000000000001", email: "p@e.com" } }));
  // One real customer and one real to-do, which the sample data must leave alone.
  const x = { createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };
  localStorage.setItem("sales-assistant:v1", JSON.stringify({
    leads: [{ id: "real1", name: "Real Customer Example", phone: "9025550000", stage: "working", vehicleInterest: "Rogue", ...x }],
    tasks: [{ id: "rt1", title: "A real to-do", due: "2026-12-31", done: false, ...x }],
    settings: { salesperson: "Parm", dealership: "O'Regan's Nissan", cloudAutoSync: false, dailyProspects: 6, goalUnits: 14, autoCadence: true, hoursTo: 23 },
  }));
});
await p.goto(APP + "/#/");
await p.waitForSelector(".nudge-slot", { state: "attached", timeout: 30000 });

// --- Load: every collection has something, every record tagged.
let s = await p.evaluate(async () => {
  const st = await import("/js/store.js"); const d = await import("/js/demo.js");
  d.loadSampleData();
  const count = (n) => st.all(n).filter((x) => x.demo).length;
  const untagged = ["leads", "vehicles", "appointments", "sales", "deliveries", "texts", "calls", "emails", "specials", "spifs", "events", "lists"].flatMap((n) => st.all(n).filter((x) => !x.demo && x.id !== "real1").map((x) => n + ":" + (x.name || x.title || x.id)));
  const demoIds = new Set(st.all("leads").filter((l) => l.demo).map((l) => l.id));
  return {
    has: d.hasSampleData(), leads: count("leads"), vehicles: count("vehicles"), network: st.all("vehicles").filter((v) => v.lot === "network").length,
    specials: count("specials"), texts: count("texts"), calls: count("calls"), open: st.all("calls").filter((c) => c.demo && !c.outcome).length,
    appts: count("appointments"), sales: count("sales"), deliveries: count("deliveries"), emails: count("emails"), posts: st.all("events").filter((e) => e.demo && e.kind === "fb_post").length,
    lists: count("lists"), spifs: count("spifs"), planTasks: st.all("tasks").filter((t) => t.leadId && demoIds.has(t.leadId) && t.cadence).length,
    untagged, real: !!st.get("leads", "real1"), realTask: !!st.get("tasks", "rt1"),
  };
});
console.log("loaded:", JSON.stringify(s));
if (!s.has || s.leads < 30 || s.vehicles < 15 || s.network < 5 || s.specials < 5 || s.texts < 6 || s.calls < 10 || s.open !== 1 || s.appts < 8 || s.sales < 4 || s.deliveries !== 1 || s.emails < 2 || s.posts < 6 || s.lists !== 2 || s.spifs !== 2) fail("every screen should have something: " + JSON.stringify(s));
if (!s.planTasks) fail("a follow-up plan should be running for a sample customer");
if (s.untagged.length) fail("every sample record is tagged demo: " + s.untagged.join(", "));
if (!s.real || !s.realTask) fail("the real records must survive loading");

// --- The screens light up: Home's Right now, the batch, Deal Radar, the scoreboard.
await p.goto(APP + "/#/"); await p.waitForTimeout(900);
s = await p.evaluate(() => [...document.querySelectorAll(".nudge-row .row-title")].map((n) => n.textContent.trim()));
console.log("home:", JSON.stringify(s));
if (!s.some((t) => /How did the call with Ken Ito go\?/.test(t))) fail("Home should ask about the open call: " + JSON.stringify(s));
await p.goto(APP + "/#/leads"); await p.waitForSelector(".today-block", { timeout: 20000 }); await p.waitForTimeout(600);
s = await p.evaluate(() => (document.querySelector(".today-block") || {}).textContent || "");
if (!/Today's \d/.test(s)) fail("Outreach should have today's batch: " + s.slice(0, 80));
s = await p.evaluate(async () => {
  const st = await import("/js/store.js"); const mp = await import("/js/mpscore.js");
  const to = new Date().toISOString().slice(0, 10), from = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
  const sb = mp.marketplaceScoreboard({ from, to, events: st.all("events"), leads: st.all("leads"), appointments: st.all("appointments"), sales: st.all("sales"), vehicles: st.all("vehicles") });
  return { posts: sb.posts, leads: sb.leads, best: sb.byModel[0] && sb.byModel[0].label, sold: sb.total.sold };
});
console.log("marketplace:", JSON.stringify(s));
if (s.posts < 6 || s.leads < 3 || !s.sold) fail("the Marketplace scoreboard should read the sample posts and leads: " + JSON.stringify(s));
await p.goto(APP + "/#/deals"); await p.waitForTimeout(1500);
s = await p.evaluate(() => ({ cards: document.querySelectorAll("#view .opp-card").length, special: /APR/.test(document.querySelector("#view").textContent) }));
console.log("deals:", JSON.stringify(s));
if (s.cards < 5 || !s.special) fail("Deal Radar should match the sample owners with a program on a match: " + JSON.stringify(s));

// --- Remove: nothing tagged remains, no orphan plan tasks, the real records stand.
s = await p.evaluate(async () => {
  const st = await import("/js/store.js"); const d = await import("/js/demo.js");
  const demoIds = new Set(st.all("leads").filter((l) => l.demo).map((l) => l.id));
  d.removeSampleData();
  const left = ["leads", "vehicles", "tasks", "appointments", "sales", "deliveries", "texts", "calls", "emails", "specials", "spifs", "events", "lists"].flatMap((n) => st.all(n).filter((x) => x.demo || (x.leadId && demoIds.has(x.leadId))).map((x) => n + ":" + x.id));
  return { has: d.hasSampleData(), left, leads: st.all("leads").length, tasks: st.all("tasks").map((t) => t.title) };
});
console.log("removed:", JSON.stringify(s));
if (s.has || s.left.length || s.leads !== 1 || s.tasks.join() !== "A real to-do") fail("removal should leave only the real records: " + JSON.stringify(s));

if (errs.length) fail("page errors: " + errs.join(" | "));
await b.close();
console.log(process.exitCode ? "FAILED" : "OK");
})().catch((e) => { console.error(e); process.exit(1); });
