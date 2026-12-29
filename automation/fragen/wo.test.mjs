// Test für app/wo.js: Nachbarländer müssen in beide Richtungen stehen - node automation/fragen/wo.test.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ctx = vm.createContext({ console, LANG: "de", Intl });
ctx.globalThis = ctx;
vm.runInContext(fs.readFileSync(path.join(HERE, "../../app/wo.js"), "utf8"), ctx);
const N = ctx.livoWoTest.near; let bad = 0;
for (const a in N) for (const b of N[a]) if (N[b] && !N[b].includes(a)) { bad++; console.log("Nur einseitig:", a, b); }
console.log(`Nachbarländer: ${Object.keys(N).length} Länder, ${bad} Fehler`);
process.exitCode = bad ? 1 : 0;
