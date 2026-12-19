// Vorlagen. Jede Vorlage fragt so wenig wie möglich ab und rechnet daraus aus:
// due = Fälligkeit, every = Wiederholung in Monaten (0 = einmalig), lead = wie
// viele Tage vorher erinnert wird.
// from: "done" = nächster Termin zählt ab dem Tag, an dem man "Erledigt" tippt
// (z. B. Zahnarzt), sonst ab der alten Fälligkeit (z. B. TÜV).
// renew: Dokumente bekommen beim Erneuern ein neues "Gültig bis"-Datum.
// dateMeans: was ein gesprochenes Datum in der Vergangenheit bedeutet ("last" = letztes Mal,
// "start" = Vertragsbeginn, "birth" = Geburt). Ein Datum in der Zukunft ist dann direkt der Termin.
// only: Vorlage nur in dieser Sprache (deutsche Regeln wie Kfz-Versicherung bis 30.11.).
// Die Texte stehen unten in TPL_TEXT, je Sprache.

// icon = Name eines Linien-Symbols aus icons.js (Lucide), tone = Farbe: c Livo Cyan, b Livo Blue, p Livo Purple
// (abwechselnd in der Reihenfolge der Auswahl, damit nebeneinander nie zwei gleiche stehen)
var CATEGORIES = [
  { id: "doc", icon: "id-card", tone: "c" },
  { id: "car", icon: "car-front", tone: "b" },
  { id: "contract", icon: "file-text", tone: "p" },
  { id: "health", icon: "stethoscope", tone: "c" },
  { id: "family", icon: "users", tone: "b" },
  { id: "travel", icon: "plane", tone: "p" },
  { id: "money", icon: "wallet", tone: "c" },
  { id: "appt", icon: "calendar-check", tone: "b" },
  { id: "life", icon: "house", tone: "c" },
  { id: "own", icon: "pencil", tone: "p" },
  { id: "mine", icon: "star", tone: "c" } // die eine eigene Kategorie des Nutzers (MY_CAT), nur wenn angelegt
];

// Eigene Kategorie mit genau einer Unterkategorie, z. B. "George Kalender" / "Meine wichtigen Termine".
// Beide Namen stehen im Konto (user_metadata myCat / mySub, account.js) und lassen sich jederzeit umbenennen.
var MY_CAT = { cat: "", sub: "" };

// Wiederholung: Monate ("m12") oder Tage ("d7"), "0" = einmalig, dazu "custom" = eigene Angabe.
// Gespeichert wird every (Monate) bzw. everyDays (Tage) - nie beides.
var REPEAT_OPTIONS = ["0", "d1", "d7", "d14", "m1", "m3", "m6", "m12", "m24", "m36", "m120"];
function repeatOptionText(v) { return t("everyopt." + (v.charAt(0) === "m" ? v.slice(1) : v)); }
function parseRepeatValue(v) {
  var m = /^([md])(\d+)$/.exec(String(v || ""));
  return { every: m && m[1] === "m" ? +m[2] : 0, everyDays: m && m[1] === "d" ? +m[2] : 0 };
}
function repeatValue(r) { return r.everyDays > 0 ? "d" + r.everyDays : r.every > 0 ? "m" + r.every : "0"; }
// Fahrzeugprüfung: in den Niederlanden (APK) und Polen bei älteren Autos jedes Jahr, sonst meist alle 2 Jahre
var TUEV_EVERY = { nl: 12, pl: 12 };

function months(v, def) { var n = parseInt(v, 10); return n > 0 ? n : def; }
function dated(v) { return { due: fromISO(v.date), every: 0 }; }
// Jedes Jahr am selben Tag (Geburtstag, Hochzeitstag) - das Jahr im Datum ist egal
function yearly(v) { var d = fromISO(v.date); return { due: nextYearly(d.getMonth() + 1, d.getDate()), every: 12 }; }

var TEMPLATES = [
  // Ausweise & Dokumente
  { id: "personalausweis", cat: "doc", lead: 90, renew: true, fields: [{ key: "date", type: "date" }], compute: dated },
  { id: "reisepass", cat: "doc", lead: 180, renew: true, fields: [{ key: "date", type: "date" }], compute: dated },
  { id: "fuehrerschein", cat: "doc", lead: 90, renew: true, fields: [{ key: "date", type: "date" }], compute: dated },
  { id: "aufenthaltstitel", cat: "doc", lead: 90, renew: true, fields: [{ key: "date", type: "date" }], compute: dated },

  // Auto
  {
    id: "tuev", cat: "car", lead: 30, fields: [{ key: "month", type: "month" }],
    compute: function (v) { return { due: endOfMonth(v.month), every: TUEV_EVERY[LANG] || 24 }; }
  },
  {
    id: "kfzversicherung", cat: "car", lead: 30, only: "de", fields: [],
    compute: function () { return { due: nextYearly(11, 30), every: 12 }; }
  },
  {
    id: "inspektion", cat: "car", lead: 14, from: "done", fields: [{ key: "date", type: "date" }],
    compute: function (v) { return { due: fromISO(v.date), every: 12 }; }
  },
  {
    id: "reifen", cat: "car", lead: 14, only: "de", fields: [],
    compute: function () {
      var a = nextYearly(10, 1), b = nextYearly(4, 1);
      return { due: a < b ? a : b, every: 6 };
    }
  },

  // Verträge & Versicherungen
  {
    id: "handy", cat: "contract", lead: 45, dateMeans: "start",
    fields: [{ key: "what", type: "text", optional: true }, { key: "start", type: "date" }, { key: "term", type: "months", value: 24 }],
    compute: function (v) { return { due: addMonths(fromISO(v.start), months(v.term, 24)), every: 0 }; }
  },
  {
    id: "versicherung", cat: "contract", lead: 30,
    fields: [{ key: "what", type: "text", optional: true }, { key: "end", type: "date" }, { key: "notice", type: "months", value: 3 }],
    compute: function (v) { return { due: addMonths(fromISO(v.end), -months(v.notice, 3)), every: 12 }; }
  },
  {
    id: "strom", cat: "contract", lead: 30, dateMeans: "start",
    fields: [{ key: "what", type: "text", optional: true }, { key: "start", type: "date" }, { key: "term", type: "months", value: 12 }],
    compute: function (v) { return { due: addMonths(fromISO(v.start), months(v.term, 12)), every: 12 }; }
  },
  {
    id: "abo", cat: "contract", lead: 30, dateMeans: "start",
    fields: [{ key: "what", type: "text", optional: true }, { key: "start", type: "date" }, { key: "term", type: "months", value: 12 }],
    compute: function (v) { return { due: addMonths(fromISO(v.start), months(v.term, 12)), every: 0 }; }
  },

  // Gesundheit
  {
    id: "zahnarzt", cat: "health", lead: 14, from: "done", dateMeans: "last", fields: [{ key: "date", type: "date" }],
    compute: function (v) { return { due: addMonths(fromISO(v.date), 6), every: 6 }; }
  },
  {
    id: "checkup", cat: "health", lead: 30, from: "done", dateMeans: "last", fields: [{ key: "date", type: "date" }],
    compute: function (v) { return { due: addMonths(fromISO(v.date), 36), every: 36 }; }
  },
  {
    id: "tetanus", cat: "health", lead: 60, from: "done", dateMeans: "last", fields: [{ key: "date", type: "date" }],
    compute: function (v) { return { due: addMonths(fromISO(v.date), 120), every: 120 }; }
  },
  {
    // also: steht zusätzlich in der Auswahl unter "Termine" (Symbol bleibt das von Gesundheit)
    id: "arzttermin", cat: "health", also: "appt", lead: 1,
    fields: [{ key: "who", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },

  // Familie & Kinder
  {
    id: "geburtstag", cat: "family", lead: 7,
    fields: [{ key: "who", type: "text", optional: true }, { key: "date", type: "date" }], compute: yearly
  },
  { id: "hochzeitstag", cat: "family", lead: 7, fields: [{ key: "date", type: "date" }], compute: yearly },
  // Nur als Vorschlag nach einem Geburtstag oder Hochzeitstag ("Livo denkt mit", FOLLOW in app.js),
  // nicht in der Auswahl. Fällig 5 Tage vor dem Tag, Erinnerung 5 Tage davor.
  { id: "geschenk", cat: "family", icon: "gift", hidden: true, lead: 5, fields: [{ key: "date", type: "date" }], compute: dated },
  {
    id: "kinderarzt", cat: "family", lead: 7,
    fields: [{ key: "who", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    id: "schule", cat: "family", lead: 7,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    id: "kinderpass", cat: "family", lead: 90, renew: true,
    fields: [{ key: "who", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    // Elterngeld gibt es rückwirkend nur für 3 Lebensmonate: Frist = Geburt + 3 Monate
    id: "elterngeld", cat: "family", lead: 30, only: "de", dateMeans: "birth", fields: [{ key: "date", type: "date" }],
    compute: function (v) { return { due: addMonths(fromISO(v.date), 3), every: 0 }; }
  },

  // Reisen & Urlaub
  {
    id: "reise", cat: "travel", lead: 14,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    // Urlaubstage vom Arbeitgeber: Zeitraum von-bis (due = erster Tag, end = letzter Tag, Spalte due_end aus 0018).
    // Die Karte zählt die Arbeitstage ohne Wochenenden und Feiertage; erinnert wird eine Woche vor dem ersten Tag.
    id: "urlaubstage", cat: "travel", lead: 7, range: true,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }, { key: "until", type: "date" }],
    compute: function (v) { return { due: fromISO(v.date), end: fromISO(v.until), every: 0 }; }
  },
  {
    // Livo erinnert am Tag vor dem Abflug - dann ist der Online-Check-in meist offen
    id: "checkin", cat: "travel", lead: 1,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    id: "storno", cat: "travel", lead: 3,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    // Manche Impfungen brauchen mehrere Termine: Frist = Abreise - 6 Wochen
    id: "reiseimpfung", cat: "travel", lead: 7, fields: [{ key: "date", type: "date" }],
    compute: function (v) { return { due: addDays(fromISO(v.date), -42), every: 0 }; }
  },
  {
    id: "einreise", cat: "travel", lead: 60, renew: true,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    id: "reiseversicherung", cat: "travel", lead: 30,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }],
    compute: function (v) { return { due: fromISO(v.date), every: 12 }; }
  },

  // Geld & Steuern
  {
    id: "rechnung", cat: "money", lead: 3,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    id: "steuer", cat: "money", lead: 45, only: "de", fields: [],
    compute: function () { return { due: nextYearly(7, 31), every: 12 }; }
  },
  {
    // Steuern & Abgaben mit eigenem Datum (Kfz-Steuer, Grundsteuer, ENFIA …), vorbelegt jährlich.
    // not: nicht auf Deutsch - dort steht an dieser Stelle die Steuererklärung (so hat jede Sprache 4 Vorlagen)
    id: "abgabe", cat: "money", lead: 14, not: "de",
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }, { key: "every", type: "repeat", value: "m12" }],
    compute: function (v) {
      var r = v.every && typeof v.every === "object" ? v.every : parseRepeatValue(v.every);
      return { due: fromISO(v.date), every: r.every, everyDays: r.everyDays };
    }
  },
  {
    // Bank- oder Kreditkarte: gültig bis Ende des Monats auf der Karte. Erneuern wie bei Ausweisen (neues Datum).
    id: "karte", cat: "money", lead: 30, renew: true,
    fields: [{ key: "what", type: "text", optional: true }, { key: "month", type: "month" }],
    compute: function (v) { return { due: endOfMonth(v.month), every: 0 }; }
  },
  {
    // Ende der Zinsbindung (Baufinanzierung) oder Kreditlaufzeit: ein halbes Jahr vorher vergleichen
    id: "kredit", cat: "money", lead: 180,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },

  // Termine
  {
    id: "termin", cat: "appt", lead: 1,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    id: "behoerde", cat: "appt", lead: 2,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    id: "handwerker", cat: "appt", lead: 1,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    id: "friseur", cat: "appt", lead: 1,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },

  // Alltag
  {
    // Online gekauft: meist 14 Tage Widerrufsrecht ab Erhalt der Ware, viele Shops geben 30 Tage.
    // Ein gesagtes Datum in der Zukunft ist direkt der letzte Rückgabetag (dateMeans).
    id: "rueckgabe", cat: "life", lead: 3, dateMeans: "start",
    fields: [{ key: "what", type: "text", optional: true }, { key: "start", type: "date" }, { key: "days", type: "days", value: 14 }],
    compute: function (v) { return { due: addDays(fromISO(v.start), months(v.days, 14)), every: 0 }; }
  },
  {
    // Gewährleistung beim Händler meist 2 Jahre ab Kauf; eine Herstellergarantie steht im Garantieschein
    id: "garantie", cat: "life", lead: 30, dateMeans: "start",
    fields: [{ key: "what", type: "text", optional: true }, { key: "start", type: "date" }, { key: "term", type: "months", value: 24 }],
    compute: function (v) { return { due: addMonths(fromISO(v.start), months(v.term, 24)), every: 0 }; }
  },
  {
    id: "verliehen", cat: "life", lead: 3,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    // Auf Rückruf, Antwort, Erstattung oder Lieferung warten: Livo erinnert am Tag selbst ans Nachhaken
    id: "nachhaken", cat: "life", lead: 0,
    fields: [{ key: "what", type: "text", optional: true }, { key: "date", type: "date" }], compute: dated
  },
  {
    // Deutschland: innerhalb von 2 Wochen nach dem Einzug anmelden (Bundesmeldegesetz § 17)
    id: "umzug", cat: "life", lead: 10, only: "de", fields: [{ key: "date", type: "date" }],
    compute: function (v) { return { due: addDays(fromISO(v.date), 14), every: 0 }; }
  },

  // Eigene
  {
    id: "eigene", cat: "own", lead: 14,
    fields: [{ key: "title", type: "text" }, { key: "date", type: "date" }, { key: "every", type: "repeat", value: "0" }],
    compute: function (v) {
      var r = v.every && typeof v.every === "object" ? v.every : parseRepeatValue(v.every);
      return { due: fromISO(v.date), every: r.every, everyDays: r.everyDays };
    }
  },
  // Unterkategorie der eigenen Kategorie: dasselbe Formular wie "Eigene Frist"
  {
    id: "meine", cat: "mine", lead: 14,
    fields: [{ key: "title", type: "text" }, { key: "date", type: "date" }, { key: "every", type: "repeat", value: "0" }],
    compute: function (v) {
      var r = v.every && typeof v.every === "object" ? v.every : parseRepeatValue(v.every);
      return { due: fromISO(v.date), every: r.every, everyDays: r.everyDays };
    }
  }
];

// Texte je Sprache: title, hint, labels/ph (Feldbeschriftung/Beispiel je Feld),
// name = Titel mit {what} (Anbieter, Arzt, …), name0 = Titel ohne
var TPL_TEXT = {
  de: {
    cat: { doc: "Ausweise & Dokumente", car: "Auto", contract: "Verträge & Versicherungen", health: "Gesundheit", family: "Familie & Kinder", travel: "Reisen & Urlaub", money: "Geld & Steuern", appt: "Termine", life: "Alltag", own: "Eigene" },
    geburtstag: { title: "Geburtstag", hint: "Livo erinnert dich jedes Jahr eine Woche vorher – Zeit genug für ein Geschenk.", labels: { who: "Wer hat Geburtstag?", date: "Geburtstag (das Jahr ist egal)" }, ph: { who: "z. B. Mama, Anna" }, name: "Geburtstag {what}", name0: "Geburtstag" },
    hochzeitstag: { title: "Hochzeitstag", hint: "Livo erinnert dich jedes Jahr eine Woche vorher.", labels: { date: "Hochzeitsdatum (das Jahr ist egal)" }, name0: "Hochzeitstag" },
    geschenk: { title: "Geschenk besorgen", hint: "Livo erinnert dich 10 Tage vor dem großen Tag – genug Zeit, auch online zu bestellen.", name: "Geschenk – {what}", name0: "Geschenk besorgen" },
    kinderarzt: { title: "Kinderarzt (U-Untersuchung, Impfung)", hint: "Die U-Untersuchungen stehen im gelben Kinderuntersuchungsheft, die Impfungen im Impfpass – den Termin am besten früh ausmachen.", labels: { who: "Für wen?", date: "Termin am" }, ph: { who: "z. B. Lena" }, name: "Kinderarzt – {what}", name0: "Kinderarzt" },
    schule: { title: "Kita & Schule", hint: "Für Anmeldungen gibt es oft feste Fristen – lieber früh eintragen.", labels: { what: "Was?", date: "Datum" }, ph: { what: "z. B. Elternabend, Kita-Anmeldung" }, name: "{what}", name0: "Kita & Schule" },
    kinderpass: { title: "Ausweis / Pass (Kind)", hint: "Kinder brauchen für Reisen ein eigenes Dokument. Neue Ausweise rechtzeitig beantragen – das dauert einige Wochen.", labels: { who: "Für wen?", date: "Gültig bis" }, ph: { who: "z. B. Lena" }, name: "Ausweis / Pass – {what}", name0: "Ausweis / Pass (Kind)" },
    elterngeld: { title: "Elterngeld beantragen", hint: "Elterngeld gibt es rückwirkend nur für die letzten 3 Lebensmonate vor dem Antrag – am besten in den ersten Wochen nach der Geburt beantragen.", labels: { date: "Geburtstag des Kindes" }, name0: "Elterngeld beantragen" },
    personalausweis: { title: "Personalausweis", hint: "Neuen Ausweis rechtzeitig beim Bürgeramt beantragen – die Herstellung dauert einige Wochen.", labels: { date: "Gültig bis" } },
    reisepass: { title: "Reisepass", hint: "Viele Länder verlangen bei der Einreise noch mindestens 6 Monate Gültigkeit.", labels: { date: "Gültig bis" } },
    fuehrerschein: { title: "Führerschein", hint: "Der EU-Kartenführerschein muss alle 15 Jahre erneuert werden.", labels: { date: "Gültig bis (Feld 4b auf der Karte)" } },
    aufenthaltstitel: { title: "Aufenthaltstitel", hint: "Die Verlängerung früh bei der Ausländerbehörde beantragen – Termine sind oft knapp.", labels: { date: "Gültig bis" } },
    tuev: { title: "TÜV / Hauptuntersuchung", hint: "Steht auf der Plakette am hinteren Kennzeichen. Danach meist alle 2 Jahre.", labels: { month: "Nächste HU laut Plakette (Monat und Jahr)" }, ph: { month: "z. B. 2027-04" } },
    kfzversicherung: { title: "Kfz-Versicherung wechseln", hint: "Die meisten Kfz-Versicherungen laufen bis 31.12. – kündigen oder wechseln geht bis 30.11." },
    inspektion: { title: "Inspektion / Auto-Service", hint: "Steht im Serviceheft oder wird im Auto-Display angezeigt.", labels: { date: "Nächste Inspektion fällig am" } },
    reifen: { title: "Reifenwechsel", hint: "Faustregel „von O bis O“: Winterreifen von Oktober bis Ostern." },
    handy: {
      title: "Handy- / Internetvertrag", hint: "Nach der Mindestlaufzeit kannst du meist jederzeit mit 1 Monat Frist kündigen – ein guter Zeitpunkt, Preise zu vergleichen.",
      labels: { what: "Anbieter", start: "Vertragsbeginn", term: "Mindestlaufzeit (Monate)" }, ph: { what: "z. B. Telekom" },
      name: "Handyvertrag {what} – Laufzeit endet", name0: "Handy- / Internetvertrag – Laufzeit endet"
    },
    versicherung: {
      title: "Versicherung (Hausrat, Haftpflicht …)", hint: "Bis zu diesem Tag muss deine Kündigung beim Versicherer angekommen sein. Sonst verlängert sich der Vertrag meist um ein Jahr.",
      labels: { what: "Welche Versicherung?", end: "Vertrag läuft ab am", notice: "Kündigungsfrist (Monate)" }, ph: { what: "z. B. Hausrat" },
      name: "{what} – letzter Kündigungstag", name0: "Versicherung – letzter Kündigungstag"
    },
    strom: {
      title: "Strom- / Gasvertrag", hint: "Nach der Erstlaufzeit kannst du meist mit 1 Monat Frist kündigen. Ein Preisvergleich lohnt sich jedes Jahr.",
      labels: { what: "Anbieter", start: "Vertragsbeginn", term: "Erstlaufzeit (Monate)" }, ph: { what: "z. B. Stadtwerke" },
      name: "Strom/Gas {what} – Preise vergleichen", name0: "Strom / Gas – Preise vergleichen"
    },
    abo: {
      title: "Abo / Fitnessstudio", hint: "Nach der Mindestlaufzeit kannst du meist jederzeit mit 1 Monat Frist kündigen.",
      labels: { what: "Was?", start: "Vertragsbeginn", term: "Mindestlaufzeit (Monate)" }, ph: { what: "z. B. Fitnessstudio" },
      name: "{what} – Laufzeit endet", name0: "Abo – Laufzeit endet"
    },
    zahnarzt: { title: "Zahnarzt-Kontrolle", hint: "Für das Bonusheft zählt bei Erwachsenen eine Kontrolle pro Kalenderjahr.", labels: { date: "Letzte Kontrolle" } },
    checkup: { title: "Gesundheits-Check-up", hint: "Ab 35 zahlt die Krankenkasse den Check-up alle 3 Jahre.", labels: { date: "Letzter Check-up" } },
    tetanus: { title: "Tetanus-Impfung auffrischen", hint: "Tetanus und Diphtherie werden in der Regel alle 10 Jahre aufgefrischt.", labels: { date: "Letzte Impfung" } },
    arzttermin: { title: "Arzttermin", labels: { who: "Bei wem?", date: "Datum" }, ph: { who: "z. B. Hausärztin Dr. Weber" }, name: "Arzttermin – {what}", name0: "Arzttermin" },
    rechnung: { title: "Rechnung bezahlen", labels: { what: "Wofür?", date: "Fällig am" }, ph: { what: "z. B. Stadtwerke" }, name: "Rechnung – {what}", name0: "Rechnung bezahlen" },
    steuer: { title: "Steuererklärung", hint: "Ohne Steuerberater gilt in der Regel der 31. Juli des Folgejahres.", name0: "Steuererklärung abgeben" },
    eigene: { title: "Eigene Frist", labels: { title: "Was?", date: "Fällig am", every: "Wiederholung" }, ph: { title: "z. B. Rundfunkbeitrag prüfen" } },
    reise: { title: "Reise / Urlaub", hint: "Livo erinnert dich 2 Wochen vorher – Zeit für Pass, Koffer, Haustier, Pflanzen und Post.", labels: { what: "Wohin?", date: "Abreise am" }, ph: { what: "z. B. Mallorca" }, name: "Urlaub – {what}", name0: "Reise / Urlaub" },
    urlaubstage: { title: "Urlaubstage", hint: "Trag deine Urlaubstage vom Arbeitgeber ein. Livo zählt die Arbeitstage – ohne Wochenenden und Feiertage – und erinnert dich eine Woche vorher.", labels: { what: "Bezeichnung", date: "Erster Urlaubstag", until: "Letzter Urlaubstag" }, ph: { what: "z. B. Weihnachtsurlaub" }, name: "{what}", name0: "Urlaubstage" },
    checkin: { title: "Online-Check-in", hint: "Bei vielen Airlines öffnet der Online-Check-in 24 bis 48 Stunden vor Abflug. Livo erinnert dich am Tag vorher.", labels: { what: "Welcher Flug?", date: "Abflug am" }, ph: { what: "z. B. Lufthansa nach Rom" }, name: "Online-Check-in – {what}", name0: "Online-Check-in" },
    storno: { title: "Kostenlos stornieren bis", hint: "Viele Hotels und Ferienwohnungen lassen sich nur bis zu einem bestimmten Tag kostenlos stornieren. Das Datum steht in der Buchungsbestätigung.", labels: { what: "Welche Buchung?", date: "Kostenlos stornierbar bis" }, ph: { what: "z. B. Hotel in Rom" }, name: "{what} – kostenlos stornieren bis", name0: "Buchung – kostenlos stornieren bis" },
    reiseimpfung: { title: "Reiseimpfung", hint: "Manche Impfungen brauchen mehrere Termine. Lass dich am besten 6 bis 8 Wochen vor der Reise beim Hausarzt oder in einer reisemedizinischen Praxis beraten.", labels: { date: "Abreise am" }, name0: "Reiseimpfung – Beratung beim Arzt" },
    einreise: { title: "Einreise-Erlaubnis / Visum", hint: "Länder wie die USA (ESTA), Kanada (eTA) und Großbritannien (ETA) verlangen vor der Reise eine Online-Genehmigung. Sie gilt je nach Land 2 bis 5 Jahre – endet aber, wenn dein Pass abläuft.", labels: { what: "Für welches Land?", date: "Gültig bis" }, ph: { what: "z. B. ESTA USA" }, name: "{what} – gültig bis", name0: "Einreise-Erlaubnis / Visum" },
    reiseversicherung: { title: "Auslandskranken­versicherung", hint: "Die gesetzliche Krankenkasse zahlt im Ausland oft nur einen Teil oder gar nichts – zum Beispiel keinen Rücktransport. Prüf rechtzeitig, ob deine Versicherung noch läuft.", labels: { what: "Welche Versicherung?", date: "Läuft ab am" }, ph: { what: "z. B. Jahres-Reiseversicherung" }, name: "{what} – läuft ab", name0: "Auslandskrankenversicherung – läuft ab" },
    termin: { title: "Termin", labels: { what: "Was / mit wem?", date: "Datum" }, ph: { what: "z. B. Besprechung mit Herrn Weber" }, name: "{what}", name0: "Termin" },
    behoerde: { title: "Behördentermin (Bürgeramt, Finanzamt …)", hint: "Ausweis und Unterlagen nicht vergessen. Viele Ämter vergeben Termine nur online – oft Wochen im Voraus.", labels: { what: "Welches Amt?", date: "Datum" }, ph: { what: "z. B. Bürgeramt" }, name: "Termin {what}", name0: "Behördentermin" },
    handwerker: { title: "Handwerker / Lieferung", hint: "Livo erinnert dich am Tag vorher – Zeit zum Aufräumen oder um den Zugang freizumachen.", labels: { what: "Wer / was?", date: "Datum" }, ph: { what: "z. B. Klempner, Sofa-Lieferung" }, name: "{what}", name0: "Handwerker / Lieferung" },
    friseur: { title: "Friseur / Beauty", labels: { what: "Wo?", date: "Datum" }, ph: { what: "z. B. Salon Anna" }, name: "Friseur – {what}", name0: "Friseur / Beauty" },
    rueckgabe: { title: "Rückgabe / Widerruf", hint: "Online gekauft? In der EU kannst du meist 14 Tage ab Erhalt der Ware widerrufen, viele Shops geben 30 Tage. Livo erinnert dich rechtzeitig.", labels: { what: "Was?", start: "Erhalten am", days: "Rückgabefrist (Tage)" }, ph: { what: "z. B. Schuhe aus dem Online-Shop" }, name: "{what} – Rückgabe bis", name0: "Rückgabe – Frist endet" },
    garantie: { title: "Garantie / Gewährleistung", hint: "Beim Händler hast du meist 2 Jahre Gewährleistung ab Kauf. Herstellergarantien können länger sein – das steht im Garantieschein. Kassenbon oder Rechnung gut aufheben.", labels: { what: "Was?", start: "Gekauft am", term: "Garantie (Monate)" }, ph: { what: "z. B. Waschmaschine" }, name: "Garantie {what} – endet", name0: "Garantie endet" },
    verliehen: { title: "Verliehen / ausgeliehen", hint: "Bohrmaschine, Buch oder Geld: Trag ein, bis wann es zurück sein soll – Livo erinnert dich 3 Tage vorher.", labels: { what: "Was und an wen?", date: "Zurück bis" }, ph: { what: "z. B. Bohrmaschine an Tom" }, name: "{what} – zurück bis", name0: "Verliehen – zurück bis" },
    nachhaken: { title: "Auf Antwort warten / nachhaken", hint: "Rückruf, Antwort vom Amt, Erstattung oder Lieferung: Trag ein, bis wann du etwas erwartest. Kommt nichts, erinnert dich Livo an diesem Tag ans Nachhaken.", labels: { what: "Worauf wartest du?", date: "Nachhaken am" }, ph: { what: "z. B. Rückruf vom Vermieter" }, name: "Nachhaken – {what}", name0: "Nachhaken" },
    umzug: { title: "Umzug – Wohnsitz ummelden", hint: "In Deutschland musst du dich innerhalb von 2 Wochen nach dem Einzug beim Bürgeramt anmelden. Nimm die Wohnungsgeberbestätigung vom Vermieter mit. Termine sind oft knapp – am besten gleich buchen.", labels: { date: "Einzug am" }, name0: "Wohnsitz ummelden (Umzug)" },
    karte: { title: "Bank- / Kreditkarte läuft ab", hint: "Die neue Karte schickt die Bank meist von selbst. Hinterleg sie danach bei Abos, Online-Shops und Apps – sonst schlagen Zahlungen fehl.", labels: { what: "Welche Karte?", month: "Gültig bis (Monat/Jahr auf der Karte)" }, ph: { what: "z. B. Visa, Girokarte", month: "z. B. 2028-03" }, name: "{what} – Karte läuft ab", name0: "Karte läuft ab" },
    kredit: { title: "Kredit / Zinsbindung endet", hint: "Vor dem Ende der Zinsbindung lohnt sich ein Vergleich: Du kannst bei deiner Bank verlängern oder zu einer anderen wechseln. Livo erinnert dich ein halbes Jahr vorher.", labels: { what: "Welcher Kredit?", date: "Zinsbindung endet am" }, ph: { what: "z. B. Baufinanzierung" }, name: "{what} – Zinsbindung endet", name0: "Kredit – Zinsbindung endet" },
    demo: { bill: "Stadtwerke", phone: "Telekom" }
  },
  en: {
    cat: { doc: "IDs & documents", car: "Car", contract: "Contracts & insurance", health: "Health", family: "Family & kids", travel: "Travel & holidays", money: "Money", appt: "Appointments", life: "Everyday", own: "Your own" },
    geburtstag: { title: "Birthday", hint: "Livo reminds you a week before, every year – plenty of time for a present.", labels: { who: "Whose birthday?", date: "Birthday (any year)" }, ph: { who: "e.g. Mum, Anna" }, name: "{what}'s birthday", name0: "Birthday" },
    hochzeitstag: { title: "Wedding anniversary", hint: "Livo reminds you a week before, every year.", labels: { date: "Wedding date (any year)" }, name0: "Wedding anniversary" },
    geschenk: { title: "Get a present", hint: "Livo reminds you 10 days before the big day – enough time to order online, too.", name: "Present – {what}", name0: "Get a present" },
    kinderarzt: { title: "Paediatrician (check-up, vaccination)", hint: "Check-ups and vaccinations are listed in your child's health record – book appointments early.", labels: { who: "For whom?", date: "Appointment on" }, ph: { who: "e.g. Lena" }, name: "Paediatrician – {what}", name0: "Paediatrician" },
    schule: { title: "Nursery & school", hint: "Registrations often have fixed deadlines – better add them early.", labels: { what: "What?", date: "Date" }, ph: { what: "e.g. parents' evening" }, name: "{what}", name0: "Nursery & school" },
    kinderpass: { title: "Child's ID / passport", hint: "Children need their own document to travel. Apply for new documents in good time – it takes a few weeks.", labels: { who: "For whom?", date: "Valid until" }, ph: { who: "e.g. Lena" }, name: "ID / passport – {what}", name0: "Child's ID / passport" },
    personalausweis: { title: "ID card", hint: "Apply for a new ID card in good time – it can take a few weeks.", labels: { date: "Valid until" } },
    reisepass: { title: "Passport", hint: "Many countries require at least 6 months of validity when you enter.", labels: { date: "Valid until" } },
    fuehrerschein: { title: "Driving licence", hint: "Check the expiry date on your licence – EU card licences have to be renewed every 15 years.", labels: { date: "Valid until" } },
    aufenthaltstitel: { title: "Residence permit", hint: "Apply for the extension early – appointments are often hard to get.", labels: { date: "Valid until" } },
    tuev: { title: "Car inspection", hint: "Usually due every 2 years – the date is on your inspection sticker or certificate.", labels: { month: "Next inspection due (month and year)" }, ph: { month: "e.g. 2027-04" } },
    inspektion: { title: "Car service", hint: "It's in the service book or shown on the car's display.", labels: { date: "Next service due on" } },
    handy: {
      title: "Phone / internet contract", hint: "After the minimum term you can usually cancel at short notice – a good time to compare prices.",
      labels: { what: "Provider", start: "Contract start", term: "Minimum term (months)" }, ph: { what: "e.g. Vodafone" },
      name: "{what} contract – minimum term ends", name0: "Phone / internet contract – minimum term ends"
    },
    versicherung: {
      title: "Insurance (home, liability …)", hint: "Your cancellation has to reach the insurer by this day. Otherwise the policy usually renews for another year.",
      labels: { what: "Which insurance?", end: "Policy ends on", notice: "Notice period (months)" }, ph: { what: "e.g. home insurance" },
      name: "{what} – last day to cancel", name0: "Insurance – last day to cancel"
    },
    strom: {
      title: "Electricity / gas contract", hint: "After the initial term you can usually cancel at short notice. Comparing prices once a year pays off.",
      labels: { what: "Provider", start: "Contract start", term: "Initial term (months)" }, ph: { what: "e.g. EDF" },
      name: "{what} energy – compare prices", name0: "Electricity / gas – compare prices"
    },
    abo: {
      title: "Subscription / gym", hint: "After the minimum term you can usually cancel at short notice.",
      labels: { what: "What?", start: "Contract start", term: "Minimum term (months)" }, ph: { what: "e.g. gym" },
      name: "{what} – minimum term ends", name0: "Subscription – minimum term ends"
    },
    zahnarzt: { title: "Dental check-up", hint: "Most dentists recommend a check-up every 6 months.", labels: { date: "Last check-up" } },
    checkup: { title: "Health check-up", hint: "Regular check-ups help to spot problems early.", labels: { date: "Last check-up" } },
    tetanus: { title: "Tetanus booster", hint: "Tetanus and diphtheria boosters are usually recommended every 10 years.", labels: { date: "Last vaccination" } },
    arzttermin: { title: "Doctor's appointment", labels: { who: "With whom?", date: "Date" }, ph: { who: "e.g. Dr Smith" }, name: "Doctor's appointment – {what}", name0: "Doctor's appointment" },
    rechnung: { title: "Pay a bill", labels: { what: "What for?", date: "Due on" }, ph: { what: "e.g. electricity" }, name: "Bill – {what}", name0: "Pay a bill" },
    eigene: { title: "Your own deadline", labels: { title: "What?", date: "Due on", every: "Repeats" }, ph: { title: "e.g. renew parking permit" } },
    reise: { title: "Trip / holiday", hint: "Livo reminds you 2 weeks before – time to sort out passport, luggage, pets, plants and post.", labels: { what: "Where to?", date: "Departure on" }, ph: { what: "e.g. Mallorca" }, name: "Trip – {what}", name0: "Trip / holiday" },
    urlaubstage: { title: "Days off", hint: "Add the days off you get from your employer. Livo counts the working days – without weekends and public holidays – and reminds you a week before.", labels: { what: "Name", date: "First day off", until: "Last day off" }, ph: { what: "e.g. Christmas break" }, name: "{what}", name0: "Days off" },
    checkin: { title: "Online check-in", hint: "Many airlines open online check-in 24 to 48 hours before departure. Livo reminds you the day before.", labels: { what: "Which flight?", date: "Departure on" }, ph: { what: "e.g. easyJet to Rome" }, name: "Check-in – {what}", name0: "Online check-in" },
    storno: { title: "Free cancellation deadline", hint: "Many hotels and holiday rentals can only be cancelled free of charge up to a certain day. You'll find it in your booking confirmation.", labels: { what: "Which booking?", date: "Free cancellation until" }, ph: { what: "e.g. hotel in Rome" }, name: "{what} – free cancellation until", name0: "Booking – free cancellation until" },
    reiseimpfung: { title: "Travel vaccinations", hint: "Some vaccinations need several appointments. Ideally get advice from your GP or a travel clinic 6 to 8 weeks before you travel.", labels: { date: "Departure on" }, name0: "Travel vaccinations – see a doctor" },
    einreise: { title: "Travel authorisation / visa", hint: "Countries such as the USA (ESTA), Canada (eTA) and the UK (ETA) require an online travel authorisation before you travel. Depending on the country it's valid for 2 to 5 years – but it ends when your passport expires.", labels: { what: "For which country?", date: "Valid until" }, ph: { what: "e.g. ESTA USA" }, name: "{what} – valid until", name0: "Travel authorisation / visa" },
    reiseversicherung: { title: "Travel health insurance", hint: "Your regular health cover often pays only part of the costs abroad, or nothing – for example no repatriation. Check in good time that your cover is still running.", labels: { what: "Which insurance?", date: "Expires on" }, ph: { what: "e.g. annual travel insurance" }, name: "{what} – expires", name0: "Travel health insurance – expires" },
    termin: { title: "Appointment", labels: { what: "What / with whom?", date: "Date" }, ph: { what: "e.g. meeting with Mr Weber" }, name: "{what}", name0: "Appointment" },
    behoerde: { title: "Public office appointment", hint: "Don't forget your ID and documents. Many offices only give appointments online – often weeks ahead.", labels: { what: "Which office?", date: "Date" }, ph: { what: "e.g. Citizens' Office" }, name: "Appointment – {what}", name0: "Public office appointment" },
    handwerker: { title: "Tradesperson / delivery", hint: "Livo reminds you the day before – time to tidy up or clear the way.", labels: { what: "Who / what?", date: "Date" }, ph: { what: "e.g. plumber, sofa delivery" }, name: "{what}", name0: "Tradesperson / delivery" },
    friseur: { title: "Hairdresser / beauty", labels: { what: "Where?", date: "Date" }, ph: { what: "e.g. Salon Anna" }, name: "Hairdresser – {what}", name0: "Hairdresser / beauty" },
    rueckgabe: { title: "Return a purchase", hint: "Bought online? You can usually cancel within 14 days of receiving the goods, and many shops allow 30 days. Livo reminds you in time.", labels: { what: "What?", start: "Received on", days: "Return window (days)" }, ph: { what: "e.g. shoes from an online shop" }, name: "{what} – return by", name0: "Return – window ends" },
    garantie: { title: "Warranty", hint: "Many products come with a 2-year warranty from the date of purchase – the exact length is on the receipt or warranty card. Keep the receipt safe.", labels: { what: "What?", start: "Bought on", term: "Warranty (months)" }, ph: { what: "e.g. washing machine" }, name: "{what} warranty – ends", name0: "Warranty ends" },
    verliehen: { title: "Lent / borrowed", hint: "A drill, a book or money: add when it should be back – Livo reminds you 3 days before.", labels: { what: "What and to whom?", date: "Back by" }, ph: { what: "e.g. drill to Tom" }, name: "{what} – back by", name0: "Lent – back by" },
    nachhaken: { title: "Waiting for an answer", hint: "A callback, a reply from an office, a refund or a delivery: add when you expect it. If nothing comes, Livo reminds you to follow up that day.", labels: { what: "What are you waiting for?", date: "Follow up on" }, ph: { what: "e.g. callback from the landlord" }, name: "Follow up – {what}", name0: "Follow up" },
    abgabe: { title: "Taxes & fees", hint: "Car tax, council tax, property tax or other yearly fees: add the due date – Livo reminds you in time, every year by default.", labels: { what: "Which tax or fee?", date: "Due on", every: "Repeats" }, ph: { what: "e.g. car tax, council tax" }, name: "{what}", name0: "Taxes & fees" },
    karte: { title: "Bank / credit card expires", hint: "Your bank usually sends the new card by itself. Afterwards, update it in subscriptions, online shops and apps – otherwise payments fail.", labels: { what: "Which card?", month: "Valid until (month/year on the card)" }, ph: { what: "e.g. Visa, debit card", month: "e.g. 2028-03" }, name: "{what} – card expires", name0: "Card expires" },
    kredit: { title: "Loan / fixed rate ends", hint: "Before your fixed rate ends, it pays to compare: you can stay with your bank or switch to another. Livo reminds you six months before.", labels: { what: "Which loan?", date: "Fixed rate ends on" }, ph: { what: "e.g. mortgage" }, name: "{what} – fixed rate ends", name0: "Loan – fixed rate ends" },
    demo: { bill: "Electricity", phone: "Vodafone" }
  },
  it: {
    cat: { doc: "Documenti", car: "Auto", contract: "Contratti e assicurazioni", health: "Salute", family: "Famiglia e bambini", travel: "Viaggi e vacanze", money: "Pagamenti", appt: "Appuntamenti", life: "Vita quotidiana", own: "Personalizzata" },
    geburtstag: { title: "Compleanno / onomastico", hint: "Livo ti avvisa ogni anno una settimana prima – c'è tempo per il regalo.", labels: { who: "Di chi è il compleanno?", date: "Data (l'anno non conta)" }, ph: { who: "es. mamma, Anna" }, name: "Compleanno di {what}", name0: "Compleanno" },
    hochzeitstag: { title: "Anniversario di matrimonio", hint: "Livo ti avvisa ogni anno una settimana prima.", labels: { date: "Data del matrimonio (l'anno non conta)" }, name0: "Anniversario di matrimonio" },
    geschenk: { title: "Comprare il regalo", hint: "Livo ti avvisa 10 giorni prima del grande giorno – c'è tempo anche per ordinarlo online.", name: "Regalo – {what}", name0: "Comprare il regalo" },
    kinderarzt: { title: "Pediatra (controllo, vaccino)", hint: "Controlli e vaccini sono indicati nel libretto sanitario del bambino – prenota per tempo.", labels: { who: "Per chi?", date: "Appuntamento il" }, ph: { who: "es. Giulia" }, name: "Pediatra – {what}", name0: "Pediatra" },
    schule: { title: "Asilo e scuola", hint: "Le iscrizioni hanno spesso scadenze fisse – meglio segnarle presto.", labels: { what: "Cosa?", date: "Data" }, ph: { what: "es. colloquio con le maestre" }, name: "{what}", name0: "Asilo e scuola" },
    kinderpass: { title: "Documento / passaporto (bambino)", hint: "Per viaggiare i bambini hanno bisogno di un documento proprio. Richiedi i nuovi documenti per tempo – ci vogliono alcune settimane.", labels: { who: "Per chi?", date: "Valido fino al" }, ph: { who: "es. Giulia" }, name: "Documento – {what}", name0: "Documento / passaporto (bambino)" },
    personalausweis: { title: "Carta d'identità", hint: "Prenota per tempo il rinnovo in Comune – possono volerci alcune settimane.", labels: { date: "Valida fino al" } },
    reisepass: { title: "Passaporto", hint: "Molti Paesi richiedono almeno 6 mesi di validità residua all'ingresso.", labels: { date: "Valido fino al" } },
    fuehrerschein: { title: "Patente", hint: "La data di scadenza è sulla patente (campo 4b). Per il rinnovo serve una visita medica.", labels: { date: "Valida fino al (campo 4b)" } },
    aufenthaltstitel: { title: "Permesso di soggiorno", hint: "Chiedi il rinnovo per tempo – gli appuntamenti sono spesso pochi.", labels: { date: "Valido fino al" } },
    tuev: { title: "Revisione auto", hint: "Di solito ogni 2 anni – la data è sul libretto di circolazione o sull'ultimo certificato di revisione.", labels: { month: "Prossima revisione (mese e anno)" }, ph: { month: "es. 2027-04" } },
    inspektion: { title: "Tagliando auto", hint: "Lo trovi nel libretto di manutenzione o sul display dell'auto.", labels: { date: "Prossimo tagliando il" } },
    handy: {
      title: "Contratto telefono / internet", hint: "Dopo il vincolo di solito puoi disdire in qualsiasi momento – un buon momento per confrontare le offerte.",
      labels: { what: "Operatore", start: "Inizio contratto", term: "Durata del vincolo (mesi)" }, ph: { what: "es. TIM" },
      name: "Contratto {what} – fine vincolo", name0: "Telefono / internet – fine vincolo"
    },
    versicherung: {
      title: "Assicurazione (casa, RC …)", hint: "Entro questo giorno la disdetta deve arrivare all'assicurazione. Altrimenti di solito il contratto si rinnova per un anno.",
      labels: { what: "Quale assicurazione?", end: "Il contratto scade il", notice: "Preavviso di disdetta (mesi)" }, ph: { what: "es. assicurazione casa" },
      name: "{what} – ultimo giorno per disdire", name0: "Assicurazione – ultimo giorno per disdire"
    },
    strom: {
      title: "Contratto luce / gas", hint: "Puoi cambiare fornitore quando l'offerta scade. Confrontare i prezzi una volta l'anno conviene.",
      labels: { what: "Fornitore", start: "Inizio contratto", term: "Durata dell'offerta (mesi)" }, ph: { what: "es. Enel" },
      name: "Luce/gas {what} – confronta i prezzi", name0: "Luce / gas – confronta i prezzi"
    },
    abo: {
      title: "Abbonamento / palestra", hint: "Dopo la durata minima di solito puoi disdire con breve preavviso.",
      labels: { what: "Cosa?", start: "Inizio", term: "Durata minima (mesi)" }, ph: { what: "es. palestra" },
      name: "{what} – fine durata minima", name0: "Abbonamento – fine durata minima"
    },
    zahnarzt: { title: "Controllo dal dentista", hint: "Molti dentisti consigliano un controllo ogni 6 mesi.", labels: { date: "Ultimo controllo" } },
    checkup: { title: "Check-up", hint: "Controlli regolari aiutano a scoprire i problemi in tempo.", labels: { date: "Ultimo check-up" } },
    tetanus: { title: "Richiamo antitetanica", hint: "Il richiamo per tetano e difterite di solito si fa ogni 10 anni.", labels: { date: "Ultima vaccinazione" } },
    arzttermin: { title: "Visita medica", labels: { who: "Da chi?", date: "Data" }, ph: { who: "es. dott.ssa Rossi" }, name: "Visita – {what}", name0: "Visita medica" },
    rechnung: { title: "Pagare una bolletta", labels: { what: "Per cosa?", date: "Scade il" }, ph: { what: "es. luce" }, name: "Bolletta – {what}", name0: "Pagare una bolletta" },
    eigene: { title: "Scadenza personalizzata", labels: { title: "Cosa?", date: "Scade il", every: "Ripetizione" }, ph: { title: "es. rinnovare il permesso ZTL" } },
    reise: { title: "Viaggio / vacanza", hint: "Livo ti avvisa 2 settimane prima – il tempo per passaporto, valigie, animali, piante e posta.", labels: { what: "Dove?", date: "Partenza il" }, ph: { what: "es. Sardegna" }, name: "Viaggio – {what}", name0: "Viaggio / vacanza" },
    urlaubstage: { title: "Giorni di ferie", hint: "Inserisci i giorni di ferie concessi dal datore di lavoro. Livo conta i giorni lavorativi – senza fine settimana e festivi – e ti avvisa una settimana prima.", labels: { what: "Nome", date: "Primo giorno di ferie", until: "Ultimo giorno di ferie" }, ph: { what: "es. ferie di Natale" }, name: "{what}", name0: "Giorni di ferie" },
    checkin: { title: "Check-in online", hint: "Molte compagnie aeree aprono il check-in online da 24 a 48 ore prima della partenza. Livo ti avvisa il giorno prima.", labels: { what: "Quale volo?", date: "Partenza il" }, ph: { what: "es. ITA per Parigi" }, name: "Check-in – {what}", name0: "Check-in online" },
    storno: { title: "Cancellazione gratuita entro", hint: "Molti hotel e case vacanza si possono cancellare gratis solo fino a un certo giorno. La data è nella conferma di prenotazione.", labels: { what: "Quale prenotazione?", date: "Cancellazione gratuita entro il" }, ph: { what: "es. hotel a Roma" }, name: "{what} – cancellazione gratuita entro", name0: "Prenotazione – cancellazione gratuita entro" },
    reiseimpfung: { title: "Vaccinazioni per il viaggio", hint: "Alcuni vaccini richiedono più appuntamenti. Meglio chiedere consiglio al medico o a un ambulatorio di medicina dei viaggi 6–8 settimane prima della partenza.", labels: { date: "Partenza il" }, name0: "Vaccinazioni per il viaggio – dal medico" },
    einreise: { title: "Autorizzazione di viaggio / visto", hint: "Paesi come gli USA (ESTA), il Canada (eTA) e il Regno Unito (ETA) richiedono un'autorizzazione online prima del viaggio. Vale da 2 a 5 anni a seconda del Paese, ma scade insieme al passaporto.", labels: { what: "Per quale Paese?", date: "Valida fino al" }, ph: { what: "es. ESTA USA" }, name: "{what} – valida fino al", name0: "Autorizzazione di viaggio / visto" },
    reiseversicherung: { title: "Assicurazione sanitaria di viaggio", hint: "All'estero l'assistenza sanitaria pubblica spesso copre solo una parte dei costi o niente, ad esempio il rimpatrio. Controlla per tempo che la copertura sia ancora attiva.", labels: { what: "Quale assicurazione?", date: "Scade il" }, ph: { what: "es. assicurazione annuale" }, name: "{what} – scade", name0: "Assicurazione di viaggio – scade" },
    termin: { title: "Appuntamento", labels: { what: "Cosa / con chi?", date: "Data" }, ph: { what: "es. riunione con il sig. Rossi" }, name: "{what}", name0: "Appuntamento" },
    behoerde: { title: "Appuntamento in un ufficio pubblico", hint: "Non dimenticare documento d'identità e documenti. Molti uffici danno appuntamenti solo online – spesso con settimane di anticipo.", labels: { what: "Quale ufficio?", date: "Data" }, ph: { what: "es. Anagrafe" }, name: "Appuntamento – {what}", name0: "Ufficio pubblico" },
    handwerker: { title: "Artigiano / consegna", hint: "Livo ti avvisa il giorno prima – il tempo per mettere in ordine o liberare l'accesso.", labels: { what: "Chi / cosa?", date: "Data" }, ph: { what: "es. idraulico, consegna divano" }, name: "{what}", name0: "Artigiano / consegna" },
    friseur: { title: "Parrucchiere / estetista", labels: { what: "Dove?", date: "Data" }, ph: { what: "es. Salone Anna" }, name: "Parrucchiere – {what}", name0: "Parrucchiere / estetista" },
    rueckgabe: { title: "Reso / recesso", hint: "Acquistato online? Di solito puoi recedere entro 14 giorni dal ricevimento della merce, molti negozi concedono 30 giorni. Livo ti avvisa in tempo.", labels: { what: "Cosa?", start: "Ricevuto il", days: "Giorni per il reso" }, ph: { what: "es. scarpe ordinate online" }, name: "{what} – reso entro", name0: "Reso – scadenza" },
    garantie: { title: "Garanzia", hint: "Molti prodotti hanno 2 anni di garanzia dall'acquisto – la durata esatta è sullo scontrino o sul certificato di garanzia. Conserva lo scontrino.", labels: { what: "Cosa?", start: "Acquistato il", term: "Garanzia (mesi)" }, ph: { what: "es. lavatrice" }, name: "Garanzia {what} – scade", name0: "Garanzia in scadenza" },
    verliehen: { title: "Prestato / preso in prestito", hint: "Trapano, libro o soldi: indica entro quando deve tornare – Livo ti avvisa 3 giorni prima.", labels: { what: "Cosa e a chi?", date: "Da restituire entro" }, ph: { what: "es. trapano a Marco" }, name: "{what} – restituire entro", name0: "Prestito – restituire entro" },
    nachhaken: { title: "In attesa di risposta", hint: "Una richiamata, la risposta di un ufficio, un rimborso o una consegna: indica entro quando te lo aspetti. Se non arriva nulla, Livo ti ricorda quel giorno di sollecitare.", labels: { what: "Cosa aspetti?", date: "Sollecitare il" }, ph: { what: "es. richiamata del padrone di casa" }, name: "Sollecitare – {what}", name0: "Sollecitare" },
    abgabe: { title: "Tasse e imposte", hint: "Bollo auto, IMU, TARI o altre tasse annuali: inserisci la scadenza – Livo ti avvisa in tempo, di solito ogni anno.", labels: { what: "Quale tassa?", date: "Scade il", every: "Ripetizione" }, ph: { what: "es. bollo auto, IMU" }, name: "{what}", name0: "Tasse e imposte" },
    karte: { title: "Carta bancaria / di credito in scadenza", hint: "Di solito la banca invia da sola la nuova carta. Poi aggiornala negli abbonamenti, nei negozi online e nelle app – altrimenti i pagamenti non vanno a buon fine.", labels: { what: "Quale carta?", month: "Valida fino a (mese/anno sulla carta)" }, ph: { what: "es. Visa, bancomat", month: "es. 2028-03" }, name: "{what} – carta in scadenza", name0: "Carta in scadenza" },
    kredit: { title: "Mutuo / fine del tasso fisso", hint: "Prima che finisca il tasso fisso conviene confrontare: puoi restare con la tua banca o cambiarla. Livo ti avvisa sei mesi prima.", labels: { what: "Quale finanziamento?", date: "Il tasso fisso finisce il" }, ph: { what: "es. mutuo casa" }, name: "{what} – fine del tasso fisso", name0: "Mutuo – fine del tasso fisso" },
    demo: { bill: "Luce", phone: "TIM" }
  },
  el: {
    cat: { doc: "Έγγραφα", car: "Αυτοκίνητο", contract: "Συμβόλαια & ασφάλειες", health: "Υγεία", family: "Οικογένεια & παιδιά", travel: "Ταξίδια & διακοπές", money: "Πληρωμές", appt: "Ραντεβού", life: "Καθημερινά", own: "Δικές σου" },
    geburtstag: { title: "Γενέθλια / γιορτή", hint: "Το Livo σε ειδοποιεί κάθε χρόνο μία εβδομάδα πριν – έχεις χρόνο για δώρο.", labels: { who: "Ποιος γιορτάζει;", date: "Ημερομηνία (το έτος δεν παίζει ρόλο)" }, ph: { who: "π.χ. μαμά, Μαρία" }, name: "Γενέθλια – {what}", name0: "Γενέθλια" },
    hochzeitstag: { title: "Επέτειος γάμου", hint: "Το Livo σε ειδοποιεί κάθε χρόνο μία εβδομάδα πριν.", labels: { date: "Ημερομηνία γάμου (το έτος δεν παίζει ρόλο)" }, name0: "Επέτειος γάμου" },
    geschenk: { title: "Αγορά δώρου", hint: "Το Livo σού θυμίζει 10 μέρες πριν από τη μεγάλη μέρα – προλαβαίνεις και να το παραγγείλεις online.", name: "Δώρο – {what}", name0: "Αγορά δώρου" },
    kinderarzt: { title: "Παιδίατρος (έλεγχος, εμβόλιο)", hint: "Οι έλεγχοι και τα εμβόλια γράφονται στο βιβλιάριο υγείας του παιδιού – κλείσε ραντεβού νωρίς.", labels: { who: "Για ποιον;", date: "Ραντεβού στις" }, ph: { who: "π.χ. Ελένη" }, name: "Παιδίατρος – {what}", name0: "Παιδίατρος" },
    schule: { title: "Παιδικός σταθμός & σχολείο", hint: "Οι εγγραφές έχουν συχνά σταθερές προθεσμίες – καλύτερα να τις καταχωρίσεις νωρίς.", labels: { what: "Τι;", date: "Ημερομηνία" }, ph: { what: "π.χ. συνάντηση γονέων" }, name: "{what}", name0: "Παιδικός σταθμός & σχολείο" },
    kinderpass: { title: "Ταυτότητα / διαβατήριο (παιδί)", hint: "Τα παιδιά χρειάζονται δικό τους έγγραφο για ταξίδια. Κάνε αίτηση για νέα έγγραφα έγκαιρα – χρειάζονται μερικές εβδομάδες.", labels: { who: "Για ποιον;", date: "Ισχύει έως" }, ph: { who: "π.χ. Ελένη" }, name: "Ταυτότητα / διαβατήριο – {what}", name0: "Ταυτότητα / διαβατήριο (παιδί)" },
    personalausweis: { title: "Ταυτότητα", hint: "Κλείσε έγκαιρα ραντεβού για νέα ταυτότητα – μπορεί να χρειαστούν μερικές εβδομάδες.", labels: { date: "Ισχύει έως" } },
    reisepass: { title: "Διαβατήριο", hint: "Πολλές χώρες ζητούν τουλάχιστον 6 μήνες ισχύ κατά την είσοδο.", labels: { date: "Ισχύει έως" } },
    fuehrerschein: { title: "Δίπλωμα οδήγησης", hint: "Η ημερομηνία λήξης γράφεται στο δίπλωμα (πεδίο 4β).", labels: { date: "Ισχύει έως (πεδίο 4β)" } },
    aufenthaltstitel: { title: "Άδεια διαμονής", hint: "Κάνε νωρίς την αίτηση ανανέωσης – τα ραντεβού συχνά αργούν.", labels: { date: "Ισχύει έως" } },
    tuev: { title: "ΚΤΕΟ", hint: "Συνήθως κάθε 2 χρόνια – η ημερομηνία γράφεται στο δελτίο του τελευταίου ελέγχου.", labels: { month: "Επόμενο ΚΤΕΟ (μήνας και έτος)" }, ph: { month: "π.χ. 2027-04" } },
    inspektion: { title: "Σέρβις αυτοκινήτου", hint: "Θα το βρεις στο βιβλίο σέρβις ή στην οθόνη του αυτοκινήτου.", labels: { date: "Επόμενο σέρβις στις" } },
    handy: {
      title: "Συμβόλαιο κινητού / internet", hint: "Μετά τη δέσμευση μπορείς συνήθως να το λύσεις οποτεδήποτε – καλή στιγμή για σύγκριση τιμών.",
      labels: { what: "Πάροχος", start: "Έναρξη συμβολαίου", term: "Διάρκεια δέσμευσης (μήνες)" }, ph: { what: "π.χ. Cosmote" },
      name: "Συμβόλαιο {what} – λήξη δέσμευσης", name0: "Κινητό / internet – λήξη δέσμευσης"
    },
    versicherung: {
      title: "Ασφάλεια\u00a0(σπιτιού, αστική\u00a0ευθύνη\u00a0…)", hint: "Μέχρι αυτή τη μέρα πρέπει να φτάσει η καταγγελία στην ασφαλιστική. Αλλιώς το συμβόλαιο συνήθως ανανεώνεται για έναν χρόνο.",
      labels: { what: "Ποια ασφάλεια;", end: "Το συμβόλαιο λήγει στις", notice: "Προθεσμία καταγγελίας (μήνες)" }, ph: { what: "π.χ. ασφάλεια σπιτιού" },
      name: "{what} – τελευταία μέρα καταγγελίας", name0: "Ασφάλεια – τελευταία μέρα καταγγελίας"
    },
    strom: {
      title: "Ρεύμα / φυσικό αέριο", hint: "Μπορείς να αλλάξεις πάροχο όταν λήξει η προσφορά. Η σύγκριση τιμών μία φορά τον χρόνο αξίζει.",
      labels: { what: "Πάροχος", start: "Έναρξη συμβολαίου", term: "Διάρκεια προσφοράς (μήνες)" }, ph: { what: "π.χ. ΔΕΗ" },
      name: "Ρεύμα/αέριο {what} – σύγκρινε τιμές", name0: "Ρεύμα / αέριο – σύγκρινε τιμές"
    },
    abo: {
      title: "Συνδρομή / γυμναστήριο", hint: "Μετά την ελάχιστη διάρκεια μπορείς συνήθως να ακυρώσεις με σύντομη προειδοποίηση.",
      labels: { what: "Τι;", start: "Έναρξη", term: "Ελάχιστη διάρκεια (μήνες)" }, ph: { what: "π.χ. γυμναστήριο" },
      name: "{what} – λήξη ελάχιστης διάρκειας", name0: "Συνδρομή – λήξη ελάχιστης διάρκειας"
    },
    zahnarzt: { title: "Έλεγχος στον οδοντίατρο", hint: "Οι περισσότεροι οδοντίατροι προτείνουν έλεγχο κάθε 6 μήνες.", labels: { date: "Τελευταίος έλεγχος" } },
    checkup: { title: "Τσεκ-απ υγείας", hint: "Οι τακτικές εξετάσεις βοηθούν να εντοπιστούν προβλήματα έγκαιρα.", labels: { date: "Τελευταίο τσεκ-απ" } },
    tetanus: { title: "Αναμνηστικό αντιτετανικό", hint: "Η αναμνηστική δόση για τέτανο και διφθερίτιδα γίνεται συνήθως κάθε 10 χρόνια.", labels: { date: "Τελευταίο εμβόλιο" } },
    arzttermin: { title: "Ραντεβού με γιατρό", labels: { who: "Με ποιον;", date: "Ημερομηνία" }, ph: { who: "π.χ. Δρ. Παπαδόπουλος" }, name: "Γιατρός – {what}", name0: "Ραντεβού με γιατρό" },
    rechnung: { title: "Πληρωμή λογαριασμού", labels: { what: "Για τι;", date: "Λήγει στις" }, ph: { what: "π.χ. ρεύμα" }, name: "Λογαριασμός – {what}", name0: "Πληρωμή λογαριασμού" },
    eigene: { title: "Δική σου προθεσμία", labels: { title: "Τι;", date: "Λήγει στις", every: "Επανάληψη" }, ph: { title: "π.χ. ανανέωση κάρτας στάθμευσης" } },
    reise: { title: "Ταξίδι / διακοπές", hint: "Το Livo σού θυμίζει 2 εβδομάδες πριν – χρόνος για διαβατήριο, βαλίτσες, κατοικίδια, φυτά και αλληλογραφία.", labels: { what: "Πού;", date: "Αναχώρηση στις" }, ph: { what: "π.χ. Κρήτη" }, name: "Ταξίδι – {what}", name0: "Ταξίδι / διακοπές" },
    urlaubstage: { title: "Ημέρες άδειας", hint: "Πρόσθεσε τις ημέρες άδειας από τον εργοδότη σου. Το Livo μετράει τις εργάσιμες ημέρες – χωρίς Σαββατοκύριακα και αργίες – και σου θυμίζει μία εβδομάδα πριν.", labels: { what: "Ονομασία", date: "Πρώτη ημέρα άδειας", until: "Τελευταία ημέρα άδειας" }, ph: { what: "π.χ. άδεια Χριστουγέννων" }, name: "{what}", name0: "Ημέρες άδειας" },
    checkin: { title: "Online check-in", hint: "Πολλές αεροπορικές ανοίγουν το online check-in 24 έως 48 ώρες πριν την πτήση. Το Livo σού θυμίζει την προηγούμενη μέρα.", labels: { what: "Ποια πτήση;", date: "Πτήση στις" }, ph: { what: "π.χ. Aegean για Ρώμη" }, name: "Check-in – {what}", name0: "Online check-in" },
    storno: { title: "Δωρεάν ακύρωση έως", hint: "Πολλά ξενοδοχεία και καταλύματα ακυρώνονται δωρεάν μόνο έως μια συγκεκριμένη μέρα. Θα τη βρεις στην επιβεβαίωση της κράτησης.", labels: { what: "Ποια κράτηση;", date: "Δωρεάν ακύρωση έως" }, ph: { what: "π.χ. ξενοδοχείο στη Ρώμη" }, name: "{what} – δωρεάν ακύρωση έως", name0: "Κράτηση – δωρεάν ακύρωση έως" },
    reiseimpfung: { title: "Εμβόλια για ταξίδι", hint: "Κάποια εμβόλια χρειάζονται περισσότερα ραντεβού. Καλύτερα να συμβουλευτείς γιατρό 6 έως 8 εβδομάδες πριν το ταξίδι.", labels: { date: "Αναχώρηση στις" }, name0: "Εμβόλια για ταξίδι – στον γιατρό" },
    einreise: { title: "Άδεια εισόδου / βίζα", hint: "Χώρες όπως οι ΗΠΑ (ESTA), ο Καναδάς (eTA) και το Ηνωμένο Βασίλειο (ETA) ζητούν ηλεκτρονική άδεια πριν το ταξίδι. Ισχύει 2 έως 5 χρόνια ανάλογα με τη χώρα, αλλά λήγει μαζί με το διαβατήριο.", labels: { what: "Για ποια χώρα;", date: "Ισχύει έως" }, ph: { what: "π.χ. ESTA ΗΠΑ" }, name: "{what} – ισχύει έως", name0: "Άδεια εισόδου / βίζα" },
    reiseversicherung: { title: "Ταξιδιωτική ασφάλιση υγείας", hint: "Στο εξωτερικό η δημόσια ασφάλιση συχνά καλύπτει μόνο μέρος του κόστους ή τίποτα – για παράδειγμα όχι τον επαναπατρισμό. Έλεγξε εγκαίρως ότι η κάλυψή σου ισχύει ακόμα.", labels: { what: "Ποια ασφάλεια;", date: "Λήγει στις" }, ph: { what: "π.χ. ετήσια ταξιδιωτική" }, name: "{what} – λήγει", name0: "Ταξιδιωτική ασφάλιση – λήγει" },
    termin: { title: "Ραντεβού", labels: { what: "Τι / με ποιον;", date: "Ημερομηνία" }, ph: { what: "π.χ. συνάντηση με τον κ. Παπαδόπουλο" }, name: "{what}", name0: "Ραντεβού" },
    behoerde: { title: "Ραντεβού σε δημόσια υπηρεσία", hint: "Μην ξεχάσεις ταυτότητα και δικαιολογητικά. Πολλές υπηρεσίες κλείνουν ραντεβού μόνο online – συχνά εβδομάδες πριν.", labels: { what: "Ποια υπηρεσία;", date: "Ημερομηνία" }, ph: { what: "π.χ. ΚΕΠ" }, name: "Ραντεβού – {what}", name0: "Δημόσια υπηρεσία" },
    handwerker: { title: "Τεχνίτης / παράδοση", hint: "Το Livo σού θυμίζει την προηγούμενη μέρα – χρόνος να τακτοποιήσεις ή να ελευθερώσεις την πρόσβαση.", labels: { what: "Ποιος / τι;", date: "Ημερομηνία" }, ph: { what: "π.χ. υδραυλικός, παράδοση καναπέ" }, name: "{what}", name0: "Τεχνίτης / παράδοση" },
    friseur: { title: "Κομμωτήριο / ομορφιά", labels: { what: "Πού;", date: "Ημερομηνία" }, ph: { what: "π.χ. Κομμωτήριο Άννα" }, name: "Κομμωτήριο – {what}", name0: "Κομμωτήριο / ομορφιά" },
    rueckgabe: { title: "Επιστροφή αγοράς", hint: "Αγόρασες online; Συνήθως μπορείς να υπαναχωρήσεις μέσα σε 14 ημέρες από την παραλαβή, πολλά καταστήματα δίνουν 30. Το Livo σε ειδοποιεί έγκαιρα.", labels: { what: "Τι;", start: "Παραλαβή στις", days: "Προθεσμία επιστροφής (ημέρες)" }, ph: { what: "π.χ. παπούτσια από e-shop" }, name: "{what} – επιστροφή έως", name0: "Επιστροφή – λήξη προθεσμίας" },
    garantie: { title: "Εγγύηση", hint: "Πολλά προϊόντα έχουν εγγύηση 2 ετών από την αγορά – η ακριβής διάρκεια αναγράφεται στην απόδειξη ή στο έντυπο εγγύησης. Κράτα την απόδειξη.", labels: { what: "Τι;", start: "Αγορά στις", term: "Εγγύηση (μήνες)" }, ph: { what: "π.χ. πλυντήριο" }, name: "Εγγύηση {what} – λήγει", name0: "Λήξη εγγύησης" },
    verliehen: { title: "Δανεικά", hint: "Δράπανο, βιβλίο ή χρήματα: γράψε μέχρι πότε πρέπει να επιστραφούν – το Livo σε ειδοποιεί 3 ημέρες πριν.", labels: { what: "Τι και σε ποιον;", date: "Επιστροφή έως" }, ph: { what: "π.χ. δράπανο στον Νίκο" }, name: "{what} – επιστροφή έως", name0: "Δανεικό – επιστροφή έως" },
    nachhaken: { title: "Αναμονή απάντησης", hint: "Επιστροφή κλήσης, απάντηση από υπηρεσία, επιστροφή χρημάτων ή παράδοση: γράψε πότε το περιμένεις. Αν δεν έρθει τίποτα, το Livo σου θυμίζει εκείνη τη μέρα να ρωτήσεις ξανά.", labels: { what: "Τι περιμένεις;", date: "Να ρωτήσω ξανά στις" }, ph: { what: "π.χ. τηλέφωνο από τον ιδιοκτήτη" }, name: "Να ρωτήσω ξανά – {what}", name0: "Να ρωτήσω ξανά" },
    abgabe: { title: "Φόροι & τέλη", hint: "Τέλη κυκλοφορίας, ΕΝΦΙΑ ή άλλοι ετήσιοι φόροι: γράψε την προθεσμία – το Livo σε ειδοποιεί έγκαιρα, συνήθως κάθε χρόνο.", labels: { what: "Ποιος φόρος ή ποιο τέλος;", date: "Λήγει στις", every: "Επανάληψη" }, ph: { what: "π.χ. τέλη κυκλοφορίας, ΕΝΦΙΑ" }, name: "{what}", name0: "Φόροι & τέλη" },
    karte: { title: "Τραπεζική / πιστωτική κάρτα λήγει", hint: "Η τράπεζα συνήθως στέλνει μόνη της τη νέα κάρτα. Μετά πέρασέ τη στις συνδρομές, στα e-shop και στις εφαρμογές – αλλιώς οι πληρωμές αποτυγχάνουν.", labels: { what: "Ποια κάρτα;", month: "Ισχύει έως (μήνας/έτος στην κάρτα)" }, ph: { what: "π.χ. Visa, χρεωστική", month: "π.χ. 2028-03" }, name: "{what} – λήξη κάρτας", name0: "Λήξη κάρτας" },
    kredit: { title: "Δάνειο / λήξη σταθερού επιτοκίου", hint: "Πριν λήξει το σταθερό επιτόκιο, αξίζει να συγκρίνεις: μπορείς να μείνεις στην τράπεζά σου ή να αλλάξεις. Το Livo σε ειδοποιεί έξι μήνες πριν.", labels: { what: "Ποιο δάνειο;", date: "Το σταθερό επιτόκιο λήγει στις" }, ph: { what: "π.χ. στεγαστικό" }, name: "{what} – λήξη σταθερού επιτοκίου", name0: "Δάνειο – λήξη σταθερού επιτοκίου" },
    demo: { bill: "ΔΕΗ", phone: "Cosmote" }
  },
  es: {
    cat: { doc: "Documentos", car: "Coche", contract: "Contratos y seguros", health: "Salud", family: "Familia e hijos", travel: "Viajes y vacaciones", money: "Pagos", appt: "Citas", life: "Día a día", own: "Personalizado" },
    geburtstag: { title: "Cumpleaños", hint: "Livo te avisa cada año una semana antes – hay tiempo para el regalo.", labels: { who: "¿De quién es el cumpleaños?", date: "Cumpleaños (da igual el año)" }, ph: { who: "p. ej. mamá, Ana" }, name: "Cumpleaños de {what}", name0: "Cumpleaños" },
    hochzeitstag: { title: "Aniversario de boda", hint: "Livo te avisa cada año una semana antes.", labels: { date: "Fecha de la boda (da igual el año)" }, name0: "Aniversario de boda" },
    geschenk: { title: "Comprar el regalo", hint: "Livo te avisa 10 días antes del gran día: hay tiempo para pedirlo online.", name: "Regalo – {what}", name0: "Comprar el regalo" },
    kinderarzt: { title: "Pediatra (revisión, vacuna)", hint: "Las revisiones y vacunas están en la cartilla de salud del niño – pide cita con tiempo.", labels: { who: "¿Para quién?", date: "Cita el" }, ph: { who: "p. ej. Lucía" }, name: "Pediatra – {what}", name0: "Pediatra" },
    schule: { title: "Guardería y colegio", hint: "Las inscripciones suelen tener plazos fijos – mejor anotarlas pronto.", labels: { what: "¿Qué?", date: "Fecha" }, ph: { what: "p. ej. reunión de padres" }, name: "{what}", name0: "Guardería y colegio" },
    kinderpass: { title: "DNI / pasaporte (niño)", hint: "Los niños necesitan su propio documento para viajar. Solicita los nuevos documentos con tiempo – tarda unas semanas.", labels: { who: "¿Para quién?", date: "Válido hasta" }, ph: { who: "p. ej. Lucía" }, name: "DNI / pasaporte – {what}", name0: "DNI / pasaporte (niño)" },
    personalausweis: { title: "DNI / documento de identidad", hint: "Pide cita para renovarlo con tiempo – a veces tarda unas semanas.", labels: { date: "Válido hasta" } },
    reisepass: { title: "Pasaporte", hint: "Muchos países exigen al menos 6 meses de validez al entrar.", labels: { date: "Válido hasta" } },
    fuehrerschein: { title: "Carnet de conducir", hint: "La fecha de caducidad está en el carnet (campo 4b). Para renovarlo hace falta un reconocimiento médico.", labels: { date: "Válido hasta (campo 4b)" } },
    aufenthaltstitel: { title: "Permiso de residencia", hint: "Solicita la renovación con tiempo – las citas suelen escasear.", labels: { date: "Válido hasta" } },
    tuev: { title: "ITV", hint: "Según la antigüedad del coche, cada 1 o 2 años – la fecha está en la tarjeta ITV o en la pegatina.", labels: { month: "Próxima ITV (mes y año)" }, ph: { month: "p. ej. 2027-04" } },
    inspektion: { title: "Revisión del coche", hint: "Viene en el libro de mantenimiento o aparece en la pantalla del coche.", labels: { date: "Próxima revisión el" } },
    handy: {
      title: "Contrato de móvil / internet", hint: "Al terminar la permanencia normalmente puedes darte de baja cuando quieras – buen momento para comparar precios.",
      labels: { what: "Compañía", start: "Inicio del contrato", term: "Permanencia (meses)" }, ph: { what: "p. ej. Movistar" },
      name: "Contrato {what} – fin de permanencia", name0: "Móvil / internet – fin de permanencia"
    },
    versicherung: {
      title: "Seguro (hogar, responsabilidad civil …)", hint: "Tu baja tiene que llegar a la aseguradora antes de este día. Si no, la póliza suele renovarse un año más.",
      labels: { what: "¿Qué seguro?", end: "La póliza vence el", notice: "Preaviso (meses)" }, ph: { what: "p. ej. seguro de hogar" },
      name: "{what} – último día para darse de baja", name0: "Seguro – último día para darse de baja"
    },
    strom: {
      title: "Contrato de luz / gas", hint: "Puedes cambiar de compañía cuando termine la oferta. Comparar precios una vez al año compensa.",
      labels: { what: "Compañía", start: "Inicio del contrato", term: "Duración de la oferta (meses)" }, ph: { what: "p. ej. Iberdrola" },
      name: "Luz/gas {what} – comparar precios", name0: "Luz / gas – comparar precios"
    },
    abo: {
      title: "Suscripción / gimnasio", hint: "Tras la permanencia mínima normalmente puedes darte de baja con poca antelación.",
      labels: { what: "¿Qué?", start: "Inicio", term: "Permanencia mínima (meses)" }, ph: { what: "p. ej. gimnasio" },
      name: "{what} – fin de permanencia", name0: "Suscripción – fin de permanencia"
    },
    zahnarzt: { title: "Revisión dental", hint: "La mayoría de los dentistas recomienda una revisión cada 6 meses.", labels: { date: "Última revisión" } },
    checkup: { title: "Chequeo médico", hint: "Los chequeos regulares ayudan a detectar problemas a tiempo.", labels: { date: "Último chequeo" } },
    tetanus: { title: "Refuerzo del tétanos", hint: "El refuerzo de tétanos y difteria suele recomendarse cada 10 años.", labels: { date: "Última vacuna" } },
    arzttermin: { title: "Cita médica", labels: { who: "¿Con quién?", date: "Fecha" }, ph: { who: "p. ej. Dra. García" }, name: "Cita médica – {what}", name0: "Cita médica" },
    rechnung: { title: "Pagar una factura", labels: { what: "¿De qué?", date: "Vence el" }, ph: { what: "p. ej. luz" }, name: "Factura – {what}", name0: "Pagar una factura" },
    eigene: { title: "Plazo personalizado", labels: { title: "¿Qué?", date: "Vence el", every: "Repetición" }, ph: { title: "p. ej. renovar la tarjeta de aparcamiento" } },
    reise: { title: "Viaje / vacaciones", hint: "Livo te avisa 2 semanas antes: tiempo para el pasaporte, las maletas, las mascotas, las plantas y el correo.", labels: { what: "¿Adónde?", date: "Salida el" }, ph: { what: "p. ej. Mallorca" }, name: "Viaje – {what}", name0: "Viaje / vacaciones" },
    urlaubstage: { title: "Días de vacaciones", hint: "Añade los días de vacaciones que te da tu empresa. Livo cuenta los días laborables – sin fines de semana ni festivos – y te avisa una semana antes.", labels: { what: "Nombre", date: "Primer día de vacaciones", until: "Último día de vacaciones" }, ph: { what: "p. ej. vacaciones de Navidad" }, name: "{what}", name0: "Días de vacaciones" },
    checkin: { title: "Check-in online", hint: "Muchas aerolíneas abren el check-in online entre 24 y 48 horas antes de la salida. Livo te avisa el día anterior.", labels: { what: "¿Qué vuelo?", date: "Salida el" }, ph: { what: "p. ej. Iberia a Roma" }, name: "Check-in – {what}", name0: "Check-in online" },
    storno: { title: "Cancelación gratuita hasta", hint: "Muchos hoteles y apartamentos solo se pueden cancelar gratis hasta un día concreto. Lo encontrarás en la confirmación de la reserva.", labels: { what: "¿Qué reserva?", date: "Cancelación gratuita hasta el" }, ph: { what: "p. ej. hotel en Roma" }, name: "{what} – cancelación gratuita hasta", name0: "Reserva – cancelación gratuita hasta" },
    reiseimpfung: { title: "Vacunas para el viaje", hint: "Algunas vacunas necesitan varias citas. Lo mejor es consultar con tu médico o un centro de vacunación internacional 6 a 8 semanas antes del viaje.", labels: { date: "Salida el" }, name0: "Vacunas para el viaje – ir al médico" },
    einreise: { title: "Autorización de viaje / visado", hint: "Países como EE. UU. (ESTA), Canadá (eTA) y Reino Unido (ETA) exigen una autorización online antes del viaje. Según el país vale de 2 a 5 años, pero caduca con el pasaporte.", labels: { what: "¿Para qué país?", date: "Válida hasta" }, ph: { what: "p. ej. ESTA EE. UU." }, name: "{what} – válida hasta", name0: "Autorización de viaje / visado" },
    reiseversicherung: { title: "Seguro médico de viaje", hint: "En el extranjero, la sanidad pública a menudo cubre solo una parte de los costes o nada, por ejemplo la repatriación. Comprueba a tiempo que tu seguro sigue vigente.", labels: { what: "¿Qué seguro?", date: "Vence el" }, ph: { what: "p. ej. seguro anual de viaje" }, name: "{what} – vence", name0: "Seguro de viaje – vence" },
    termin: { title: "Cita", labels: { what: "¿Qué / con quién?", date: "Fecha" }, ph: { what: "p. ej. reunión con el Sr. García" }, name: "{what}", name0: "Cita" },
    behoerde: { title: "Cita en la administración", hint: "No olvides el DNI y los documentos. Muchas oficinas solo dan cita online, a menudo con semanas de antelación.", labels: { what: "¿Qué oficina?", date: "Fecha" }, ph: { what: "p. ej. Ayuntamiento" }, name: "Cita – {what}", name0: "Cita en la administración" },
    handwerker: { title: "Técnico / entrega", hint: "Livo te avisa el día anterior: tiempo para ordenar o despejar el acceso.", labels: { what: "¿Quién / qué?", date: "Fecha" }, ph: { what: "p. ej. fontanero, entrega del sofá" }, name: "{what}", name0: "Técnico / entrega" },
    friseur: { title: "Peluquería / estética", labels: { what: "¿Dónde?", date: "Fecha" }, ph: { what: "p. ej. Salón Ana" }, name: "Peluquería – {what}", name0: "Peluquería / estética" },
    rueckgabe: { title: "Devolución", hint: "¿Compra online? Normalmente puedes desistir en 14 días desde que recibes el pedido, y muchas tiendas dan 30. Livo te avisa a tiempo.", labels: { what: "¿Qué?", start: "Recibido el", days: "Plazo de devolución (días)" }, ph: { what: "p. ej. zapatos de una tienda online" }, name: "{what} – devolver hasta", name0: "Devolución – fin del plazo" },
    garantie: { title: "Garantía", hint: "Muchos productos tienen 2 años de garantía desde la compra; la duración exacta figura en el tique o en el certificado de garantía. Guarda el tique.", labels: { what: "¿Qué?", start: "Comprado el", term: "Garantía (meses)" }, ph: { what: "p. ej. lavadora" }, name: "Garantía {what} – vence", name0: "Fin de la garantía" },
    verliehen: { title: "Prestado", hint: "Un taladro, un libro o dinero: indica hasta cuándo debe volver; Livo te avisa 3 días antes.", labels: { what: "¿Qué y a quién?", date: "Devolver hasta" }, ph: { what: "p. ej. taladro a Juan" }, name: "{what} – devolver hasta", name0: "Préstamo – devolver hasta" },
    nachhaken: { title: "Esperando respuesta", hint: "Una llamada, la respuesta de un organismo, un reembolso o una entrega: indica cuándo lo esperas. Si no llega nada, Livo te recuerda ese día que reclames.", labels: { what: "¿Qué esperas?", date: "Reclamar el" }, ph: { what: "p. ej. llamada del casero" }, name: "Reclamar – {what}", name0: "Reclamar" },
    abgabe: { title: "Impuestos y tasas", hint: "Impuesto de circulación, IBI u otras tasas anuales: indica la fecha límite; Livo te avisa a tiempo, normalmente cada año.", labels: { what: "¿Qué impuesto o tasa?", date: "Vence el", every: "Repetición" }, ph: { what: "p. ej. impuesto de circulación, IBI" }, name: "{what}", name0: "Impuestos y tasas" },
    karte: { title: "Tarjeta bancaria / de crédito caduca", hint: "Normalmente el banco envía la nueva tarjeta solo. Después actualízala en suscripciones, tiendas online y apps; si no, los pagos fallan.", labels: { what: "¿Qué tarjeta?", month: "Válida hasta (mes/año de la tarjeta)" }, ph: { what: "p. ej. Visa, débito", month: "p. ej. 2028-03" }, name: "{what} – caduca la tarjeta", name0: "Caduca la tarjeta" },
    kredit: { title: "Préstamo / fin del tipo fijo", hint: "Antes de que termine el tipo fijo conviene comparar: puedes seguir con tu banco o cambiar a otro. Livo te avisa seis meses antes.", labels: { what: "¿Qué préstamo?", date: "El tipo fijo termina el" }, ph: { what: "p. ej. hipoteca" }, name: "{what} – fin del tipo fijo", name0: "Préstamo – fin del tipo fijo" },
    demo: { bill: "Luz", phone: "Movistar" }
  },
  fr: {
    cat: { doc: "Papiers d'identité", car: "Voiture", contract: "Contrats et assurances", health: "Santé", family: "Famille & enfants", travel: "Voyages & vacances", money: "Paiements", appt: "Rendez-vous", life: "Au quotidien", own: "Personnalisé" },
    geburtstag: { title: "Anniversaire", hint: "Livo vous prévient chaque année une semaine avant – le temps de trouver un cadeau.", labels: { who: "L'anniversaire de qui ?", date: "Date d'anniversaire (peu importe l'année)" }, ph: { who: "p. ex. maman, Léa" }, name: "Anniversaire de {what}", name0: "Anniversaire" },
    hochzeitstag: { title: "Anniversaire de mariage", hint: "Livo vous prévient chaque année une semaine avant.", labels: { date: "Date du mariage (peu importe l'année)" }, name0: "Anniversaire de mariage" },
    geschenk: { title: "Acheter le cadeau", hint: "Livo vous prévient 10 jours avant le grand jour – assez de temps pour commander en ligne.", name: "Cadeau – {what}", name0: "Acheter le cadeau" },
    kinderarzt: { title: "Pédiatre (visite, vaccin)", hint: "Les visites et les vaccins figurent dans le carnet de santé de l'enfant – prenez rendez-vous tôt.", labels: { who: "Pour qui ?", date: "Rendez-vous le" }, ph: { who: "p. ex. Léa" }, name: "Pédiatre – {what}", name0: "Pédiatre" },
    schule: { title: "Crèche & école", hint: "Les inscriptions ont souvent des dates limites – mieux vaut les noter tôt.", labels: { what: "Quoi ?", date: "Date" }, ph: { what: "p. ex. réunion parents-profs" }, name: "{what}", name0: "Crèche & école" },
    kinderpass: { title: "Pièce d'identité / passeport (enfant)", hint: "Les enfants ont besoin de leur propre document pour voyager. Demandez les nouveaux documents à temps – cela prend quelques semaines.", labels: { who: "Pour qui ?", date: "Valable jusqu'au" }, ph: { who: "p. ex. Léa" }, name: "Identité / passeport – {what}", name0: "Pièce d'identité / passeport (enfant)" },
    personalausweis: { title: "Carte d'identité", hint: "Prenez rendez-vous à temps pour le renouvellement – les délais peuvent atteindre plusieurs semaines.", labels: { date: "Valable jusqu'au" } },
    reisepass: { title: "Passeport", hint: "Beaucoup de pays exigent au moins 6 mois de validité à l'entrée.", labels: { date: "Valable jusqu'au" } },
    fuehrerschein: { title: "Permis de conduire", hint: "La date de fin de validité figure sur le permis (case 4b). Le permis au format carte se renouvelle tous les 15 ans.", labels: { date: "Valable jusqu'au (case 4b)" } },
    aufenthaltstitel: { title: "Titre de séjour", hint: "Demandez le renouvellement tôt – les rendez-vous sont souvent rares.", labels: { date: "Valable jusqu'au" } },
    tuev: { title: "Contrôle technique", hint: "En général tous les 2 ans – la date figure sur le dernier procès-verbal de contrôle.", labels: { month: "Prochain contrôle (mois et année)" }, ph: { month: "ex. 2027-04" } },
    inspektion: { title: "Révision de la voiture", hint: "Indiquée dans le carnet d'entretien ou sur l'écran de la voiture.", labels: { date: "Prochaine révision le" } },
    handy: {
      title: "Forfait mobile / box internet", hint: "Après la durée d'engagement, vous pouvez généralement résilier à tout moment – le bon moment pour comparer les prix.",
      labels: { what: "Opérateur", start: "Début du contrat", term: "Durée d'engagement (mois)" }, ph: { what: "ex. Orange" },
      name: "Forfait {what} – fin d'engagement", name0: "Mobile / internet – fin d'engagement"
    },
    versicherung: {
      title: "Assurance (habitation, responsabilité …)", hint: "Votre résiliation doit parvenir à l'assureur avant ce jour. Sinon, le contrat est souvent reconduit pour un an.",
      labels: { what: "Quelle assurance ?", end: "Le contrat se termine le", notice: "Préavis (mois)" }, ph: { what: "ex. assurance habitation" },
      name: "{what} – dernier jour pour résilier", name0: "Assurance – dernier jour pour résilier"
    },
    strom: {
      title: "Électricité / gaz", hint: "Vous pouvez changer de fournisseur. Comparer les prix une fois par an vaut la peine.",
      labels: { what: "Fournisseur", start: "Début du contrat", term: "Durée de l'offre (mois)" }, ph: { what: "ex. EDF" },
      name: "Énergie {what} – comparer les prix", name0: "Électricité / gaz – comparer les prix"
    },
    abo: {
      title: "Abonnement / salle de sport", hint: "Après la durée minimale, vous pouvez généralement résilier avec un court préavis.",
      labels: { what: "Quoi ?", start: "Début", term: "Durée minimale (mois)" }, ph: { what: "ex. salle de sport" },
      name: "{what} – fin de la durée minimale", name0: "Abonnement – fin de la durée minimale"
    },
    zahnarzt: { title: "Contrôle chez le dentiste", hint: "Beaucoup de dentistes conseillent un contrôle tous les 6 mois.", labels: { date: "Dernier contrôle" } },
    checkup: { title: "Bilan de santé", hint: "Des bilans réguliers aident à détecter les problèmes tôt.", labels: { date: "Dernier bilan" } },
    tetanus: { title: "Rappel du tétanos", hint: "Le rappel tétanos-diphtérie se fait en général tous les 10 ans environ.", labels: { date: "Dernière vaccination" } },
    arzttermin: { title: "Rendez-vous médical", labels: { who: "Avec qui ?", date: "Date" }, ph: { who: "ex. Dr Martin" }, name: "Rendez-vous – {what}", name0: "Rendez-vous médical" },
    rechnung: { title: "Payer une facture", labels: { what: "Pour quoi ?", date: "À payer le" }, ph: { what: "ex. électricité" }, name: "Facture – {what}", name0: "Payer une facture" },
    eigene: { title: "Échéance personnalisée", labels: { title: "Quoi ?", date: "Échéance le", every: "Répétition" }, ph: { title: "ex. renouveler la carte de stationnement" } },
    reise: { title: "Voyage / vacances", hint: "Livo vous prévient 2 semaines avant – le temps de penser au passeport, aux valises, aux animaux, aux plantes et au courrier.", labels: { what: "Où ?", date: "Départ le" }, ph: { what: "ex. Corse" }, name: "Voyage – {what}", name0: "Voyage / vacances" },
    urlaubstage: { title: "Jours de congé", hint: "Ajoutez les jours de congé accordés par votre employeur. Livo compte les jours ouvrés – sans week-ends ni jours fériés – et vous prévient une semaine avant.", labels: { what: "Nom", date: "Premier jour de congé", until: "Dernier jour de congé" }, ph: { what: "ex. congés de Noël" }, name: "{what}", name0: "Jours de congé" },
    checkin: { title: "Enregistrement en ligne", hint: "Beaucoup de compagnies aériennes ouvrent l'enregistrement en ligne 24 à 48 heures avant le départ. Livo vous prévient la veille.", labels: { what: "Quel vol ?", date: "Départ le" }, ph: { what: "ex. Air France pour Rome" }, name: "Enregistrement – {what}", name0: "Enregistrement en ligne" },
    storno: { title: "Annulation gratuite jusqu'au", hint: "Beaucoup d'hôtels et de locations ne s'annulent gratuitement que jusqu'à une certaine date. Elle figure dans la confirmation de réservation.", labels: { what: "Quelle réservation ?", date: "Annulation gratuite jusqu'au" }, ph: { what: "ex. hôtel à Rome" }, name: "{what} – annulation gratuite jusqu'au", name0: "Réservation – annulation gratuite jusqu'au" },
    reiseimpfung: { title: "Vaccins de voyage", hint: "Certains vaccins demandent plusieurs rendez-vous. Consultez de préférence votre médecin ou un centre de vaccinations internationales 6 à 8 semaines avant le départ.", labels: { date: "Départ le" }, name0: "Vaccins de voyage – voir le médecin" },
    einreise: { title: "Autorisation de voyage / visa", hint: "Des pays comme les États-Unis (ESTA), le Canada (AVE) et le Royaume-Uni (ETA) exigent une autorisation en ligne avant le voyage. Selon le pays, elle vaut 2 à 5 ans, mais expire avec le passeport.", labels: { what: "Pour quel pays ?", date: "Valable jusqu'au" }, ph: { what: "ex. ESTA États-Unis" }, name: "{what} – valable jusqu'au", name0: "Autorisation de voyage / visa" },
    reiseversicherung: { title: "Assurance santé voyage", hint: "À l'étranger, l'assurance maladie ne couvre souvent qu'une partie des frais, voire rien – par exemple pas le rapatriement. Vérifiez à temps que votre couverture est toujours valable.", labels: { what: "Quelle assurance ?", date: "Expire le" }, ph: { what: "ex. assurance voyage annuelle" }, name: "{what} – expire", name0: "Assurance voyage – expire" },
    termin: { title: "Rendez-vous", labels: { what: "Quoi / avec qui ?", date: "Date" }, ph: { what: "ex. réunion avec M. Martin" }, name: "{what}", name0: "Rendez-vous" },
    behoerde: { title: "Rendez-vous administratif", hint: "N'oubliez pas votre pièce d'identité et vos documents. Beaucoup d'administrations ne donnent rendez-vous qu'en ligne – souvent des semaines à l'avance.", labels: { what: "Quelle administration ?", date: "Date" }, ph: { what: "ex. mairie, préfecture" }, name: "Rendez-vous – {what}", name0: "Rendez-vous administratif" },
    handwerker: { title: "Artisan / livraison", hint: "Livo vous prévient la veille – le temps de ranger ou de dégager l'accès.", labels: { what: "Qui / quoi ?", date: "Date" }, ph: { what: "ex. plombier, livraison du canapé" }, name: "{what}", name0: "Artisan / livraison" },
    friseur: { title: "Coiffeur / beauté", labels: { what: "Où ?", date: "Date" }, ph: { what: "ex. Salon Anna" }, name: "Coiffeur – {what}", name0: "Coiffeur / beauté" },
    rueckgabe: { title: "Retour d'un achat", hint: "Acheté en ligne ? Vous avez en général 14 jours après la réception pour vous rétracter, et beaucoup de boutiques en accordent 30. Livo vous prévient à temps.", labels: { what: "Quoi ?", start: "Reçu le", days: "Délai de retour (jours)" }, ph: { what: "ex. chaussures commandées en ligne" }, name: "{what} – retour jusqu'au", name0: "Retour – fin du délai" },
    garantie: { title: "Garantie", hint: "Beaucoup de produits ont 2 ans de garantie à partir de l'achat – la durée exacte figure sur le ticket ou le bon de garantie. Gardez bien le ticket.", labels: { what: "Quoi ?", start: "Acheté le", term: "Garantie (mois)" }, ph: { what: "ex. lave-linge" }, name: "Garantie {what} – fin", name0: "Fin de la garantie" },
    verliehen: { title: "Prêté / emprunté", hint: "Une perceuse, un livre ou de l'argent : indiquez quand il doit revenir – Livo vous prévient 3 jours avant.", labels: { what: "Quoi et à qui ?", date: "À rendre le" }, ph: { what: "ex. perceuse à Paul" }, name: "{what} – à rendre le", name0: "Prêt – à rendre le" },
    nachhaken: { title: "En attente d'une réponse", hint: "Un rappel téléphonique, une réponse de l'administration, un remboursement ou une livraison : indiquez quand vous l'attendez. Si rien n'arrive, Livo vous rappelle ce jour-là de relancer.", labels: { what: "Qu'attendez-vous ?", date: "Relancer le" }, ph: { what: "ex. appel du propriétaire" }, name: "Relancer – {what}", name0: "Relancer" },
    abgabe: { title: "Impôts et taxes", hint: "Taxe foncière ou autres taxes annuelles : indiquez la date limite – Livo vous prévient à temps, en général chaque année.", labels: { what: "Quel impôt ou quelle taxe ?", date: "À payer le", every: "Répétition" }, ph: { what: "ex. taxe foncière" }, name: "{what}", name0: "Impôts et taxes" },
    karte: { title: "Carte bancaire qui expire", hint: "La banque envoie généralement la nouvelle carte d'elle-même. Mettez-la ensuite à jour dans vos abonnements, boutiques en ligne et applis – sinon les paiements échouent.", labels: { what: "Quelle carte ?", month: "Valable jusqu'à (mois/année sur la carte)" }, ph: { what: "ex. Visa, carte bleue", month: "ex. 2028-03" }, name: "{what} – carte qui expire", name0: "Carte qui expire" },
    kredit: { title: "Prêt / fin du taux fixe", hint: "Avant la fin du taux fixe, comparez : vous pouvez rester dans votre banque ou en changer. Livo vous prévient six mois avant.", labels: { what: "Quel prêt ?", date: "Fin du taux fixe le" }, ph: { what: "ex. prêt immobilier" }, name: "{what} – fin du taux fixe", name0: "Prêt – fin du taux fixe" },
    demo: { bill: "Électricité", phone: "Orange" }
  },
  nl: {
    cat: { doc: "Documenten", car: "Auto", contract: "Contracten & verzekeringen", health: "Gezondheid", family: "Gezin & kinderen", travel: "Reizen & vakantie", money: "Betalingen", appt: "Afspraken", life: "Dagelijks leven", own: "Eigen" },
    geburtstag: { title: "Verjaardag", hint: "Livo herinnert je elk jaar een week van tevoren – genoeg tijd voor een cadeau.", labels: { who: "Wie is er jarig?", date: "Verjaardag (het jaar maakt niet uit)" }, ph: { who: "bijv. mama, Emma" }, name: "Verjaardag {what}", name0: "Verjaardag" },
    hochzeitstag: { title: "Trouwdag", hint: "Livo herinnert je elk jaar een week van tevoren.", labels: { date: "Trouwdatum (het jaar maakt niet uit)" }, name0: "Trouwdag" },
    geschenk: { title: "Cadeau kopen", hint: "Livo herinnert je 10 dagen voor de grote dag – genoeg tijd om ook online te bestellen.", name: "Cadeau – {what}", name0: "Cadeau kopen" },
    kinderarzt: { title: "Consultatiebureau / kinderarts", hint: "Controles en vaccinaties staan in het groeiboekje of het vaccinatieoverzicht – maak op tijd een afspraak.", labels: { who: "Voor wie?", date: "Afspraak op" }, ph: { who: "bijv. Emma" }, name: "Kinderarts – {what}", name0: "Kinderarts" },
    schule: { title: "Opvang & school", hint: "Voor inschrijvingen gelden vaak vaste termijnen – zet ze er op tijd in.", labels: { what: "Wat?", date: "Datum" }, ph: { what: "bijv. ouderavond" }, name: "{what}", name0: "Opvang & school" },
    kinderpass: { title: "ID / paspoort (kind)", hint: "Kinderen hebben een eigen reisdocument nodig. Vraag nieuwe documenten op tijd aan – dat duurt een paar weken.", labels: { who: "Voor wie?", date: "Geldig tot" }, ph: { who: "bijv. Emma" }, name: "ID / paspoort – {what}", name0: "ID / paspoort (kind)" },
    personalausweis: { title: "Identiteitskaart", hint: "Vraag op tijd een nieuwe aan bij de gemeente – het maken duurt een paar weken.", labels: { date: "Geldig tot" } },
    reisepass: { title: "Paspoort", hint: "Veel landen eisen bij inreis nog minstens 6 maanden geldigheid.", labels: { date: "Geldig tot" } },
    fuehrerschein: { title: "Rijbewijs", hint: "De vervaldatum staat op je rijbewijs (veld 4b). Een rijbewijs is meestal 10 jaar geldig.", labels: { date: "Geldig tot (veld 4b)" } },
    aufenthaltstitel: { title: "Verblijfsvergunning", hint: "Vraag de verlenging op tijd aan – afspraken zijn vaak schaars.", labels: { date: "Geldig tot" } },
    tuev: { title: "APK / autokeuring", hint: "Bij oudere auto's meestal elk jaar – de vervaldatum staat op je keuringsbewijs.", labels: { month: "Volgende keuring (maand en jaar)" }, ph: { month: "bijv. 2027-04" } },
    inspektion: { title: "Onderhoudsbeurt", hint: "Staat in je onderhoudsboekje of op het display van de auto.", labels: { date: "Volgende beurt op" } },
    handy: {
      title: "Telefoon- / internetabonnement", hint: "Na de minimale looptijd kun je meestal maandelijks opzeggen – een goed moment om prijzen te vergelijken.",
      labels: { what: "Provider", start: "Start contract", term: "Minimale looptijd (maanden)" }, ph: { what: "bijv. KPN" },
      name: "Abonnement {what} – looptijd eindigt", name0: "Telefoon / internet – looptijd eindigt"
    },
    versicherung: {
      title: "Verzekering (inboedel, aansprakelijkheid …)", hint: "Vóór deze dag moet je opzegging bij de verzekeraar binnen zijn. Anders wordt de polis meestal verlengd.",
      labels: { what: "Welke verzekering?", end: "Polis loopt af op", notice: "Opzegtermijn (maanden)" }, ph: { what: "bijv. inboedelverzekering" },
      name: "{what} – laatste dag om op te zeggen", name0: "Verzekering – laatste dag om op te zeggen"
    },
    strom: {
      title: "Energiecontract", hint: "Na de looptijd kun je overstappen. Eén keer per jaar prijzen vergelijken loont.",
      labels: { what: "Leverancier", start: "Start contract", term: "Looptijd (maanden)" }, ph: { what: "bijv. Eneco" },
      name: "Energie {what} – prijzen vergelijken", name0: "Energie – prijzen vergelijken"
    },
    abo: {
      title: "Abonnement / sportschool", hint: "Na de minimale looptijd kun je meestal met een korte termijn opzeggen.",
      labels: { what: "Wat?", start: "Start", term: "Minimale looptijd (maanden)" }, ph: { what: "bijv. sportschool" },
      name: "{what} – looptijd eindigt", name0: "Abonnement – looptijd eindigt"
    },
    zahnarzt: { title: "Tandartscontrole", hint: "De meeste tandartsen raden elke 6 maanden een controle aan.", labels: { date: "Laatste controle" } },
    checkup: { title: "Gezondheidscheck", hint: "Regelmatige checks helpen om problemen vroeg te ontdekken.", labels: { date: "Laatste check" } },
    tetanus: { title: "Tetanusprik herhalen", hint: "Een herhaling tegen tetanus en difterie wordt meestal elke 10 jaar aangeraden.", labels: { date: "Laatste prik" } },
    arzttermin: { title: "Doktersafspraak", labels: { who: "Bij wie?", date: "Datum" }, ph: { who: "bijv. huisarts Jansen" }, name: "Afspraak – {what}", name0: "Doktersafspraak" },
    rechnung: { title: "Rekening betalen", labels: { what: "Waarvoor?", date: "Betalen vóór" }, ph: { what: "bijv. energie" }, name: "Rekening – {what}", name0: "Rekening betalen" },
    eigene: { title: "Eigen deadline", labels: { title: "Wat?", date: "Datum", every: "Herhalen" }, ph: { title: "bijv. parkeervergunning verlengen" } },
    reise: { title: "Reis / vakantie", hint: "Livo herinnert je 2 weken van tevoren – tijd voor paspoort, koffers, huisdieren, planten en post.", labels: { what: "Waarheen?", date: "Vertrek op" }, ph: { what: "bijv. Mallorca" }, name: "Reis – {what}", name0: "Reis / vakantie" },
    urlaubstage: { title: "Vrije dagen", hint: "Voeg de vrije dagen van je werkgever toe. Livo telt de werkdagen – zonder weekenden en feestdagen – en herinnert je een week van tevoren.", labels: { what: "Naam", date: "Eerste vrije dag", until: "Laatste vrije dag" }, ph: { what: "bijv. kerstvakantie" }, name: "{what}", name0: "Vrije dagen" },
    checkin: { title: "Online inchecken", hint: "Veel luchtvaartmaatschappijen openen het online inchecken 24 tot 48 uur voor vertrek. Livo herinnert je de dag ervoor.", labels: { what: "Welke vlucht?", date: "Vertrek op" }, ph: { what: "bijv. KLM naar Rome" }, name: "Inchecken – {what}", name0: "Online inchecken" },
    storno: { title: "Gratis annuleren tot", hint: "Veel hotels en vakantiehuizen kun je maar tot een bepaalde dag gratis annuleren. Die datum staat in je boekingsbevestiging.", labels: { what: "Welke boeking?", date: "Gratis annuleren tot" }, ph: { what: "bijv. hotel in Rome" }, name: "{what} – gratis annuleren tot", name0: "Boeking – gratis annuleren tot" },
    reiseimpfung: { title: "Reisvaccinaties", hint: "Sommige vaccinaties hebben meerdere afspraken nodig. Laat je het liefst 6 tot 8 weken voor vertrek adviseren door je huisarts of een reisvaccinatiebureau.", labels: { date: "Vertrek op" }, name0: "Reisvaccinaties – naar de dokter" },
    einreise: { title: "Reistoestemming / visum", hint: "Landen zoals de VS (ESTA), Canada (eTA) en het VK (ETA) vragen vóór de reis een online reistoestemming. Afhankelijk van het land is die 2 tot 5 jaar geldig, maar hij vervalt met je paspoort.", labels: { what: "Voor welk land?", date: "Geldig tot" }, ph: { what: "bijv. ESTA VS" }, name: "{what} – geldig tot", name0: "Reistoestemming / visum" },
    reiseversicherung: { title: "Reisverzekering (medisch)", hint: "In het buitenland vergoedt je zorgverzekering vaak maar een deel van de kosten of niets – bijvoorbeeld geen repatriëring. Check op tijd of je dekking nog loopt.", labels: { what: "Welke verzekering?", date: "Verloopt op" }, ph: { what: "bijv. doorlopende reisverzekering" }, name: "{what} – verloopt", name0: "Reisverzekering – verloopt" },
    termin: { title: "Afspraak", labels: { what: "Wat / met wie?", date: "Datum" }, ph: { what: "bijv. overleg met meneer De Vries" }, name: "{what}", name0: "Afspraak" },
    behoerde: { title: "Afspraak bij gemeente / instantie", hint: "Vergeet je ID en papieren niet. Veel instanties geven alleen online afspraken – vaak weken van tevoren.", labels: { what: "Welke instantie?", date: "Datum" }, ph: { what: "bijv. gemeente" }, name: "Afspraak – {what}", name0: "Afspraak instantie" },
    handwerker: { title: "Monteur / levering", hint: "Livo herinnert je de dag ervoor – tijd om op te ruimen of de toegang vrij te maken.", labels: { what: "Wie / wat?", date: "Datum" }, ph: { what: "bijv. loodgieter, levering bank" }, name: "{what}", name0: "Monteur / levering" },
    friseur: { title: "Kapper / beauty", labels: { what: "Waar?", date: "Datum" }, ph: { what: "bijv. Salon Anna" }, name: "Kapper – {what}", name0: "Kapper / beauty" },
    rueckgabe: { title: "Retourneren", hint: "Online gekocht? Meestal mag je binnen 14 dagen na ontvangst herroepen, en veel winkels geven 30 dagen. Livo herinnert je op tijd.", labels: { what: "Wat?", start: "Ontvangen op", days: "Retourtermijn (dagen)" }, ph: { what: "bijv. schoenen uit een webshop" }, name: "{what} – retour vóór", name0: "Retour – termijn eindigt" },
    garantie: { title: "Garantie", hint: "Veel producten hebben 2 jaar garantie vanaf aankoop – de precieze duur staat op de kassabon of het garantiebewijs. Bewaar de bon goed.", labels: { what: "Wat?", start: "Gekocht op", term: "Garantie (maanden)" }, ph: { what: "bijv. wasmachine" }, name: "Garantie {what} – eindigt", name0: "Garantie eindigt" },
    verliehen: { title: "Uitgeleend / geleend", hint: "Een boormachine, boek of geld: vul in wanneer het terug moet zijn – Livo herinnert je 3 dagen van tevoren.", labels: { what: "Wat en aan wie?", date: "Terug vóór" }, ph: { what: "bijv. boormachine aan Tom" }, name: "{what} – terug vóór", name0: "Uitgeleend – terug vóór" },
    nachhaken: { title: "Wachten op antwoord", hint: "Terugbellen, antwoord van een instantie, terugbetaling of levering: vul in wanneer je het verwacht. Komt er niets, dan herinnert Livo je die dag eraan om na te vragen.", labels: { what: "Waar wacht je op?", date: "Navragen op" }, ph: { what: "bijv. terugbellen door de verhuurder" }, name: "Navragen – {what}", name0: "Navragen" },
    abgabe: { title: "Belastingen & heffingen", hint: "Motorrijtuigenbelasting, gemeentelijke heffingen of andere jaarlijkse kosten: vul de datum in – Livo herinnert je op tijd, standaard elk jaar.", labels: { what: "Welke belasting of heffing?", date: "Betalen vóór", every: "Herhalen" }, ph: { what: "bijv. gemeentelijke belastingen" }, name: "{what}", name0: "Belastingen & heffingen" },
    karte: { title: "Bankpas / creditcard verloopt", hint: "De bank stuurt de nieuwe pas meestal vanzelf. Pas daarna je gegevens aan bij abonnementen, webshops en apps – anders mislukken betalingen.", labels: { what: "Welke kaart?", month: "Geldig tot (maand/jaar op de kaart)" }, ph: { what: "bijv. Visa, bankpas", month: "bijv. 2028-03" }, name: "{what} – kaart verloopt", name0: "Kaart verloopt" },
    kredit: { title: "Hypotheek / rentevaste periode eindigt", hint: "Voordat je rentevaste periode afloopt, loont vergelijken: je kunt bij je bank blijven of overstappen. Livo herinnert je een half jaar van tevoren.", labels: { what: "Welke lening?", date: "Rentevaste periode eindigt op" }, ph: { what: "bijv. hypotheek" }, name: "{what} – rentevaste periode eindigt", name0: "Rentevaste periode eindigt" },
    demo: { bill: "Energie", phone: "KPN" }
  },
  pt: {
    cat: { doc: "Documentos", car: "Carro", contract: "Contratos e seguros", health: "Saúde", family: "Família e filhos", travel: "Viagens e férias", money: "Pagamentos", appt: "Marcações", life: "Dia a dia", own: "Personalizado" },
    geburtstag: { title: "Aniversário", hint: "O Livo envia um lembrete todos os anos, uma semana antes – há tempo para o presente.", labels: { who: "De quem é o aniversário?", date: "Aniversário (o ano não importa)" }, ph: { who: "p. ex. mãe, Ana" }, name: "Aniversário de {what}", name0: "Aniversário" },
    hochzeitstag: { title: "Aniversário de casamento", hint: "O Livo envia um lembrete todos os anos, uma semana antes.", labels: { date: "Data do casamento (o ano não importa)" }, name0: "Aniversário de casamento" },
    geschenk: { title: "Comprar o presente", hint: "O Livo avisa-o 10 dias antes do grande dia – há tempo para encomendar online.", name: "Presente – {what}", name0: "Comprar o presente" },
    kinderarzt: { title: "Pediatra (consulta, vacina)", hint: "As consultas e vacinas constam do boletim de saúde da criança – marque a consulta com antecedência.", labels: { who: "Para quem?", date: "Consulta a" }, ph: { who: "p. ex. Inês" }, name: "Pediatra – {what}", name0: "Pediatra" },
    schule: { title: "Creche e escola", hint: "As inscrições têm muitas vezes prazos fixos – é melhor registá-los cedo.", labels: { what: "O quê?", date: "Data" }, ph: { what: "p. ex. reunião de pais" }, name: "{what}", name0: "Creche e escola" },
    kinderpass: { title: "Documento / passaporte (criança)", hint: "As crianças precisam do seu próprio documento para viajar. Peça os novos documentos a tempo – demora algumas semanas.", labels: { who: "Para quem?", date: "Válido até" }, ph: { who: "p. ex. Inês" }, name: "Documento – {what}", name0: "Documento / passaporte (criança)" },
    personalausweis: { title: "Cartão de Cidadão / identidade", hint: "Peça a renovação com antecedência – pode demorar algumas semanas.", labels: { date: "Válido até" } },
    reisepass: { title: "Passaporte", hint: "Muitos países exigem pelo menos 6 meses de validade à entrada.", labels: { date: "Válido até" } },
    fuehrerschein: { title: "Carta de condução", hint: "A data de validade está na carta (campo 4b). Renove a tempo para poder continuar a conduzir.", labels: { date: "Válida até (campo 4b)" } },
    aufenthaltstitel: { title: "Autorização de residência", hint: "Peça a renovação cedo – as marcações costumam ser difíceis.", labels: { date: "Válida até" } },
    tuev: { title: "Inspeção do carro", hint: "Conforme a idade do carro, a cada 1 ou 2 anos – a data está no último certificado de inspeção.", labels: { month: "Próxima inspeção (mês e ano)" }, ph: { month: "ex.: 2027-04" } },
    inspektion: { title: "Revisão do carro", hint: "Está no livro de manutenção ou aparece no painel do carro.", labels: { date: "Próxima revisão em" } },
    handy: {
      title: "Contrato de telemóvel / internet", hint: "Depois do período de fidelização pode normalmente cancelar a qualquer momento – boa altura para comparar preços.",
      labels: { what: "Operadora", start: "Início do contrato", term: "Fidelização (meses)" }, ph: { what: "ex.: MEO" },
      name: "Contrato {what} – fim da fidelização", name0: "Telemóvel / internet – fim da fidelização"
    },
    versicherung: {
      title: "Seguro (casa, responsabilidade civil …)", hint: "O cancelamento tem de chegar à seguradora até este dia. Caso contrário, a apólice costuma renovar por mais um ano.",
      labels: { what: "Que seguro?", end: "A apólice termina em", notice: "Pré-aviso (meses)" }, ph: { what: "ex.: seguro de casa" },
      name: "{what} – último dia para cancelar", name0: "Seguro – último dia para cancelar"
    },
    strom: {
      title: "Contrato de luz / gás", hint: "Pode mudar de fornecedor. Comparar preços uma vez por ano compensa.",
      labels: { what: "Fornecedor", start: "Início do contrato", term: "Duração da oferta (meses)" }, ph: { what: "ex.: EDP" },
      name: "Luz/gás {what} – comparar preços", name0: "Luz / gás – comparar preços"
    },
    abo: {
      title: "Subscrição / ginásio", hint: "Depois do período mínimo pode normalmente cancelar com pouco pré-aviso.",
      labels: { what: "O quê?", start: "Início", term: "Período mínimo (meses)" }, ph: { what: "ex.: ginásio" },
      name: "{what} – fim do período mínimo", name0: "Subscrição – fim do período mínimo"
    },
    zahnarzt: { title: "Consulta no dentista", hint: "A maioria dos dentistas recomenda uma consulta a cada 6 meses.", labels: { date: "Última consulta" } },
    checkup: { title: "Check-up", hint: "Exames regulares ajudam a detetar problemas cedo.", labels: { date: "Último check-up" } },
    tetanus: { title: "Reforço do tétano", hint: "O reforço contra tétano e difteria costuma ser recomendado a cada 10 anos.", labels: { date: "Última vacina" } },
    arzttermin: { title: "Consulta médica", labels: { who: "Com quem?", date: "Data" }, ph: { who: "ex.: Dra. Silva" }, name: "Consulta – {what}", name0: "Consulta médica" },
    rechnung: { title: "Pagar uma fatura", labels: { what: "De quê?", date: "Vence em" }, ph: { what: "ex.: luz" }, name: "Fatura – {what}", name0: "Pagar uma fatura" },
    eigene: { title: "Prazo personalizado", labels: { title: "O quê?", date: "Data", every: "Repetição" }, ph: { title: "ex.: renovar o dístico de estacionamento" } },
    reise: { title: "Viagem / férias", hint: "O Livo avisa-o 2 semanas antes – tempo para o passaporte, as malas, os animais, as plantas e o correio.", labels: { what: "Para onde?", date: "Partida a" }, ph: { what: "ex. Madeira" }, name: "Viagem – {what}", name0: "Viagem / férias" },
    urlaubstage: { title: "Dias de férias", hint: "Adicione os dias de férias dados pela sua entidade patronal. O Livo conta os dias úteis – sem fins de semana nem feriados – e avisa uma semana antes.", labels: { what: "Nome", date: "Primeiro dia de férias", until: "Último dia de férias" }, ph: { what: "ex. férias de Natal" }, name: "{what}", name0: "Dias de férias" },
    checkin: { title: "Check-in online", hint: "Muitas companhias aéreas abrem o check-in online 24 a 48 horas antes da partida. O Livo avisa-o na véspera.", labels: { what: "Que voo?", date: "Partida a" }, ph: { what: "ex. TAP para Roma" }, name: "Check-in – {what}", name0: "Check-in online" },
    storno: { title: "Cancelamento gratuito até", hint: "Muitos hotéis e alojamentos só podem ser cancelados gratuitamente até um certo dia. A data está na confirmação da reserva.", labels: { what: "Que reserva?", date: "Cancelamento gratuito até" }, ph: { what: "ex. hotel em Roma" }, name: "{what} – cancelamento gratuito até", name0: "Reserva – cancelamento gratuito até" },
    reiseimpfung: { title: "Vacinas para viagem", hint: "Algumas vacinas precisam de várias consultas. O ideal é aconselhar-se com o seu médico ou numa consulta do viajante 6 a 8 semanas antes da partida.", labels: { date: "Partida a" }, name0: "Vacinas para viagem – ir ao médico" },
    einreise: { title: "Autorização de viagem / visto", hint: "Países como os EUA (ESTA), o Canadá (eTA) e o Reino Unido (ETA) exigem uma autorização online antes da viagem. Conforme o país, vale 2 a 5 anos, mas caduca com o passaporte.", labels: { what: "Para que país?", date: "Válida até" }, ph: { what: "ex. ESTA EUA" }, name: "{what} – válida até", name0: "Autorização de viagem / visto" },
    reiseversicherung: { title: "Seguro de saúde em viagem", hint: "No estrangeiro, o serviço público de saúde muitas vezes só cobre parte dos custos ou nada – por exemplo, o repatriamento. Verifique a tempo se a sua cobertura ainda está ativa.", labels: { what: "Que seguro?", date: "Termina a" }, ph: { what: "ex. seguro de viagem anual" }, name: "{what} – termina", name0: "Seguro de viagem – termina" },
    termin: { title: "Marcação", labels: { what: "O quê / com quem?", date: "Data" }, ph: { what: "ex. reunião com o Sr. Silva" }, name: "{what}", name0: "Marcação" },
    behoerde: { title: "Marcação num serviço público", hint: "Não se esqueça do documento de identificação e dos papéis. Muitos serviços só fazem marcações online – muitas vezes com semanas de antecedência.", labels: { what: "Que serviço?", date: "Data" }, ph: { what: "ex. Loja do Cidadão" }, name: "Marcação – {what}", name0: "Serviço público" },
    handwerker: { title: "Técnico / entrega", hint: "O Livo avisa-o na véspera – tempo para arrumar ou libertar o acesso.", labels: { what: "Quem / o quê?", date: "Data" }, ph: { what: "ex. canalizador, entrega do sofá" }, name: "{what}", name0: "Técnico / entrega" },
    friseur: { title: "Cabeleireiro / estética", labels: { what: "Onde?", date: "Data" }, ph: { what: "ex. Salão Ana" }, name: "Cabeleireiro – {what}", name0: "Cabeleireiro / estética" },
    rueckgabe: { title: "Devolução", hint: "Comprou online? Normalmente pode desistir no prazo de 14 dias após a receção, e muitas lojas dão 30. O Livo avisa-o a tempo.", labels: { what: "O quê?", start: "Recebido em", days: "Prazo de devolução (dias)" }, ph: { what: "ex.: sapatos de uma loja online" }, name: "{what} – devolver até", name0: "Devolução – fim do prazo" },
    garantie: { title: "Garantia", hint: "Muitos produtos têm 2 anos de garantia a partir da compra – a duração exata está no talão ou no certificado de garantia. Guarde bem o talão.", labels: { what: "O quê?", start: "Comprado em", term: "Garantia (meses)" }, ph: { what: "ex.: máquina de lavar" }, name: "Garantia {what} – termina", name0: "Fim da garantia" },
    verliehen: { title: "Emprestado", hint: "Um berbequim, um livro ou dinheiro: indique até quando deve voltar – o Livo avisa-o 3 dias antes.", labels: { what: "O quê e a quem?", date: "Devolver até" }, ph: { what: "ex.: berbequim ao João" }, name: "{what} – devolver até", name0: "Empréstimo – devolver até" },
    nachhaken: { title: "À espera de resposta", hint: "Uma chamada, a resposta de um serviço, um reembolso ou uma entrega: indique quando espera. Se nada chegar, o Livo lembra-o nesse dia de insistir.", labels: { what: "De que está à espera?", date: "Insistir em" }, ph: { what: "ex.: chamada do senhorio" }, name: "Insistir – {what}", name0: "Insistir" },
    abgabe: { title: "Impostos e taxas", hint: "IUC, IMI ou outras taxas anuais: indique a data limite – o Livo avisa-o a tempo, normalmente todos os anos.", labels: { what: "Que imposto ou taxa?", date: "Vence em", every: "Repetição" }, ph: { what: "ex.: IUC, IMI" }, name: "{what}", name0: "Impostos e taxas" },
    karte: { title: "Cartão bancário / de crédito expira", hint: "Normalmente o banco envia o novo cartão sozinho. Depois atualize-o nas subscrições, lojas online e apps – caso contrário, os pagamentos falham.", labels: { what: "Que cartão?", month: "Válido até (mês/ano no cartão)" }, ph: { what: "ex.: Visa, multibanco", month: "ex.: 2028-03" }, name: "{what} – cartão expira", name0: "Cartão expira" },
    kredit: { title: "Crédito / fim da taxa fixa", hint: "Antes de terminar a taxa fixa, vale a pena comparar: pode ficar no seu banco ou mudar para outro. O Livo avisa-o seis meses antes.", labels: { what: "Que crédito?", date: "A taxa fixa termina em" }, ph: { what: "ex.: crédito habitação" }, name: "{what} – fim da taxa fixa", name0: "Crédito – fim da taxa fixa" },
    demo: { bill: "Luz", phone: "MEO" }
  },
  tr: {
    cat: { doc: "Belgeler", car: "Araç", contract: "Sözleşmeler ve sigortalar", health: "Sağlık", family: "Aile & çocuklar", travel: "Seyahat & tatil", money: "Ödemeler", appt: "Randevular", life: "Günlük hayat", own: "Kendi" },
    geburtstag: { title: "Doğum günü", hint: "Livo her yıl bir hafta önceden hatırlatır – hediye için zaman kalır.", labels: { who: "Kimin doğum günü?", date: "Doğum günü (yıl önemli değil)" }, ph: { who: "ör. annem, Ayşe" }, name: "{what} – doğum günü", name0: "Doğum günü" },
    hochzeitstag: { title: "Evlilik yıldönümü", hint: "Livo her yıl bir hafta önceden hatırlatır.", labels: { date: "Evlilik tarihi (yıl önemli değil)" }, name0: "Evlilik yıldönümü" },
    geschenk: { title: "Hediye al", hint: "Livo büyük günden 10 gün önce hatırlatır – online sipariş için de zaman kalır.", name: "Hediye – {what}", name0: "Hediye al" },
    kinderarzt: { title: "Çocuk doktoru (kontrol, aşı)", hint: "Kontroller ve aşılar çocuğun aşı kartında yazar – randevuyu erken al.", labels: { who: "Kimin için?", date: "Randevu tarihi" }, ph: { who: "ör. Elif" }, name: "Çocuk doktoru – {what}", name0: "Çocuk doktoru" },
    schule: { title: "Kreş & okul", hint: "Kayıtların çoğu zaman sabit son tarihleri olur – erkenden ekle.", labels: { what: "Ne?", date: "Tarih" }, ph: { what: "ör. veli toplantısı" }, name: "{what}", name0: "Kreş & okul" },
    kinderpass: { title: "Kimlik / pasaport (çocuk)", hint: "Çocukların seyahat için kendi belgesi olmalı. Yeni belgeye zamanında başvur – birkaç hafta sürer.", labels: { who: "Kimin için?", date: "Geçerlilik tarihi" }, ph: { who: "ör. Elif" }, name: "Kimlik / pasaport – {what}", name0: "Kimlik / pasaport (çocuk)" },
    personalausweis: { title: "Kimlik kartı", hint: "Yenilemek için zamanında randevu al – birkaç hafta sürebilir.", labels: { date: "Geçerlilik tarihi" } },
    reisepass: { title: "Pasaport", hint: "Birçok ülke girişte en az 6 ay geçerlilik ister.", labels: { date: "Geçerlilik tarihi" } },
    fuehrerschein: { title: "Ehliyet", hint: "Son geçerlilik tarihi ehliyetin üzerinde yazar (4b alanı).", labels: { date: "Geçerlilik tarihi (4b alanı)" } },
    aufenthaltstitel: { title: "Oturma izni", hint: "Uzatma başvurusunu erken yap – randevu bulmak çoğu zaman zor.", labels: { date: "Geçerlilik tarihi" } },
    tuev: { title: "Araç muayenesi", hint: "Genelde 2 yılda bir – tarih ruhsatta veya son muayene raporunda yazar.", labels: { month: "Sonraki muayene (ay ve yıl)" }, ph: { month: "örn. 2027-04" } },
    inspektion: { title: "Araç bakımı", hint: "Bakım kitapçığında veya aracın ekranında görünür.", labels: { date: "Sonraki bakım tarihi" } },
    handy: {
      title: "Telefon / internet sözleşmesi", hint: "Taahhüt bitince çoğu zaman istediğin zaman iptal edebilirsin – fiyatları karşılaştırmak için iyi bir an.",
      labels: { what: "Operatör", start: "Sözleşme başlangıcı", term: "Taahhüt süresi (ay)" }, ph: { what: "örn. Turkcell" },
      name: "{what} sözleşmesi – taahhüt bitiyor", name0: "Telefon / internet – taahhüt bitiyor"
    },
    versicherung: {
      title: "Sigorta (konut, kasko …)", hint: "İptal talebin bu güne kadar sigorta şirketine ulaşmalı. Yoksa poliçe genelde bir yıl daha yenilenir.",
      labels: { what: "Hangi sigorta?", end: "Poliçe bitiş tarihi", notice: "İptal bildirim süresi (ay)" }, ph: { what: "örn. konut sigortası" },
      name: "{what} – iptal için son gün", name0: "Sigorta – iptal için son gün"
    },
    strom: {
      title: "Elektrik / doğalgaz", hint: "Sözleşme bitince tedarikçini değiştirebilirsin. Yılda bir fiyat karşılaştırmak kazandırır.",
      labels: { what: "Tedarikçi", start: "Sözleşme başlangıcı", term: "Sözleşme süresi (ay)" }, ph: { what: "örn. Enerjisa" },
      name: "Enerji {what} – fiyatları karşılaştır", name0: "Elektrik / doğalgaz – fiyatları karşılaştır"
    },
    abo: {
      title: "Abonelik / spor salonu", hint: "Asgari süre bitince genelde kısa sürede iptal edebilirsin.",
      labels: { what: "Ne?", start: "Başlangıç", term: "Asgari süre (ay)" }, ph: { what: "örn. spor salonu" },
      name: "{what} – asgari süre bitiyor", name0: "Abonelik – asgari süre bitiyor"
    },
    zahnarzt: { title: "Diş kontrolü", hint: "Çoğu diş hekimi 6 ayda bir kontrol önerir.", labels: { date: "Son kontrol" } },
    checkup: { title: "Check-up", hint: "Düzenli kontroller sorunları erken fark etmeye yardımcı olur.", labels: { date: "Son check-up" } },
    tetanus: { title: "Tetanoz rapel aşısı", hint: "Tetanoz ve difteri rapel aşısı genelde 10 yılda bir önerilir.", labels: { date: "Son aşı" } },
    arzttermin: { title: "Doktor randevusu", labels: { who: "Kimde?", date: "Tarih" }, ph: { who: "örn. Dr. Yılmaz" }, name: "Doktor – {what}", name0: "Doktor randevusu" },
    rechnung: { title: "Fatura ödemesi", labels: { what: "Ne için?", date: "Son ödeme tarihi" }, ph: { what: "örn. elektrik" }, name: "Fatura – {what}", name0: "Fatura öde" },
    eigene: { title: "Kendi tarihin", labels: { title: "Ne?", date: "Tarih", every: "Tekrar" }, ph: { title: "örn. otopark kartını yenile" } },
    reise: { title: "Seyahat / tatil", hint: "Livo 2 hafta önceden hatırlatır – pasaport, bavul, evcil hayvan, bitkiler ve posta için zaman kalır.", labels: { what: "Nereye?", date: "Gidiş tarihi" }, ph: { what: "örn. Antalya" }, name: "Seyahat – {what}", name0: "Seyahat / tatil" },
    urlaubstage: { title: "İzin günleri", hint: "İşvereninden aldığın izin günlerini ekle. Livo iş günlerini sayar – hafta sonları ve resmî tatiller hariç – ve bir hafta önce hatırlatır.", labels: { what: "Ad", date: "İlk izin günü", until: "Son izin günü" }, ph: { what: "örn. yılbaşı izni" }, name: "{what}", name0: "İzin günleri" },
    checkin: { title: "Online check-in", hint: "Birçok havayolu online check-in'i kalkıştan 24 ila 48 saat önce açar. Livo bir gün önce hatırlatır.", labels: { what: "Hangi uçuş?", date: "Uçuş tarihi" }, ph: { what: "örn. THY Roma uçuşu" }, name: "Check-in – {what}", name0: "Online check-in" },
    storno: { title: "Ücretsiz iptal son günü", hint: "Birçok otel ve tatil evi sadece belli bir güne kadar ücretsiz iptal edilebilir. Tarih rezervasyon onayında yazar.", labels: { what: "Hangi rezervasyon?", date: "Ücretsiz iptal son günü" }, ph: { what: "örn. Roma'daki otel" }, name: "{what} – ücretsiz iptal son günü", name0: "Rezervasyon – ücretsiz iptal son günü" },
    reiseimpfung: { title: "Seyahat aşıları", hint: "Bazı aşılar birkaç randevu gerektirir. En iyisi seyahatten 6–8 hafta önce doktoruna danış.", labels: { date: "Gidiş tarihi" }, name0: "Seyahat aşıları – doktora git" },
    einreise: { title: "Seyahat izni / vize", hint: "ABD (ESTA), Kanada (eTA) ve Birleşik Krallık (ETA) gibi ülkeler seyahatten önce online izin ister. Ülkeye göre 2 ila 5 yıl geçerlidir, ama pasaportun bitince o da biter.", labels: { what: "Hangi ülke için?", date: "Geçerlilik sonu" }, ph: { what: "örn. ESTA ABD" }, name: "{what} – geçerlilik sonu", name0: "Seyahat izni / vize" },
    reiseversicherung: { title: "Seyahat sağlık sigortası", hint: "Yurt dışında genel sağlık sigortası masrafların çoğu zaman sadece bir kısmını karşılar ya da hiçbirini – örneğin ülkeye geri nakli. Sigortanın hâlâ geçerli olduğunu zamanında kontrol et.", labels: { what: "Hangi sigorta?", date: "Bitiş tarihi" }, ph: { what: "örn. yıllık seyahat sigortası" }, name: "{what} – bitiyor", name0: "Seyahat sigortası – bitiyor" },
    termin: { title: "Randevu", labels: { what: "Ne / kiminle?", date: "Tarih" }, ph: { what: "örn. Ahmet Bey ile toplantı" }, name: "{what}", name0: "Randevu" },
    behoerde: { title: "Resmi daire randevusu", hint: "Kimliğini ve belgelerini unutma. Birçok daire randevuyu sadece online verir – çoğu zaman haftalar önceden.", labels: { what: "Hangi daire?", date: "Tarih" }, ph: { what: "örn. nüfus müdürlüğü" }, name: "Randevu – {what}", name0: "Resmi daire randevusu" },
    handwerker: { title: "Usta / teslimat", hint: "Livo bir gün önce hatırlatır – ortalığı toplamak ya da yolu açmak için zamanın olur.", labels: { what: "Kim / ne?", date: "Tarih" }, ph: { what: "örn. tesisatçı, kanepe teslimatı" }, name: "{what}", name0: "Usta / teslimat" },
    friseur: { title: "Kuaför / güzellik", labels: { what: "Nerede?", date: "Tarih" }, ph: { what: "örn. Kuaför Ayşe" }, name: "Kuaför – {what}", name0: "Kuaför / güzellik" },
    rueckgabe: { title: "İade", hint: "İnternetten mi aldın? Genellikle ürünü teslim aldıktan sonra 14 gün içinde cayma hakkın var, birçok mağaza 30 gün tanıyor. Livo seni zamanında uyarır.", labels: { what: "Ne?", start: "Teslim alındı", days: "İade süresi (gün)" }, ph: { what: "örn. internetten alınan ayakkabı" }, name: "{what} – son iade günü", name0: "İade – süre doluyor" },
    garantie: { title: "Garanti", hint: "Birçok ürünün satın alma tarihinden itibaren 2 yıl garantisi vardır – kesin süre fişte veya garanti belgesinde yazar. Fişi sakla.", labels: { what: "Ne?", start: "Satın alındı", term: "Garanti (ay)" }, ph: { what: "örn. çamaşır makinesi" }, name: "{what} garantisi bitiyor", name0: "Garanti bitiyor" },
    verliehen: { title: "Ödünç verilen", hint: "Matkap, kitap ya da para: ne zamana kadar geri gelmesi gerektiğini yaz – Livo 3 gün önce hatırlatır.", labels: { what: "Ne ve kime?", date: "Geri verilecek tarih" }, ph: { what: "örn. matkap – Ahmet" }, name: "{what} – geri dönüş", name0: "Ödünç – geri dönüş" },
    nachhaken: { title: "Cevap bekleniyor", hint: "Geri arama, bir kurumdan yanıt, para iadesi ya da teslimat: ne zaman beklediğini yaz. Bir şey gelmezse Livo o gün takip etmeni hatırlatır.", labels: { what: "Ne bekliyorsun?", date: "Takip tarihi" }, ph: { what: "örn. ev sahibinden geri arama" }, name: "Takip et – {what}", name0: "Takip et" },
    abgabe: { title: "Vergiler ve harçlar", hint: "MTV, emlak vergisi veya diğer yıllık ödemeler: son tarihi yaz – Livo seni zamanında, genellikle her yıl hatırlatır.", labels: { what: "Hangi vergi veya harç?", date: "Son ödeme tarihi", every: "Tekrar" }, ph: { what: "örn. MTV, emlak vergisi" }, name: "{what}", name0: "Vergiler ve harçlar" },
    karte: { title: "Banka / kredi kartının süresi doluyor", hint: "Banka yeni kartı genellikle kendisi gönderir. Sonra abonelikler, online mağazalar ve uygulamalarda güncelle – yoksa ödemeler başarısız olur.", labels: { what: "Hangi kart?", month: "Son kullanma (karttaki ay/yıl)" }, ph: { what: "örn. Visa, banka kartı", month: "örn. 2028-03" }, name: "{what} – kartın süresi doluyor", name0: "Kartın süresi doluyor" },
    kredit: { title: "Kredi / sabit faiz bitiyor", hint: "Sabit faiz dönemi bitmeden karşılaştırmak faydalı: bankanda kalabilir ya da başka bir bankaya geçebilirsin. Livo altı ay önce hatırlatır.", labels: { what: "Hangi kredi?", date: "Sabit faiz bitiş tarihi" }, ph: { what: "örn. konut kredisi" }, name: "{what} – sabit faiz bitiyor", name0: "Kredi – sabit faiz bitiyor" },
    demo: { bill: "Elektrik", phone: "Turkcell" }
  },
  pl: {
    cat: { doc: "Dokumenty", car: "Samochód", contract: "Umowy i ubezpieczenia", health: "Zdrowie", family: "Rodzina i dzieci", travel: "Podróże i urlop", money: "Płatności", appt: "Wizyty i spotkania", life: "Na co dzień", own: "Własne" },
    geburtstag: { title: "Urodziny / imieniny", hint: "Livo przypomni co roku tydzień wcześniej – zdążysz z prezentem.", labels: { who: "Czyje urodziny?", date: "Data (rok nie ma znaczenia)" }, ph: { who: "np. mama, Ania" }, name: "Urodziny – {what}", name0: "Urodziny" },
    hochzeitstag: { title: "Rocznica ślubu", hint: "Livo przypomni co roku tydzień wcześniej.", labels: { date: "Data ślubu (rok nie ma znaczenia)" }, name0: "Rocznica ślubu" },
    geschenk: { title: "Kupić prezent", hint: "Livo przypomni ci 10 dni przed wielkim dniem – zdążysz zamówić też online.", name: "Prezent – {what}", name0: "Kupić prezent" },
    kinderarzt: { title: "Pediatra (bilans, szczepienie)", hint: "Bilanse i szczepienia są w książeczce zdrowia dziecka – umów wizytę wcześniej.", labels: { who: "Dla kogo?", date: "Wizyta dnia" }, ph: { who: "np. Zosia" }, name: "Pediatra – {what}", name0: "Pediatra" },
    schule: { title: "Przedszkole i szkoła", hint: "Zapisy mają często stałe terminy – lepiej wpisz je wcześniej.", labels: { what: "Co?", date: "Data" }, ph: { what: "np. zebranie z rodzicami" }, name: "{what}", name0: "Przedszkole i szkoła" },
    kinderpass: { title: "Dowód / paszport (dziecko)", hint: "Dzieci potrzebują własnego dokumentu do podróży. Złóż wniosek o nowy dokument na czas – to trwa kilka tygodni.", labels: { who: "Dla kogo?", date: "Ważny do" }, ph: { who: "np. Zosia" }, name: "Dowód / paszport – {what}", name0: "Dowód / paszport (dziecko)" },
    personalausweis: { title: "Dowód osobisty", hint: "Złóż wniosek o nowy dowód z wyprzedzeniem – wydanie trwa zwykle kilka tygodni.", labels: { date: "Ważny do" } },
    reisepass: { title: "Paszport", hint: "Wiele krajów wymaga przy wjeździe co najmniej 6 miesięcy ważności.", labels: { date: "Ważny do" } },
    fuehrerschein: { title: "Prawo jazdy", hint: "Datę ważności znajdziesz na prawie jazdy (pole 4b). Prawo jazdy wymienia się zwykle co 15 lat.", labels: { date: "Ważne do (pole 4b)" } },
    aufenthaltstitel: { title: "Karta pobytu", hint: "Złóż wniosek o przedłużenie wcześnie – terminy bywają odległe.", labels: { date: "Ważna do" } },
    tuev: { title: "Przegląd techniczny", hint: "Zwykle co roku – termin jest w dowodzie rejestracyjnym lub na zaświadczeniu z ostatniego przeglądu.", labels: { month: "Następny przegląd (miesiąc i rok)" }, ph: { month: "np. 2027-04" } },
    inspektion: { title: "Serwis samochodu", hint: "Termin znajdziesz w książce serwisowej lub na wyświetlaczu auta.", labels: { date: "Następny serwis" } },
    handy: {
      title: "Umowa na telefon / internet", hint: "Po okresie umowy zwykle możesz ją wypowiedzieć w każdej chwili – dobry moment, by porównać ceny.",
      labels: { what: "Operator", start: "Początek umowy", term: "Okres umowy (miesiące)" }, ph: { what: "np. Orange" },
      name: "Umowa {what} – koniec okresu umowy", name0: "Telefon / internet – koniec okresu umowy"
    },
    versicherung: {
      title: "Ubezpieczenie (mieszkanie, OC …)", hint: "Do tego dnia wypowiedzenie musi dotrzeć do ubezpieczyciela. Inaczej polisa zwykle odnawia się na kolejny rok.",
      labels: { what: "Jakie ubezpieczenie?", end: "Polisa kończy się", notice: "Okres wypowiedzenia (miesiące)" }, ph: { what: "np. ubezpieczenie mieszkania" },
      name: "{what} – ostatni dzień na wypowiedzenie", name0: "Ubezpieczenie – ostatni dzień na wypowiedzenie"
    },
    strom: {
      title: "Prąd / gaz", hint: "Po okresie umowy możesz zmienić sprzedawcę. Porównanie cen raz w roku się opłaca.",
      labels: { what: "Sprzedawca", start: "Początek umowy", term: "Okres umowy (miesiące)" }, ph: { what: "np. PGE" },
      name: "Prąd/gaz {what} – porównaj ceny", name0: "Prąd / gaz – porównaj ceny"
    },
    abo: {
      title: "Subskrypcja / siłownia", hint: "Po minimalnym okresie zwykle możesz zrezygnować z krótkim wypowiedzeniem.",
      labels: { what: "Co?", start: "Początek", term: "Minimalny okres (miesiące)" }, ph: { what: "np. siłownia" },
      name: "{what} – koniec minimalnego okresu", name0: "Subskrypcja – koniec minimalnego okresu"
    },
    zahnarzt: { title: "Kontrola u dentysty", hint: "Większość dentystów zaleca kontrolę co 6 miesięcy.", labels: { date: "Ostatnia kontrola" } },
    checkup: { title: "Badania kontrolne", hint: "Regularne badania pomagają wcześnie wykryć problemy.", labels: { date: "Ostatnie badania" } },
    tetanus: { title: "Szczepienie przypominające – tężec", hint: "Dawkę przypominającą przeciw tężcowi i błonicy zaleca się zwykle co 10 lat.", labels: { date: "Ostatnie szczepienie" } },
    arzttermin: { title: "Wizyta u lekarza", labels: { who: "U kogo?", date: "Data" }, ph: { who: "np. dr Kowalska" }, name: "Wizyta – {what}", name0: "Wizyta u lekarza" },
    rechnung: { title: "Zapłacić rachunek", labels: { what: "Za co?", date: "Termin płatności" }, ph: { what: "np. prąd" }, name: "Rachunek – {what}", name0: "Zapłacić rachunek" },
    eigene: { title: "Własny termin", labels: { title: "Co?", date: "Data", every: "Powtarzanie" }, ph: { title: "np. przedłużyć abonament parkingowy" } },
    reise: { title: "Podróż / urlop", hint: "Livo przypomni ci 2 tygodnie wcześniej – czas na paszport, walizki, zwierzęta, rośliny i pocztę.", labels: { what: "Dokąd?", date: "Wyjazd" }, ph: { what: "np. Chorwacja" }, name: "Podróż – {what}", name0: "Podróż / urlop" },
    urlaubstage: { title: "Dni urlopu", hint: "Dodaj dni urlopu od pracodawcy. Livo liczy dni robocze – bez weekendów i świąt – i przypomina tydzień wcześniej.", labels: { what: "Nazwa", date: "Pierwszy dzień urlopu", until: "Ostatni dzień urlopu" }, ph: { what: "np. urlop świąteczny" }, name: "{what}", name0: "Dni urlopu" },
    checkin: { title: "Odprawa online", hint: "Wiele linii lotniczych otwiera odprawę online 24–48 godzin przed wylotem. Livo przypomni ci dzień wcześniej.", labels: { what: "Jaki lot?", date: "Wylot" }, ph: { what: "np. LOT do Rzymu" }, name: "Odprawa – {what}", name0: "Odprawa online" },
    storno: { title: "Bezpłatne anulowanie do", hint: "Wiele hoteli i apartamentów można anulować bezpłatnie tylko do określonego dnia. Datę znajdziesz w potwierdzeniu rezerwacji.", labels: { what: "Jaka rezerwacja?", date: "Bezpłatne anulowanie do" }, ph: { what: "np. hotel w Rzymie" }, name: "{what} – bezpłatne anulowanie do", name0: "Rezerwacja – bezpłatne anulowanie do" },
    reiseimpfung: { title: "Szczepienia przed podróżą", hint: "Niektóre szczepienia wymagają kilku wizyt. Najlepiej skonsultuj się z lekarzem 6–8 tygodni przed wyjazdem.", labels: { date: "Wyjazd" }, name0: "Szczepienia przed podróżą – do lekarza" },
    einreise: { title: "Zezwolenie na podróż / wiza", hint: "Kraje takie jak USA (ESTA), Kanada (eTA) i Wielka Brytania (ETA) wymagają zezwolenia online przed podróżą. W zależności od kraju jest ważne 2–5 lat, ale wygasa razem z paszportem.", labels: { what: "Do jakiego kraju?", date: "Ważne do" }, ph: { what: "np. ESTA USA" }, name: "{what} – ważne do", name0: "Zezwolenie na podróż / wiza" },
    reiseversicherung: { title: "Ubezpieczenie podróżne (leczenie)", hint: "Za granicą publiczne ubezpieczenie często pokrywa tylko część kosztów albo nic – na przykład transportu do kraju. Sprawdź na czas, czy twoja polisa jest nadal ważna.", labels: { what: "Jakie ubezpieczenie?", date: "Kończy się" }, ph: { what: "np. roczne ubezpieczenie podróżne" }, name: "{what} – kończy się", name0: "Ubezpieczenie podróżne – kończy się" },
    termin: { title: "Spotkanie", labels: { what: "Co / z kim?", date: "Data" }, ph: { what: "np. spotkanie z panem Nowakiem" }, name: "{what}", name0: "Spotkanie" },
    behoerde: { title: "Wizyta w urzędzie", hint: "Nie zapomnij dowodu i dokumentów. Wiele urzędów umawia wizyty tylko online – często z wyprzedzeniem kilku tygodni.", labels: { what: "Jaki urząd?", date: "Data" }, ph: { what: "np. urząd miasta" }, name: "Urząd – {what}", name0: "Wizyta w urzędzie" },
    handwerker: { title: "Fachowiec / dostawa", hint: "Livo przypomni ci dzień wcześniej – czas, by posprzątać albo zrobić przejście.", labels: { what: "Kto / co?", date: "Data" }, ph: { what: "np. hydraulik, dostawa sofy" }, name: "{what}", name0: "Fachowiec / dostawa" },
    friseur: { title: "Fryzjer / kosmetyczka", labels: { what: "Gdzie?", date: "Data" }, ph: { what: "np. Salon Anna" }, name: "Fryzjer – {what}", name0: "Fryzjer / kosmetyczka" },
    rueckgabe: { title: "Zwrot zakupu", hint: "Kupione online? Zwykle możesz odstąpić od umowy w ciągu 14 dni od otrzymania towaru, a wiele sklepów daje 30 dni. Livo przypomni ci na czas.", labels: { what: "Co?", start: "Otrzymano", days: "Termin zwrotu (dni)" }, ph: { what: "np. buty ze sklepu internetowego" }, name: "{what} – zwrot do", name0: "Zwrot – koniec terminu" },
    garantie: { title: "Gwarancja", hint: "Wiele produktów ma 2 lata gwarancji od zakupu – dokładny okres znajdziesz na paragonie lub w karcie gwarancyjnej. Zachowaj paragon.", labels: { what: "Co?", start: "Data zakupu", term: "Gwarancja (miesiące)" }, ph: { what: "np. pralka" }, name: "Gwarancja {what} – koniec", name0: "Koniec gwarancji" },
    verliehen: { title: "Pożyczone", hint: "Wiertarka, książka albo pieniądze: wpisz, do kiedy mają wrócić – Livo przypomni ci 3 dni wcześniej.", labels: { what: "Co i komu?", date: "Zwrot do" }, ph: { what: "np. wiertarka dla Tomka" }, name: "{what} – zwrot do", name0: "Pożyczone – zwrot do" },
    nachhaken: { title: "Czekam na odpowiedź", hint: "Oddzwonienie, odpowiedź z urzędu, zwrot pieniędzy albo dostawa: wpisz, do kiedy się tego spodziewasz. Jeśli nic nie przyjdzie, Livo przypomni ci tego dnia, żeby się upomnieć.", labels: { what: "Na co czekasz?", date: "Upomnieć się dnia" }, ph: { what: "np. telefon od właściciela mieszkania" }, name: "Upomnieć się – {what}", name0: "Upomnieć się" },
    abgabe: { title: "Podatki i opłaty", hint: "Podatek od nieruchomości lub inne roczne opłaty: wpisz termin – Livo przypomni ci na czas, zwykle co roku.", labels: { what: "Jaki podatek lub opłata?", date: "Termin płatności", every: "Powtarzanie" }, ph: { what: "np. podatek od nieruchomości" }, name: "{what}", name0: "Podatki i opłaty" },
    karte: { title: "Karta płatnicza / kredytowa traci ważność", hint: "Bank zwykle sam przysyła nową kartę. Potem zaktualizuj ją w subskrypcjach, sklepach internetowych i aplikacjach – inaczej płatności nie przejdą.", labels: { what: "Która karta?", month: "Ważna do (miesiąc/rok na karcie)" }, ph: { what: "np. Visa, karta debetowa", month: "np. 2028-03" }, name: "{what} – karta traci ważność", name0: "Karta traci ważność" },
    kredit: { title: "Kredyt / koniec stałego oprocentowania", hint: "Zanim skończy się stałe oprocentowanie, warto porównać oferty: możesz zostać w swoim banku albo go zmienić. Livo przypomni ci pół roku wcześniej.", labels: { what: "Który kredyt?", date: "Stałe oprocentowanie kończy się" }, ph: { what: "np. kredyt hipoteczny" }, name: "{what} – koniec stałego oprocentowania", name0: "Kredyt – koniec stałego oprocentowania" },
    demo: { bill: "Prąd", phone: "Orange" }
  }
};

function tplText(tp) {
  // "meine": Beschriftung wie "Eigene Frist", der Titel ist der Name der Unterkategorie
  if (tp.id === "meine") return Object.assign({}, tplText({ id: "eigene" }), { title: MY_CAT.sub });
  return (TPL_TEXT[LANG] && TPL_TEXT[LANG][tp.id]) || TPL_TEXT.de[tp.id] || {};
}
// Zeilenumbruch: "…" und "/" nie am Anfang, sehr kurze Schlusswörter ("bis", "do", "gas") nie allein in der zweiten Zeile -
// geschütztes Leerzeichen davor. Den Rest verteilt text-wrap: balance (style.css) gleichmäßig auf zwei Zeilen.
function tidyTitle(s) { return String(s).replace(/ (…|\/)/g, "\u00a0$1").replace(/ (\S{1,4})$/, "\u00a0$1"); }
function tplTitle(tp) { return tidyTitle(tplText(tp).title || tp.id); }
function tplHint(tp) { return tplText(tp).hint || ""; }
function fieldLabel(tp, f) { var x = tplText(tp); return (x.labels && x.labels[f.key]) || f.key; }
function fieldPh(tp, f) { var x = tplText(tp); return (x.ph && x.ph[f.key]) || ""; }
function catName(c) { return c.id === "mine" ? MY_CAT.cat : ((TPL_TEXT[LANG] || TPL_TEXT.en).cat || TPL_TEXT.de.cat)[c.id]; }
function demoWord(key) { return ((TPL_TEXT[LANG] || TPL_TEXT.en).demo || TPL_TEXT.de.demo)[key]; }
// Titel einer neuen Frist: mit Anbieter/Arzt ("Handyvertrag Telekom – …") oder ohne
function tplName(tp, v) {
  if (tp.id === "eigene" || tp.id === "meine") return v.title || tplTitle(tp);
  var x = tplText(tp), w = v.what || v.who;
  if (w && x.name) return x.name.replace("{what}", w);
  return x.name0 || x.title || tp.id; // ohne tidyTitle: der Titel wird gespeichert
}
// Vorlagen, die es in der App-Sprache gibt
// only: nur in dieser Sprache, not: in dieser Sprache nicht
function visibleTemplates() { return TEMPLATES.filter(function (tp) { return !tp.hidden && (!tp.only || tp.only === LANG) && tp.not !== LANG; }); }

// ---------------------------------------------------------------------------------------------
// Titel in der App-Sprache anzeigen und vorlesen. Gespeichert ist der Titel in der Sprache, in der die Frist
// angelegt wurde ("Arzttermin – Zahnarzt"). Angezeigt wird er in der aktuellen Sprache ("Γιατρός – Οδοντίατρος"):
// der Vorlagen-Teil über TPL_TEXT, der selbst eingetragene Teil ("Zahnarzt", "Urlaub", "Mama") über WORDS.
// Übersetzt wird nur, was GANZ im Wörterbuch steht - "Zahnarzt Dr. Weber" oder "Elternabend 3b" bleiben, wie sie sind,
// damit nie ein Sprachmix entsteht. Gespeichert wird dabei nichts.
//
// WORDS: eine Zeile je Begriff, Sprachen in der Reihenfolge von WORD_LANGS, getrennt durch "|".
// Je Sprache: erstes Wort = so wird es angezeigt, weitere (mit ";") werden nur erkannt.
// Namen meiden, die auch Vornamen sind (türkisch "Anne" = Mutter, aber deutsch ein Name - daher "Annem").
var WORD_LANGS = ["de", "en", "el", "es", "fr", "it", "nl", "pl", "pt", "tr"];
var WORDS = [
  // Gesundheit
  "Zahnarzt;Zahnärztin|Dentist|Οδοντίατρος|Dentista|Dentiste|Dentista|Tandarts|Dentysta;Dentystka|Dentista|Diş hekimi;Dişçi",
  "Zahnarzttermin|Dentist appointment|Ραντεβού στον οδοντίατρο|Cita con el dentista|Rendez-vous chez le dentiste|Appuntamento dal dentista|Tandartsafspraak|Wizyta u dentysty|Consulta no dentista|Diş hekimi randevusu",
  "Hausarzt;Hausärztin|GP;Family doctor|Παθολόγος;Οικογενειακός γιατρός|Médico de cabecera|Médecin traitant;Médecin généraliste;Généraliste|Medico di base;Medico di famiglia|Huisarts|Lekarz rodzinny|Médico de família|Aile hekimi",
  "Arzt;Ärztin;Doktor|Doctor|Γιατρός|Médico|Médecin|Medico|Dokter;Arts|Lekarz|Médico|Doktor",
  "Augenarzt;Augenärztin|Eye doctor|Οφθαλμίατρος|Oftalmólogo|Ophtalmologue;Ophtalmo|Oculista|Oogarts|Okulista|Oftalmologista|Göz doktoru",
  "Frauenarzt;Frauenärztin;Gynäkologe;Gynäkologin|Gynaecologist|Γυναικολόγος|Ginecólogo;Ginecóloga|Gynécologue|Ginecologo;Ginecologa|Gynaecoloog|Ginekolog|Ginecologista|Kadın doğum;Jinekolog",
  "Hautarzt;Hautärztin|Dermatologist|Δερματολόγος|Dermatólogo|Dermatologue|Dermatologo|Dermatoloog|Dermatolog|Dermatologista|Dermatolog;Cildiye",
  "Kinderarzt;Kinderärztin|Paediatrician|Παιδίατρος|Pediatra|Pédiatre|Pediatra|Kinderarts|Pediatra|Pediatra|Çocuk doktoru",
  "Orthopäde;Orthopädin|Orthopaedist|Ορθοπεδικός|Traumatólogo|Orthopédiste|Ortopedico|Orthopeed|Ortopeda|Ortopedista|Ortopedi",
  "HNO;HNO-Arzt;HNO-Ärztin|ENT|ΩΡΛ|Otorrino|ORL|Otorino|KNO-arts|Laryngolog|Otorrino|KBB",
  "Physiotherapie;Physio;Krankengymnastik|Physio;Physiotherapy|Φυσικοθεραπεία|Fisioterapia;Fisio|Kiné;Kinésithérapie|Fisioterapia|Fysiotherapie;Fysio|Fizjoterapia|Fisioterapia|Fizik tedavi;Fizyoterapi",
  "Tierarzt;Tierärztin|Vet|Κτηνίατρος|Veterinario|Vétérinaire;Véto|Veterinario|Dierenarts|Weterynarz|Veterinário|Veteriner",
  "Impfung|Vaccination|Εμβόλιο;Εμβολιασμός|Vacuna|Vaccin|Vaccino|Vaccinatie;Prik|Szczepienie|Vacina|Aşı",
  "Grippeimpfung|Flu jab;Flu shot|Αντιγριπικό εμβόλιο;Αντιγριπικό|Vacuna de la gripe|Vaccin contre la grippe|Vaccino antinfluenzale|Griepprik|Szczepienie na grypę|Vacina da gripe|Grip aşısı",
  "Vorsorge;Vorsorgeuntersuchung;Check-up|Check-up|Προληπτικός έλεγχος;Τσεκάπ|Chequeo;Revisión médica|Bilan de santé|Check-up|Check-up|Badanie kontrolne|Check-up|Check-up",
  "Zahnreinigung;Prophylaxe|Teeth cleaning|Καθαρισμός δοντιών|Limpieza dental|Détartrage|Pulizia dei denti|Gebitsreiniging|Higienizacja zębów|Destartarização;Limpeza dentária|Diş temizliği",
  "Blutabnahme;Blutbild;Blutuntersuchung|Blood test|Εξετάσεις αίματος|Análisis de sangre|Prise de sang|Analisi del sangue;Prelievo|Bloedafname;Bloedonderzoek|Badanie krwi|Análises ao sangue|Kan tahlili",
  "Rezept|Prescription|Συνταγή|Receta|Ordonnance|Ricetta|Recept|Recepta|Receita|Reçete",
  "Apotheke|Pharmacy|Φαρμακείο|Farmacia|Pharmacie|Farmacia|Apotheek|Apteka|Farmácia|Eczane",
  "Krankenhaus;Klinik|Hospital|Νοσοκομείο|Hospital|Hôpital|Ospedale|Ziekenhuis|Szpital|Hospital|Hastane",
  "Therapie;Psychotherapie|Therapy|Ψυχοθεραπεία;Θεραπεία|Terapia|Thérapie|Terapia|Therapie|Terapia|Terapia|Terapi",
  "Friseur;Frisör;Friseurin|Hairdresser|Κομμωτήριο;Κομμωτής|Peluquería|Coiffeur|Parrucchiere|Kapper|Fryzjer|Cabeleireiro|Kuaför;Berber",
  "Massage|Massage|Μασάζ|Masaje|Massage|Massaggio|Massage|Masaż|Massagem|Masaj",
  // Familie, Schule, Feste
  "Elternabend|Parents' evening|Συνάντηση γονέων|Reunión de padres|Réunion parents-profs|Riunione dei genitori|Ouderavond|Zebranie rodziców;Wywiadówka|Reunião de pais|Veli toplantısı",
  "Elterngespräch|Parent-teacher meeting|Συνάντηση με τον δάσκαλο|Tutoría|Rendez-vous avec l'enseignant|Colloquio con gli insegnanti|Oudergesprek|Rozmowa z nauczycielem|Reunião com o professor|Öğretmen görüşmesi",
  "Schule|School|Σχολείο|Colegio|École|Scuola|School|Szkoła|Escola|Okul",
  "Kita;Kindergarten|Nursery|Παιδικός σταθμός|Guardería|Crèche|Asilo|Kinderopvang|Przedszkole|Creche|Kreş",
  "Kita-Anmeldung|Nursery registration|Εγγραφή στον παιδικό σταθμό|Inscripción en la guardería|Inscription à la crèche|Iscrizione all'asilo|Aanmelding kinderopvang|Zapisy do przedszkola|Inscrição na creche|Kreş kaydı",
  "Klassenfahrt|School trip|Σχολική εκδρομή|Excursión escolar|Voyage scolaire|Gita scolastica|Schoolreis|Wycieczka szkolna|Visita de estudo|Okul gezisi",
  "Einschulung|First day of school|Πρώτη μέρα στο σχολείο|Primer día de colegio|Rentrée|Primo giorno di scuola|Eerste schooldag|Pierwszy dzień szkoły|Primeiro dia de escola|Okulun ilk günü",
  "Nachhilfe|Tutoring|Φροντιστήριο|Clases particulares|Soutien scolaire|Ripetizioni|Bijles|Korepetycje|Explicações|Özel ders",
  "Training|Training|Προπόνηση|Entrenamiento|Entraînement|Allenamento|Training|Trening|Treino|Antrenman",
  "Geburtstag|Birthday|Γενέθλια|Cumpleaños|Anniversaire|Compleanno|Verjaardag|Urodziny|Aniversário|Doğum günü",
  "Hochzeitstag|Wedding anniversary|Επέτειος γάμου|Aniversario de boda|Anniversaire de mariage|Anniversario di matrimonio|Trouwdag|Rocznica ślubu|Aniversário de casamento|Evlilik yıldönümü",
  "Hochzeit|Wedding|Γάμος|Boda|Mariage|Matrimonio|Bruiloft|Ślub|Casamento|Düğün",
  "Namenstag|Name day|Γιορτή;Ονομαστική γιορτή|Santo;Onomástica|Fête du prénom|Onomastico|Naamdag|Imieniny|Dia do santo|İsim günü",
  "Mama;Mutter|Mum;Mom;Mother|Μαμά|Mamá|Maman|Mamma|Mama;Moeder|Mama|Mãe|Annem",
  "Papa;Vater|Dad;Father|Μπαμπάς|Papá|Papa|Papà|Papa;Vader|Tata|Pai|Babam",
  "Oma|Grandma;Granny|Γιαγιά|Abuela|Mamie;Grand-mère|Nonna|Oma|Babcia|Avó|Büyükannem",
  "Opa|Grandad;Grandpa|Παππούς|Abuelo|Papi;Grand-père|Nonno|Opa|Dziadek|Avô|Dedem",
  "Bruder|Brother|Αδερφός|Hermano|Frère|Fratello|Broer|Brat|Irmão|Erkek kardeşim",
  "Schwester|Sister|Αδερφή|Hermana|Sœur|Sorella|Zus|Siostra|Irmã|Kız kardeşim",
  "Weihnachten|Christmas|Χριστούγεννα|Navidad|Noël|Natale|Kerst;Kerstmis|Boże Narodzenie;Święta|Natal|Noel",
  "Ostern|Easter|Πάσχα|Semana Santa;Pascua|Pâques|Pasqua|Pasen|Wielkanoc|Páscoa|Paskalya",
  "Muttertag|Mother's Day|Γιορτή της μητέρας|Día de la Madre|Fête des mères|Festa della mamma|Moederdag|Dzień Matki|Dia da Mãe|Anneler Günü",
  "Vatertag|Father's Day|Γιορτή του πατέρα|Día del Padre|Fête des pères|Festa del papà|Vaderdag|Dzień Ojca|Dia do Pai|Babalar Günü",
  "Valentinstag|Valentine's Day|Αγίου Βαλεντίνου|San Valentín|Saint-Valentin|San Valentino|Valentijnsdag|Walentynki|Dia dos Namorados|Sevgililer Günü",
  "Weihnachtsgeschenke|Christmas presents|Χριστουγεννιάτικα δώρα|Regalos de Navidad|Cadeaux de Noël|Regali di Natale|Kerstcadeaus|Prezenty świąteczne|Presentes de Natal|Noel hediyeleri",
  // Auto, Ausweise
  "Kfz-Versicherung;Autoversicherung|Car insurance|Ασφάλεια αυτοκινήτου|Seguro del coche|Assurance auto|Assicurazione auto|Autoverzekering|Ubezpieczenie samochodu|Seguro automóvel|Araç sigortası;Kasko",
  "TÜV;Hauptuntersuchung;HU|MOT|ΚΤΕΟ|ITV|Contrôle technique|Revisione|APK|Przegląd techniczny|Inspeção|Araç muayenesi",
  "Reifenwechsel;Reifen|Tyre change|Αλλαγή ελαστικών|Cambio de neumáticos|Changement de pneus|Cambio gomme|Bandenwissel|Wymiana opon|Troca de pneus|Lastik değişimi",
  "Inspektion;Autoservice;Kundendienst|Car service|Σέρβις αυτοκινήτου;Σέρβις|Revisión del coche|Révision|Tagliando|Onderhoudsbeurt|Przegląd samochodu|Revisão do carro|Araç bakımı",
  "Ölwechsel|Oil change|Αλλαγή λαδιών|Cambio de aceite|Vidange|Cambio olio|Olie verversen|Wymiana oleju|Mudança de óleo|Yağ değişimi",
  "Werkstatt|Garage|Συνεργείο|Taller|Garage|Officina|Garage|Warsztat|Oficina|Servis",
  "Kfz-Steuer|Car tax|Τέλη κυκλοφορίας|Impuesto de circulación|Taxe sur le véhicule|Bollo auto|Wegenbelasting|Podatek od samochodu|IUC|MTV",
  "Führerschein|Driving licence|Δίπλωμα οδήγησης|Carné de conducir|Permis de conduire|Patente|Rijbewijs|Prawo jazdy|Carta de condução|Ehliyet",
  "Personalausweis;Ausweis;Perso|ID card|Ταυτότητα|DNI|Carte d'identité|Carta d'identità|ID-kaart;Identiteitskaart|Dowód osobisty|Cartão de cidadão|Kimlik",
  "Reisepass;Pass|Passport|Διαβατήριο|Pasaporte|Passeport|Passaporto|Paspoort|Paszport|Passaporte|Pasaport",
  "Aufenthaltstitel;Aufenthaltserlaubnis|Residence permit|Άδεια διαμονής|Permiso de residencia|Titre de séjour|Permesso di soggiorno|Verblijfsvergunning|Karta pobytu|Autorização de residência|Oturma izni",
  // Reisen
  "Urlaub;Ferien|Holiday;Holidays;Vacation|Διακοπές|Vacaciones|Vacances;Congés|Vacanze;Ferie|Vakantie|Urlop;Wakacje|Férias|Tatil",
  "Reise|Trip|Ταξίδι|Viaje|Voyage|Viaggio|Reis|Podróż|Viagem|Seyahat",
  "Flug;Abflug|Flight|Πτήση|Vuelo|Vol|Volo|Vlucht|Lot|Voo|Uçuş",
  "Check-in|Check-in|Check-in|Facturación|Enregistrement|Check-in|Inchecken|Odprawa|Check-in|Check-in",
  "Hotel|Hotel|Ξενοδοχείο|Hotel|Hôtel|Hotel|Hotel|Hotel|Hotel|Otel",
  "Weihnachtsurlaub;Weihnachtsferien|Christmas holiday;Christmas holidays;Christmas break|Χριστουγεννιάτικες διακοπές;Άδεια Χριστουγέννων|Vacaciones de Navidad|Vacances de Noël;Congés de Noël|Vacanze di Natale;Ferie di Natale|Kerstvakantie|Urlop świąteczny|Férias de Natal|Noel tatili;Yılbaşı izni",
  "Sommerurlaub;Sommerferien|Summer holiday;Summer holidays|Καλοκαιρινές διακοπές|Vacaciones de verano|Vacances d'été|Vacanze estive|Zomervakantie|Wakacje letnie|Férias de verão|Yaz tatili",
  "Osterferien|Easter holidays|Διακοπές του Πάσχα|Vacaciones de Semana Santa|Vacances de Pâques|Vacanze di Pasqua|Paasvakantie|Ferie wielkanocne|Férias da Páscoa|Paskalya tatili",
  // Wohnen, Verträge, Geld
  "Miete|Rent|Ενοίκιο|Alquiler|Loyer|Affitto|Huur|Czynsz|Renda|Kira",
  "Strom;Stromvertrag;Stadtwerke;Energie|Electricity|Ρεύμα;ΔΕΗ|Luz|Électricité|Luce|Stroom;Energie|Prąd|Luz;Eletricidade|Elektrik",
  "Gas|Gas|Φυσικό αέριο|Gas|Gaz|Gas|Gas|Gaz|Gás|Doğalgaz",
  "Internet;Internetvertrag;DSL|Broadband;Internet|Ίντερνετ|Internet;Fibra|Internet;Box internet|Internet;Fibra|Internet|Internet|Internet|İnternet",
  "Handyvertrag|Phone contract|Συμβόλαιο κινητού|Contrato del móvil|Forfait mobile|Contratto telefonico|Telefoonabonnement|Abonament komórkowy|Contrato do telemóvel|Hat sözleşmesi",
  "Handy;Smartphone|Phone;Mobile|Κινητό|Móvil|Téléphone;Portable|Cellulare;Telefono|Telefoon;Mobiel|Telefon;Komórka|Telemóvel|Telefon",
  "Fitnessstudio;Fitness;Gym|Gym|Γυμναστήριο|Gimnasio|Salle de sport|Palestra|Sportschool|Siłownia|Ginásio|Spor salonu",
  "Versicherung|Insurance|Ασφάλεια|Seguro|Assurance|Assicurazione|Verzekering|Ubezpieczenie|Seguro|Sigorta",
  "Krankenversicherung;Krankenkasse|Health insurance|Ασφάλεια υγείας|Seguro médico|Mutuelle|Assicurazione sanitaria|Zorgverzekering|Ubezpieczenie zdrowotne|Seguro de saúde|Sağlık sigortası",
  "Haftpflicht;Haftpflichtversicherung|Liability insurance|Ασφάλεια αστικής ευθύνης|Seguro de responsabilidad civil|Responsabilité civile|Responsabilità civile|Aansprakelijkheidsverzekering|Ubezpieczenie OC|Seguro de responsabilidade civil|Sorumluluk sigortası",
  "Hausrat;Hausratversicherung|Home contents insurance|Ασφάλεια οικοσκευής|Seguro de hogar|Assurance habitation|Assicurazione casa|Inboedelverzekering|Ubezpieczenie mieszkania|Seguro de recheio|Konut sigortası",
  "Rechtsschutz;Rechtsschutzversicherung|Legal expenses insurance|Ασφάλεια νομικής προστασίας|Seguro de defensa jurídica|Protection juridique|Tutela legale|Rechtsbijstandverzekering|Ubezpieczenie ochrony prawnej|Seguro de proteção jurídica|Hukuksal koruma sigortası",
  "Lebensversicherung|Life insurance|Ασφάλεια ζωής|Seguro de vida|Assurance vie|Assicurazione vita|Levensverzekering|Ubezpieczenie na życie|Seguro de vida|Hayat sigortası",
  "Reiseversicherung;Auslandskrankenversicherung|Travel insurance|Ταξιδιωτική ασφάλεια|Seguro de viaje|Assurance voyage|Assicurazione viaggio|Reisverzekering|Ubezpieczenie turystyczne|Seguro de viagem|Seyahat sigortası",
  "Steuererklärung;Steuer;Steuern|Tax return|Φορολογική δήλωση|Declaración de la renta|Déclaration d'impôts|Dichiarazione dei redditi|Belastingaangifte|Zeznanie podatkowe;PIT|IRS|Vergi beyannamesi",
  "Rechnung|Bill|Λογαριασμός|Factura|Facture|Bolletta|Rekening|Rachunek|Fatura|Fatura",
  "Kreditkarte|Credit card|Πιστωτική κάρτα|Tarjeta de crédito|Carte de crédit|Carta di credito|Creditcard|Karta kredytowa|Cartão de crédito|Kredi kartı",
  "Girokarte;EC-Karte;Bankkarte;Debitkarte|Debit card;Bank card|Χρεωστική κάρτα|Tarjeta de débito|Carte bancaire|Bancomat;Carta di debito|Bankpas;Pinpas|Karta debetowa|Cartão de débito;Multibanco|Banka kartı",
  "Kredit;Darlehen|Loan|Δάνειο|Préstamo|Prêt|Prestito|Lening|Kredyt;Pożyczka|Empréstimo|Kredi",
  "Baufinanzierung;Immobilienkredit;Hypothek|Mortgage|Στεγαστικό δάνειο;Στεγαστικό|Hipoteca|Prêt immobilier|Mutuo|Hypotheek|Kredyt hipoteczny|Crédito habitação|Konut kredisi",
  "Kündigung;Kündigen|Cancellation|Ακύρωση;Καταγγελία|Baja|Résiliation|Disdetta|Opzegging|Wypowiedzenie|Cancelamento|İptal",
  "Umzug|Moving house;Move|Μετακόμιση|Mudanza|Déménagement|Trasloco|Verhuizing|Przeprowadzka|Mudança|Taşınma",
  "Garantie|Warranty|Εγγύηση|Garantía|Garantie|Garanzia|Garantie|Gwarancja|Garantia|Garanti",
  "Rücksendung;Retoure;Rückgabe|Return|Επιστροφή|Devolución|Retour|Reso|Retour|Zwrot|Devolução|İade",
  "Zeitung|Newspaper|Εφημερίδα|Periódico|Journal|Giornale|Krant|Gazeta|Jornal|Gazete",
  "Mitgliedschaft|Membership|Συνδρομή|Cuota de socio|Adhésion|Iscrizione|Lidmaatschap|Członkostwo|Quota de sócio|Üyelik",
  "Waschmaschine|Washing machine|Πλυντήριο|Lavadora|Lave-linge|Lavatrice|Wasmachine|Pralka|Máquina de lavar|Çamaşır makinesi",
  "Kühlschrank|Fridge|Ψυγείο|Nevera|Frigo|Frigorifero|Koelkast|Lodówka|Frigorífico|Buzdolabı",
  "Fernseher|TV|Τηλεόραση|Televisión|Télé|Televisore|Televisie;Tv|Telewizor|Televisão|Televizyon",
  "Laptop|Laptop|Λάπτοπ|Portátil|Ordinateur portable|Portatile|Laptop|Laptop|Portátil|Dizüstü bilgisayar",
  "Klempner|Plumber|Υδραυλικός|Fontanero|Plombier|Idraulico|Loodgieter|Hydraulik|Canalizador|Tesisatçı",
  "Elektriker|Electrician|Ηλεκτρολόγος|Electricista|Électricien|Elettricista|Elektricien|Elektryk|Eletricista|Elektrikçi",
  "Handwerker|Tradesperson|Μάστορας|Técnico|Artisan|Tecnico|Klusjesman|Fachowiec|Técnico|Usta",
  "Schornsteinfeger|Chimney sweep|Καπνοδοχοκαθαριστής|Deshollinador|Ramoneur|Spazzacamino|Schoorsteenveger|Kominiarz|Limpa-chaminés|Baca temizleyicisi",
  "Lieferung|Delivery|Παράδοση|Entrega|Livraison|Consegna|Levering|Dostawa|Entrega|Teslimat",
  // Vorlagen, die es nur in einer Sprache gibt (only/not in TEMPLATES) - ihre gespeicherten Titel, damit sie in jeder Sprache lesbar sind
  "Kfz-Versicherung wechseln|Switch car insurance|Αλλαγή ασφάλειας αυτοκινήτου|Cambiar el seguro del coche|Changer d'assurance auto|Cambiare l'assicurazione auto|Van autoverzekering wisselen|Zmiana ubezpieczenia samochodu|Mudar de seguro automóvel|Araç sigortasını değiştir",
  "Steuererklärung abgeben|Submit tax return|Υποβολή φορολογικής δήλωσης|Presentar la declaración de la renta|Déclarer ses impôts|Presentare la dichiarazione dei redditi|Belastingaangifte doen|Złożenie zeznania podatkowego|Entregar o IRS|Vergi beyannamesini ver",
  "Elterngeld beantragen|Apply for parental allowance|Αίτηση για επίδομα μητρότητας|Solicitar la prestación por nacimiento|Demander l'allocation parentale|Richiedere l'assegno parentale|Ouderschapsuitkering aanvragen|Wniosek o zasiłek rodzicielski|Pedir o subsídio parental|Ebeveyn yardımı başvurusu",
  "Elterngeld|Parental allowance|Επίδομα μητρότητας|Prestación por nacimiento|Allocation parentale|Assegno parentale|Ouderschapsuitkering|Zasiłek rodzicielski|Subsídio parental|Ebeveyn yardımı",
  "Wohnsitz ummelden (Umzug)|Register your new address (move)|Δήλωση νέας διεύθυνσης (μετακόμιση)|Empadronarse en la nueva dirección (mudanza)|Déclarer sa nouvelle adresse (déménagement)|Cambio di residenza (trasloco)|Adreswijziging doorgeven (verhuizing)|Zameldowanie pod nowym adresem (przeprowadzka)|Alterar a morada (mudança)|Adres değişikliği bildirimi (taşınma)",
  "Steuern & Abgaben|Taxes & fees|Φόροι & τέλη|Impuestos y tasas|Impôts et taxes|Tasse e imposte|Belastingen & heffingen|Podatki i opłaty|Impostos e taxas|Vergiler ve harçlar",
  "Grundsteuer|Council tax;Property tax|ΕΝΦΙΑ|IBI|Taxe foncière|IMU|Gemeentelijke belastingen;OZB|Podatek od nieruchomości|IMI|Emlak vergisi",
  // Ämter, Arbeit
  "Bürgeramt;Bürgerbüro;Einwohnermeldeamt|Council office|ΚΕΠ|Ayuntamiento|Mairie|Anagrafe|Gemeente|Urząd miasta|Loja do Cidadão|Nüfus müdürlüğü",
  "Ausländerbehörde|Immigration office|Υπηρεσία αλλοδαπών|Oficina de extranjería|Préfecture|Questura|IND|Urząd do spraw cudzoziemców|AIMA|Göç idaresi",
  "Finanzamt|Tax office|Εφορία|Hacienda|Impôts|Agenzia delle Entrate|Belastingdienst|Urząd skarbowy|Finanças|Vergi dairesi",
  "Vorstellungsgespräch|Job interview|Συνέντευξη εργασίας|Entrevista de trabajo|Entretien d'embauche|Colloquio di lavoro|Sollicitatiegesprek|Rozmowa kwalifikacyjna|Entrevista de emprego|İş görüşmesi",
  "Bewerbung|Job application|Αίτηση εργασίας|Solicitud de empleo|Candidature|Candidatura|Sollicitatie|Aplikacja o pracę|Candidatura|İş başvurusu",
  "Prüfung;Klausur|Exam|Εξέταση|Examen|Examen|Esame|Examen;Tentamen|Egzamin|Exame|Sınav",
  "Meeting;Besprechung|Meeting|Συνάντηση;Σύσκεψη|Reunión|Réunion|Riunione|Vergadering|Spotkanie|Reunião|Toplantı",
  "Termin|Appointment|Ραντεβού|Cita|Rendez-vous|Appuntamento|Afspraak|Wizyta|Marcação|Randevu"
];
// Vergleich ohne Groß/klein, Mehrfach-Leerzeichen und - nur in zweiter Stufe - ohne Akzente
// (zuerst genau: portugiesisch "Avó" = Oma, "Avô" = Opa)
function wordKey(s, plain) {
  s = String(s).trim().toLowerCase().replace(/\s+/g, " ").replace(/[’`´]/g, "'");
  return plain ? s.normalize("NFD").replace(/[̀-ͯ]/g, "") : s;
}
var WORD_INDEX = null;
function wordIndex() {
  if (WORD_INDEX) return WORD_INDEX;
  WORD_INDEX = { exact: {}, plain: {}, groups: [] };
  WORDS.forEach(function (line, gi) {
    var g = {};
    line.split("|").forEach(function (part, li) { g[WORD_LANGS[li]] = part.split(";"); });
    WORD_INDEX.groups.push(g);
    for (var L in g) g[L].forEach(function (w) {
      var e = wordKey(w), p = wordKey(w, true);
      if (!(e in WORD_INDEX.exact)) WORD_INDEX.exact[e] = gi;
      if (!(p in WORD_INDEX.plain)) WORD_INDEX.plain[p] = gi;
    });
  });
  return WORD_INDEX;
}
// "Zahnarzt" -> "Οδοντίατρος" (in der App-Sprache); schon in der App-Sprache: unverändert.
// src = Sprache, in der der Text vermutlich geschrieben ist. Steht er nicht im Wörterbuch und ist src eine
// andere Sprache als die App-Sprache, übersetzt DeepL ihn (autoTranslate in translate.js, gespeichert im Browser).
function localWord(s, src) {
  var idx = wordIndex(), e = wordKey(s), p = wordKey(s, true);
  var gi = e in idx.exact ? idx.exact[e] : p in idx.plain ? idx.plain[p] : -1;
  if (gi < 0) return src && src !== LANG && typeof autoTranslate === "function" ? autoTranslate(s) : s;
  var own = idx.groups[gi][LANG];
  // genau so schon in der App-Sprache: lassen. Sonst die Schreibweise der App-Sprache
  // (spanisch "Médico" -> italienisch "Medico", griechisch ohne Betonung "Οδοντιατρος" -> "Οδοντίατρος")
  if (!own || own.some(function (w) { return wordKey(w) === e; })) return s;
  return own[0];
}
function escRx(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function tplLangs() { return [LANG].concat(Object.keys(TPL_TEXT).filter(function (L) { return L !== LANG; })); }
// In welcher Sprache wurde die Frist angelegt? Erkennbar am festen Text der Vorlage
// ("Arzttermin – …" = de). { lang, what } - what = der selbst eingetragene Teil; lang = "" bei reinem Freitext.
function titleOrigin(it) {
  var s = it.title, langs = tplLangs();
  if (!TPL_TEXT[LANG] || it.tpl === "eigene" || it.tpl === "meine") return { lang: "", what: s };
  for (var i = 0; i < langs.length; i++) {
    var x = TPL_TEXT[langs[i]][it.tpl];
    if (x && (x.name0 ? s === x.name0 : x.title && s === x.title)) return { lang: langs[i], what: null };
  }
  for (var j = 0; j < langs.length; j++) {
    var y = TPL_TEXT[langs[j]][it.tpl];
    if (!y || !y.name || y.name.indexOf("{what}") < 0 || y.name === "{what}") continue;
    var parts = y.name.split("{what}"), m = new RegExp("^" + escRx(parts[0]) + "(.+?)" + escRx(parts[1] || "") + "$").exec(s);
    if (m) return { lang: langs[j], what: m[1] };
  }
  return { lang: "", what: s };
}
// Sprache, in der die meisten Fristen dieser Liste angelegt sind - gilt für reine Freitexte ("Elternabend 3b")
var homeMemo = { list: null, n: -1, lang: "" };
function homeLang() {
  var list = typeof items !== "undefined" ? items : [];
  if (homeMemo.list === list && homeMemo.n === list.length) return homeMemo.lang;
  var count = {}, best = "", bestN = 0;
  list.forEach(function (it) {
    var L = it && it.title ? titleOrigin(it).lang : "";
    if (!L) return;
    count[L] = (count[L] || 0) + 1;
    if (count[L] > bestN) { best = L; bestN = count[L]; }
  });
  homeMemo = { list: list, n: list.length, lang: best };
  return best;
}
// Vorlagen, deren eigener Teil fast immer ein Name ist (Kind, Geburtstagskind, Anbieter, Salon): nur das Wörterbuch
// ("Mama"), nie DeepL - Namen brauchen keine Übersetzung und sollen das Gerät nicht verlassen
var NAME_ONLY = { geburtstag: 1, kinderarzt: 1, kinderpass: 1, handy: 1, strom: 1, friseur: 1 };
// Titel einer Frist in der App-Sprache (nur zum Anzeigen und Vorlesen)
function localTitle(it) {
  var s = it && it.title;
  if (!s) return s || "";
  var cur = TPL_TEXT[LANG] && TPL_TEXT[LANG][it.tpl];
  var o = titleOrigin(it);
  if (cur && o.lang) {
    // 1. Titel ohne eigenen Teil: "Urlaubstage" / "Days off", "Zahnarzt-Kontrolle" / "Dental check-up"
    if (o.what === null) return o.lang === LANG ? s : cur.name0 || cur.title || s;
    // 2. Vorlage mit eigenem Teil: "Arzttermin – {what}"
    if (cur.name && cur.name.indexOf("{what}") > -1) return cur.name.replace("{what}", localWord(o.what, NAME_ONLY[it.tpl] ? "" : o.lang));
  }
  // 3. reiner Freitext (eigene Frist, Vorlagen wie "Urlaubstage" mit nacktem "{what}") oder Vorlage, die es nur
  //    in einer Sprache gibt ("Steuererklärung abgeben"): erkannte Sprache, sonst die der meisten Fristen
  return localWord(s, o.lang || homeLang());
}
