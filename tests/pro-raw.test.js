/* MERMER PRO v9.1.2 — raw default shows the best unvalidated setup as LONG/SHORT; tested-only still gates to BEKLE. Signal only, no orders. */
const assert = require("assert"), fs = require("fs"), path = require("path"), vm = require("vm"), D = path.join(__dirname, "..");
let n = 0; const ok = (m, c) => { assert.ok(c, m); n++; };
const store = {}, el = () => new Proxy(function(){}, { get: (_, k) => k === "textContent" || k === "innerHTML" || k === "checked" || k === "value" || k === "id" || k === "className" || k === "open" ? "" : (k === "querySelectorAll" || k === "forEach" ? () => [] : el()), set: () => true, apply: () => el() });
const box = { querySelectorAll: () => [], innerHTML: "", id: "pro-box" };
const ctx = { location: { hash: "", pathname: "/", search: "" }, document: { querySelector: s => s === "#pro-box" ? box : el(), addEventListener(){}, hidden: true, body: { dataset: { pg: "pro" } } },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  fetch: () => Promise.reject(new Error("offline")), setInterval(){}, setTimeout(){}, clearInterval(){}, clearTimeout(){}, performance: { now: () => 0 },
  WebSocket: function(){ this.close = () => {}; }, console, Date, JSON, Math, confirm: () => false };
ctx.window = ctx; ctx.addEventListener = () => {}; ctx.self = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(D, "pro/ind.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(D, "pro/core.js"), "utf8"), ctx);
vm.runInContext("window.MPV = { status: { TPB: { active: false, mode: 'MKT' }, RREV: { active: true, mode: 'MKT' } }, rows: [{ key: 'TPB', mode: 'MKT', pass: false, h1: { n: 40, exp: -0.2, win: 0.4 }, h2: { n: 40, exp: -0.1, win: 0.42 } }, { key: 'RREV', mode: 'MKT', pass: true, h1: { n: 50, exp: 0.2, win: 0.55 }, h2: { n: 50, exp: 0.1, win: 0.52 } }], meta: {} };", ctx);
vm.runInContext(fs.readFileSync(path.join(D, "pro/ui.js"), "utf8"), ctx);
const M = ctx.window.MPRO, now = Date.now(), M15 = 900000;
const cand = (key, dir, pro, con) => ({ key, name: key + " kurulum", dir, pro, con, entry: 100, stop: dir > 0 ? 98 : 102, tp1: dir > 0 ? 102 : 98, tp2: dir > 0 ? 104 : 96, rr: 2, why: ["x"], inv: "—" });
const ev = (cands, ok = true) => ({ rg: { ok, r: ok ? "trend" : "chaos", why: ok ? "" : "karışık" }, cands, fam: {}, rej: cands.length ? [] : [{ key: "*", why: "yok" }] });
const d = (cands, ok = true) => ({ P: { b: [{ t: now - M15 - 60000 }], n: 1, atr: [1] }, ev: ev(cands, ok), at: now });

ok("default cfg.raw is true", M.cfg().raw === true);
const sh = M.decide(d([cand("TPB", 1, 3, 1)]));
ok("raw ON + unvalidated setup → LONG", sh.v === "LONG" && sh.unproven === true && /kanıtlanmadı/.test(sh.why) && sh.cand.key === "TPB");
ok("signal shows entry/stop/TP in the payload", sh.cand.entry === 100 && sh.cand.stop === 98 && sh.cand.tp1 === 102);
ok("backtest line is attached", /n=80/.test(sh.bt) && /isabet/.test(sh.bt) && /ort/.test(sh.bt));

const short = M.decide(d([cand("TPB", -1, 2, 0), cand("RREV", 1, 1, 0)]));
ok("best raw signal is the higher pro-con (SHORT TPB over LONG RREV)", short.v === "SHORT" && short.cand.key === "TPB");

M.setCfg({ raw: false });
ok("tested-only: unvalidated setup → BEKLE", M.decide(d([cand("TPB", 1, 3, 1)])).v === "BEKLE" && /kanıtlanmadı/.test(M.decide(d([cand("TPB", 1, 3, 1)])).why));
const off = M.decide(d([cand("RREV", -1, 2, 0)]));
ok("tested-only: validated setup → SHORT doğrulandı", off.v === "SHORT" && off.proven === true && /doğrulandı/.test(off.why));
ok("no candidates → BEKLE", M.decide(d([])).v === "BEKLE");
M.setCfg({ raw: true, kill: true });
ok("kill switch still forces BEKLE even in raw mode", M.decide(d([cand("TPB", 1, 3, 1)])).v === "BEKLE" && /ACİL/.test(M.decide(d([cand("TPB", 1, 3, 1)])).why));
M.setCfg({ kill: false, raw: true });
ok("no order/key hooks added", !/newOrder|X-MBX-APIKEY|\/fapi\/v1\/order/.test(fs.readFileSync(path.join(D, "pro/ui.js"), "utf8")));
console.log("pro-raw.test.js: " + n + " checks passed");
