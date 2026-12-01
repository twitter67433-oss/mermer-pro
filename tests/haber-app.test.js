/* MERMER PRO v9.1.1 — HABER integration checks (module tests: tests/haber.test.js) */
const assert = require("assert"), fs = require("fs"), path = require("path"), vm = require("vm"), D = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(D, f), "utf8"); let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const html = rd("index.html"), boot = rd("haber-boot.js");
ok(JSON.parse(rd("version.json")).v === "9.1.1" && rd("appv.js").includes('"9.1.1"'), "version 9.1.1");
ok(/data-go="meme">MEME<\/button><button type="button" data-go="haber">HABER<\/button>/.test(html), "HABER tab in nav");
ok(/<section id="haber" class="panel holo show hb" data-pgs="haber"/.test(html), "HABER section visible only on the haber page"); ok(/haber: "haber"/.test(rd("nav.js")), "nav knows the page (#haber)");
for (const f of ["haber.js", "haber-data.js", "haber-boot.js", "haber.css"]) ok(fs.existsSync(path.join(D, f)) && html.includes(f + "?v=9.1.1"), f + " shipped, cache-busted");
ok(html.indexOf("haber-data.js") < html.indexOf("haber.js?") && html.indexOf("haber.js?") < html.indexOf("haber-boot.js"), "load order");
const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1]; ok(/script-src 'self'/.test(csp) && !/script-src[^;]*unsafe/.test(csp), "script-src still strict"); ok(/connect-src [^;]*\bhttps:/.test(csp), "CSP connect-src already allows https: → rss2json / binance.com / gdelt / fapi GET (no CSP change needed)");
ok(!/style="/.test(rd("haber.js").replace(/\/\*[\s\S]*?\*\//g, "")), "no inline style attrs");
// no coupling with trading / MEME code
for (const f of ["pro/core.js", "pro/ui.js", "pro/ind.js", "meme.js", "exec.js", "copy.js", "pump.js", "auto.js", "bot.js", "trade.js", "bkeys.js", "bfxsafe.js", "agentcore.js", "agents.js", "psim.js", "sert.js", "sinyal.js", "aksiyon.js", "engine.js", "smart.js"]) ok(!/window\.HABER|HABER\.|HABER_DATA|haber\.js|haber-data|haber-boot|#haber/.test(rd(f)), f + " does not reference the HABER module");
ok(!/exec|order|trade|MEME|EXEC/.test(boot.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\.exec\(/g, "")), "boot has no order/MEME hooks");
// run the boot with stubs: prefix neon., coins = watch list + selected + (BTC added by the module), only on the haber page
{ const store = { "neon.sinyal.watch": JSON.stringify({ list: ["RIVERUSDT", "BLESSUSDT"] }), "neon.scalp.sym": "ETHUSDT", "neon.can.sym": "AKEUSDT" }; let opt = null, mounts = 0, refresh = 0, obs = null;
  const body = { dataset: { pg: "short" } }, win = { HABER: { mount: (el, o) => { opt = o; mounts++; return { refresh: () => refresh++ }; } } }, doc = { getElementById: () => ({}), body };
  const ctx = { window: win, document: doc, localStorage: { getItem: k => (k in store ? store[k] : null), setItem(){} }, MutationObserver: function(cb){ obs = cb; this.observe = () => {}; } }; ctx.window.document = doc; vm.runInNewContext(boot, ctx);
  ok(mounts === 0, "not mounted while on another page"); body.dataset.pg = "haber"; obs(); ok(mounts === 1 && opt.prefix === "neon.", "mounts on haber with neon. prefix"); obs(); ok(mounts === 1 && refresh === 1, "re-entering refreshes, no double mount");
  ok(JSON.stringify(opt.coins().sort()) === JSON.stringify(["AKE", "BLESS", "ETH", "RIVER"]), "highlight coins from the app's watch/selected keys: " + opt.coins()); }
// storage namespace: with ns.js loaded first, HABER keys land under mpro: (the original app's data is never touched)
{ const raw = {}, W = { }; const S = { length: 0, getItem: k => (k in raw ? raw[k] : null), setItem: (k, v) => { raw[k] = String(v); }, removeItem: k => { delete raw[k]; }, key: i => Object.keys(raw)[i] };
  Object.defineProperty(S, "length", { get: () => Object.keys(raw).length }); W.localStorage = S; W.sessionStorage = { getItem(){ return null; }, setItem(){}, removeItem(){}, key(){ return null; }, length: 0 }; vm.runInNewContext(rd("ns.js"), { window: W });
  const H = require("../haber.js"), E = H.create({ fetch: async () => ({ ok: false, status: 500, json: async () => ({}) }), storage: W.localStorage, prefix: "neon.", now: () => Date.UTC(2026, 11, 1) }); E.setFilter("TRUMP");
  ok(Object.keys(raw).length === 1 && Object.keys(raw)[0] === "mpro:neon.haber.cfg", "HABER key stored as mpro:neon.haber.cfg: " + Object.keys(raw)); }
// translation: keyless endpoints only, nothing secret in the shipped HABER files
{ const all = ["haber.js", "haber-boot.js", "haber-data.js"].map(f => rd(f)).join("\n"); ok(/translate\.googleapis\.com\/translate_a\/single\?client=gtx/.test(all) && /api\.mymemory\.translated\.net\/get/.test(all), "translation endpoints present");
  ok(!/[?&](?:key|api_key|apikey|token|de)=|Bearer |AIza[0-9A-Za-z_-]{20,}/i.test(all), "no translation key / token / email param anywhere"); }
console.log("haber-app.test.js: " + n + " checks passed");
