// Testfälle für die deutschen Suchmuster in claude-wrapped/scripts/common.mjs.
// Aufruf: node test-de.mjs <pfad-zu-common.mjs>
import { pathToFileURL } from 'node:url';

const { newAgg, scorePrompt, scoreReply, categorize } = await import(pathToFileURL(process.argv[2]).href);

const KEYS = ['please', 'thanks', 'sorry', 'swears', 'pushback', 'wow'];
let fail = 0;
const check = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `  erwartet ${JSON.stringify(want)}, bekommen ${JSON.stringify(got)}`}`);
};

// Prompt -> Zähler, die genau um 1 steigen sollen (alle anderen bleiben 0)
const PROMPTS = [
  ['Bitte schauen, ob das geht', ['please']],
  ['kannst du das bitte prüfen?', ['please']],
  ['Danke dir!', ['thanks']],
  ['vielen Dank, das passt', ['thanks']],
  ['Dankeschön', ['thanks']],
  ['Entschuldige, mein Fehler', ['sorry']],
  ['sorry, falscher Ordner', ['sorry']],
  ['so ein Mist', ['swears']],
  ['Scheiße, das ist weg', ['swears']],
  ['verdammt nochmal', ['swears']],
  ['Das ist falsch', ['pushback']],
  ['stimmt nicht, die Zahl ist 12', ['pushback']],
  ['funktioniert immer noch nicht', ['pushback']],
  ['geht noch nicht', ['pushback']],
  ['Das ist nicht das, was ich wollte', ['pushback']],
  ['versuch es nochmal', ['pushback']],
  ['Perfekt!', ['wow']],
  ['super, genau so', ['wow']],
  ['genial', ['wow']],
  // Englisch bleibt erkannt
  ['please fix this, thanks', ['please', 'thanks']],
  ["that's wrong", ['pushback']],
  // keine Treffer: Wortteile, die nur ähnlich aussehen
  ['Die Bitterkeit der Daten', []],
  ['Danach den Export starten', []],
  ['Supermarkt-Kampagne auswerten', []],
  ['Mistral als Modell vergleichen', []],
  ['Falschparker-Kampagne prüfen', []],
  ['Welche Annahme war falsch, und welche nicht?', []],
  ['Falls die Zahl falsch ist, sag Bescheid', []],
  ['Du liegst falsch', ['pushback']],
  ['Das war falsch', ['pushback']],
  ['Mockup für perfekt-beispiel.de weiterbauen', []],
  ['Lies die README.md', []],
];

for (const [text, want] of PROMPTS) {
  const A = newAgg();
  scorePrompt(A, text);
  check(`Prompt „${text}“`, KEYS.filter(k => A[k] > 0), want);
}

const REPLIES = [
  ['Du hast völlig recht, das war mein Fehler.', ['absolutelyRight']],
  ['Sie haben absolut recht.', ['absolutelyRight']],
  ["You're absolutely right!", ['absolutelyRight']],
  ['Gute Frage! Das hängt davon ab.', ['greatQuestion']],
  ['Recht hat die Zahl in Spalte 3.', []],
];
for (const [text, want] of REPLIES) {
  const A = newAgg();
  scoreReply(A, text);
  check(`Antwort „${text}“`, ['absolutelyRight', 'greatQuestion'].filter(k => A[k] > 0), want);
}

const CATS = [
  ['Bau mir eine Webseite mit Kontaktformular', 'Building apps & sites'],
  ['Der Fehler kommt immer noch, das Skript ist kaputt', 'Fixing bugs'],
  ['Automatisiere den Ablauf mit einem geplanten Agenten', 'Automation & agents'],
  ['Schreib einen LinkedIn-Beitrag und eine E-Mail an den Kunden', 'Writing & content'],
  ['Werte die Kampagnendaten aus und mach eine Tabelle mit den Kennzahlen', 'Data & analysis'],
  ['Recherchiere und erkläre mir, wie das funktioniert', 'Research & learning'],
  ['Gestalte ein Logo und Folien für die Präsentation', 'Design & media'],
  ['Installiere das und richte den Server ein', 'DevOps & setup'],
  ['Räum den Ordner auf und vereinfache die Struktur', 'Refactoring & cleanup'],
  ['Prüfe die Seite und mach ein Review', 'Testing & review'],
  ['Build a landing page', 'Building apps & sites'],
  ['Guten Morgen', 'Everything else'],
];
for (const [text, want] of CATS) check(`Genre „${text}“`, categorize(text), want);

console.log(fail ? `\n${fail} Fehler` : '\nalle Tests bestanden');
process.exit(fail ? 1 : 0);
