// heylivo: Bilder "Was Frag Livo kann" für Instagram bauen (1080 x 1350, Stil von templates/card.html, mit Sprechblasen).
//   node automation/frag/bauen.mjs   -> <Sprache>-<id>.jpg; der Plan steht in frag.csv
// Texte: texte.json. Die Antwort im Bild kommt immer wörtlich aus dem Fragenkatalog (nr), satz = nur die ersten Sätze.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "../.."), T = JSON.parse(fs.readFileSync(HERE + "/texte.json", "utf8"));
const LOGO = "data:image/png;base64," + fs.readFileSync(ROOT + "/automation/assets/logo.png").toString("base64"), CTA = { de: "30 Tage kostenlos", en: "30 days free" };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), css = /<style>([\s\S]*?)<\/style>/.exec(fs.readFileSync(ROOT + "/automation/templates/card.html", "utf8"))[1], font = fs.readFileSync(ROOT + "/automation/templates/card.html", "utf8").match(/<link[^>]+>/g).join("");
const cat = (l) => new Map(fs.readdirSync(`${ROOT}/app/fragen/${l}`).filter((f) => f.endsWith(".json")).flatMap((f) => JSON.parse(fs.readFileSync(`${ROOT}/app/fragen/${l}/${f}`, "utf8")).map((e) => [e.i, e.a]))), K = { de: cat("de"), en: cat("en") };
function html(x, l) {
  const t = x[l]; let a = x.nr ? K[l].get(x.nr) : ""; if (x.nr && !a) throw new Error("Antwort fehlt: " + x.nr);
  if (x.satz) a = a.match(/[^.!?]+[.!?]+/g).slice(0, x.satz).join("").trim();
  const size = t.hook.length <= 26 ? 100 : t.hook.length <= 38 ? 88 : 80;
  return `<!doctype html><html lang="${l}"><meta charset="utf-8">${font}<style>${css.replace("__HOOK_SIZE__", size)}
  .pill{margin:52px 0 26px}.sub{margin-top:24px}.chat{margin:auto 0;padding:26px 0 0;display:flex;flex-direction:column;gap:26px}
  .me{align-self:flex-end;max-width:760px;padding:26px 36px;border-radius:38px 38px 10px 38px;background:rgba(13,19,48,.34);font-size:36px;line-height:1.32;font-weight:700}
  .li{display:flex;align-items:flex-end;gap:20px;max-width:880px}.li img{flex:none;width:76px;height:76px;border-radius:22px;background:#fff}
  .li div.b{padding:30px 38px;border-radius:38px 38px 38px 10px;background:#fff;color:#0d1330;font-size:36px;line-height:1.4;font-weight:500;box-shadow:0 34px 70px -26px rgba(15,10,70,.55)}
  .plus{display:inline-block;margin-top:22px;padding:14px 28px;border-radius:16px;background:linear-gradient(100deg,#3062f9,#8a3cf5);color:#fff;font-size:30px;font-weight:700}
  .chips{display:flex;flex-wrap:wrap;gap:14px}.chips span{padding:11px 24px;border-radius:999px;background:#eef1ff;color:#3a35d8;font-size:31px;font-weight:700}.foot{margin-top:20px}</style>
  <div class="card"><div class="brand"><img src="${LOGO}" alt="">heylivo</div><div class="pill">${esc(t.pill)}</div><h1 class="hook">${esc(t.hook)}</h1><p class="sub">${esc(t.sub)}</p>
  <div class="chat"><div class="me">${esc(t.q)}</div><div class="li"><img src="${LOGO}" alt=""><div class="b">${t.chips ? `<div class="chips">${t.chips.map((c) => `<span>${esc(c)}</span>`).join("")}</div>` : esc(a)}${t.plus ? `<br><span class="plus">+ ${esc(t.plus)}</span>` : ""}</div></div></div>
  <div class="foot"><span>heylivo.com</span><span class="cta">${CTA[l]}</span></div></div></html>`;
}
const w = (ms) => new Promise((r) => setTimeout(r, ms)), dir = fs.mkdtempSync(path.join(os.tmpdir(), "frag-")), P = 9377;
const p = spawn(process.env.EDGE || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless=new", "--disable-gpu", "--remote-debugging-port=" + P, "--user-data-dir=" + dir, "about:blank"], { stdio: "ignore" });
let t; for (let i = 0; i < 40 && !t; i++) { await w(400); try { t = (await (await fetch(`http://127.0.0.1:${P}/json`)).json()).find((x) => x.type === "page"); } catch {} }
const s = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (s.onopen = r)); let n = 0; const wait = {};
s.onmessage = (m) => { const d = JSON.parse(m.data); if (wait[d.id]) wait[d.id](d.result); };
const c = (method, params = {}) => new Promise((r) => { wait[++n] = r; s.send(JSON.stringify({ id: n, method, params })); });
await c("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1350, deviceScaleFactor: 1, mobile: false });
for (const x of T) for (const l of ["de", "en"]) {
  const f = `${dir}/x.html`; fs.writeFileSync(f, html(x, l)); await c("Page.navigate", { url: "file:///" + f.replace(/\\/g, "/") }); await w(900);
  const ok = (await c("Runtime.evaluate", { expression: `document.fonts.ready.then(()=>{const c=document.querySelector(".chat"),a=document.querySelector(".sub").getBoundingClientRect(),b=c.firstElementChild.getBoundingClientRect(),z=c.lastElementChild.getBoundingClientRect(),f=document.querySelector(".foot").getBoundingClientRect();return [document.fonts.check('700 30px "Plus Jakarta Sans"'),b.top-a.bottom>10,f.top-z.bottom>5,f.bottom<1300].join()})`, awaitPromise: true, returnByValue: true })).result.value;
  let shot, old; do { old = shot?.data; shot = await c("Page.captureScreenshot", { format: "jpeg", quality: 92 }); } while (shot.data !== old); /* bis zwei Aufnahmen gleich sind */ fs.writeFileSync(`${HERE}/${l}-${x.id}.jpg`, Buffer.from(shot.data, "base64")); console.log(l, x.id, ok);
}
s.send(JSON.stringify({ id: 9999, method: "Browser.close" })); await w(600); p.kill(); process.exit();
