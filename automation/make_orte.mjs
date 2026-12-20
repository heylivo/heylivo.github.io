// heylivo: Ortsliste für das Wetter in "Frag Livo" (app/weather.js) aus GeoNames bauen.
//   node automation/make_orte.mjs <cities1000.txt>       schreibt app/orte/<kürzel>.json
// Quelle: https://download.geonames.org/export/dump/cities1000.zip - GeoNames, CC BY 4.0 (Quelle nennen).
// Die App lädt nur die eine kleine Datei, in der der gefragte Ort steht: Dateiname = die ersten zwei Buchstaben
// des vereinfachten Namens ("Köln" -> "ko"), als Zeichennummern ("6b-6f.json"), damit es auch griechisch geht.
// Inhalt: { z: [Zeitzonen], o: [[Breite*100, Länge*100, Zeitzone, Land, Einwohner/1000, Name], …], p: { "koln": Nummer in o oder [Nummern] } }
// Europa, Türkei, Zypern und der Kaukasus ab 1.000 Einwohnern, die übrige Welt ab 15.000.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// MUSS gleich bleiben wie ortKey() in app/weather.js (der Test vergleicht beide)
export function ortKey(s) {
  return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/ß/g, "ss").replace(/ł/g, "l").replace(/ı/g, "i").replace(/ς/g, "σ").replace(/ø/g, "o").replace(/đ|ð/g, "d")
    .replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/þ/g, "th").replace(/[^a-zα-ω]+/g, " ").trim();
}
export function shardOf(key) { return Array.from(key.replace(/ /g, "").slice(0, 2)).map((c) => c.codePointAt(0).toString(16)).join("-"); }

const NEAR = new Set(("DE AT CH LI LU BE NL FR ES PT IT GR CY TR PL GB IE DK SE NO FI IS EE LV LT CZ SK HU SI HR BA RS ME MK AL BG RO MD UA XK MT " +
  "AD MC SM VA BY GE AM AZ GI JE GG IM FO").split(" "));
const MAX_PER_NAME = 6;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const names = new Map(); // Schlüssel -> Map(id -> Ort)
  let places = 0;
  for (const line of readFileSync(process.argv[2], "utf8").split("\n")) {
    const c = line.split("\t");
    if (c.length < 18) continue;
    const [id, name, ascii, alt, lat, lon, , code, cc] = c, pop = +c[14] || 0, tz = c[17];
    if (/^(PPLH|PPLQ|PPLW|PPLCH)$/.test(code) || !tz || !(NEAR.has(cc) || pop >= 15000)) continue;
    places++;
    // Stadtteile (PPLX) gehen einem gleichnamigen Ort nach
    const o = { id, lat: Math.round(lat * 100), lon: Math.round(lon * 100), tz, cc, pop, rank: code === "PPLX" ? pop / 50 : pop, name };
    const add = (n, main) => {
      const k = ortKey(n);
      if (k.replace(/ /g, "").length < 2 || k.length > 40 || /[a-z]/.test(k) === /[α-ω]/.test(k)) return; // nur lateinisch ODER griechisch
      if (!names.has(k)) names.set(k, new Map());
      const m = names.get(k), old = m.get(id);
      if (!old) m.set(id, { o, main }); else if (main) old.main = true;
    };
    add(name, true); add(ascii, true);
    // andere Schreibweisen und Sprachen: ohne Kürzel ("CGN"); bei kleinen Orten nur griechische Namen und wenige lateinische
    const others = alt.split(",").filter((n) => n && !/^[A-Z]{2,4}$/.test(n) && /^[\p{Script=Latin}\p{Script=Greek}\p{M}\s'’.\-()/]+$/u.test(n));
    (pop >= 10000 || cc === "GR" || cc === "CY" ? others : others.slice(0, 5)).forEach((n) => add(n, false));
  }
  const shards = new Map();
  for (const [k, m] of names) {
    // Bei gleichem Namen: der größere Ort zuerst; ein Ort, der wirklich so heißt, vor einem, der nur auch so genannt wird
    const list = [...m.values()].sort((a, b) => b.o.rank * (b.main ? 3 : 1) - a.o.rank * (a.main ? 3 : 1)).slice(0, MAX_PER_NAME).map((x) => x.o);
    const s = shardOf(k);
    if (!shards.has(s)) shards.set(s, { z: [], o: [], p: {}, ids: new Map() });
    const d = shards.get(s);
    const nums = list.map((o) => {
      if (!d.ids.has(o.id)) {
        let z = d.z.indexOf(o.tz); if (z < 0) z = d.z.push(o.tz) - 1;
        d.ids.set(o.id, d.o.push([o.lat, o.lon, z, o.cc, Math.round(o.pop / 1000), o.name]) - 1);
      }
      return d.ids.get(o.id);
    });
    d.p[k] = nums.length === 1 ? nums[0] : nums;
  }
  const out = join(dirname(fileURLToPath(import.meta.url)), "..", "app", "orte");
  if (existsSync(out)) rmSync(out, { recursive: true });
  mkdirSync(out, { recursive: true });
  const sizes = [];
  for (const [s, d] of shards) { const j = JSON.stringify({ z: d.z, o: d.o, p: d.p }); writeFileSync(join(out, s + ".json"), j); sizes.push([Buffer.byteLength(j), s]); }
  sizes.sort((a, b) => b[0] - a[0]);
  console.log(`${places} Orte, ${names.size} Namen, ${shards.size} Dateien, ${(sizes.reduce((n, x) => n + x[0], 0) / 1e6).toFixed(1)} MB, größte: ${sizes.slice(0, 4).map((x) => x[1] + " " + Math.round(x[0] / 1000) + " KB").join(", ")}`);
}
