// Test für eigen/klar in app/alltag.js: node automation/fragen/eigen.test.mjs - Fragen nach den eigenen Terminen in einem Zeitraum
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis; globalThis.LANG = "de";
(0, eval)(fs.readFileSync(path.join(HERE, "../../app/alltag.js"), "utf8"));
const T = [
  ["de", "Was steht heute an?", "Welche Termine habe ich heute?"], ["de", "was muss ich morgen machen", "Welche Termine habe ich morgen?"], ["de", "Was habe ich diese Woche?", "Welche Termine habe ich diese Woche?"], ["de", "was steht am wochenende an", "Welche Termine habe ich dieses Wochenende?"],
  ["de", "Was koche ich heute?", "Was koche ich heute?"], ["de", "Was mache ich am Wochenende?", "Was mache ich am Wochenende?"], ["de", "Was muss ich beachten?", "Was muss ich beachten?"],
  ["en", "What's on tomorrow?", "What's due tomorrow?"], ["en", "what do i have to do today", "What's due today?"], ["en", "What do I have to eat today?", "What do I have to eat today?"], ["en", "what is today", "What day is today"],
  ["el", "τι έχω αύριο", "Ποια ραντεβού έχω αύριο;"], ["el", "Τι έχω το Σαββατοκύριακο;", "Ποια ραντεβού έχω αυτό το Σαββατοκύριακο;"], ["es", "¿Qué tengo que hacer hoy?", "¿Qué citas tengo hoy?"], ["fr", "Qu’est-ce que j’ai demain ?", "Quels rendez-vous ai-je demain ?"],
  ["it", "cosa ho nel weekend", "Quali appuntamenti ho questo fine settimana?"], ["nl", "wat moet ik vandaag doen", "Welke afspraken heb ik vandaag?"], ["pl", "co mam w weekend", "Jakie mam terminy w weekend?"], ["pt", "o que tenho esta semana", "Quais são os meus compromissos esta semana?"],
  ["de", "Zeig mir alle Termine", "Habe ich etwas vergessen?"], ["de", "Wie lange ist mein Ausweis noch gültig?", "Wann läuft mein Ausweis ab?"], ["de", "Was habe ich am Montag?", "Welche Termine habe ich am Montag?"], ["en", "show me all my appointments", "What's coming up?"], ["en", "how long is my id valid", "When does my id expire?"],
  ["es", "¿Qué tengo el lunes?", "¿Qué citas tengo el lunes?"], ["fr", "qu'est-ce que j'ai en janvier", "Quels rendez-vous ai-je en janvier ?"], ["nl", "wanneer moet mijn auto gekeurd worden", "Wanneer is mijn APK?"], ["pl", "co mam w styczniu", "Jakie mam terminy w styczniu?"], ["tr", "pazartesi ne var", "pazartesi hangi randevularım var?"],
  ["de", "Wie lange ist Milch gültig?", "Wie lange ist Milch gültig?"], ["de", "Was mache ich am Montag?", "Was mache ich am Montag?"],
  ["tr", "bu hafta ne var", "bu hafta hangi randevularım var?"], ["tr", "yarın günlerden ne", "yarın hangi gün"]
];
let bad = 0;
for (const [l, q, w] of T) { globalThis.LANG = l; const r = globalThis.livoAlltag.klar(q); if (r !== w) { bad++; console.log(`FALSCH ${l} | ${q} | ${r} | erwartet: ${w}`); } }
console.log(`Eigene Termine: ${T.length - bad} von ${T.length} richtig`);
process.exitCode = bad ? 1 : 0;
