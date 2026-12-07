// Claude Wrapped: helpers shared by the Claude Code scanner and the claude.ai chat export reader.

export const GAP_CAP_MS = 10 * 60 * 1000; // idle gaps longer than this do not count as active time

// Use-case "genres", scored from the first prompts of each session or chat.
export const CATEGORIES = [
  ['Building apps & sites', /\b(build|app|website|site|landing page|component|frontend|front-end|react|next\.?js|ui|page|feature|implement|dashboard|game|prototype|mvp|extension)\b/g],
  ['Fixing bugs', /\b(bug|bugs|error|errors|fix|fixing|broken|crash|crashing|failing|fails|doesn'?t work|not working|issue|traceback|exception|stack trace|debug)\b/g],
  ['Automation & agents', /\b(automate|automation|workflow|n8n|zapier|make\.com|agent|agents|cron|schedule|scheduled|webhook|integration|mcp|pipeline|bot|scrape|scraper)\b/g],
  ['Writing & content', /\b(write|writing|rewrite|script|post|linkedin|email|copy|blog|article|caption|newsletter|youtube|outline|tweet|thread|hook|title|description|proposal)\b/g],
  ['Data & analysis', /\b(data|analy[sz]e|analysis|csv|spreadsheet|sheet|excel|chart|report|metrics|sql|database|numbers|stats|dashboard|forecast)\b/g],
  ['Research & learning', /\b(research|explain|what is|how does|how do|learn|compare|summari[sz]e|understand|teach|why does|find out)\b/g],
  ['Design & media', /\b(design|logo|thumbnail|image|images|video|animation|animate|color|font|style|brand|branding|figma|render|edit|photo|music)\b/g],
  ['DevOps & setup', /\b(deploy|deployment|install|setup|set up|config|configure|server|docker|git|github|vercel|netlify|env|ssh|vps|aws|domain|dns|ci)\b/g],
  ['Refactoring & cleanup', /\b(refactor|clean ?up|organi[sz]e|rename|simplify|restructure|reorgani[sz]e|migrate|migration|tidy)\b/g],
  ['Testing & review', /\b(test|tests|testing|review|audit|verify|check|qa|lint|coverage)\b/g],
];

// Deutsche Ergänzung (04.12.2026): deutsche Suchmuster neben den englischen. JS-\b kennt keine Umlaute,
// deshalb Wortgrenzen über \p{L}.
const deRe = (src, flags = 'giu') => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${src})(?![\\p{L}\\p{N}_])`, flags);
const CATEGORIES_DE = {
  'Building apps & sites': deRe('bau|baue|bauen|baut|gebaut|webseite\\p{L}*|website\\p{L}*|seite|seiten|landingpage|oberfläche\\p{L}*|funktion|funktionen|komponente\\p{L}*|spiel\\p{L}*|prototyp\\p{L}*|umsetzen|implementier\\p{L}*|programmier\\p{L}*'),
  'Fixing bugs': deRe('fehler\\p{L}*|kaputt|absturz|stürzt|abgestürzt|problem\\p{L}*|funktioniert nicht|geht nicht|klappt nicht|debugg\\p{L}*|reparier\\p{L}*|beheb\\p{L}*'),
  'Automation & agents': deRe('automatisier\\p{L}*|ablauf|abläufe|agent\\p{L}*|zeitplan|geplant\\p{L}*|täglich\\p{L}*|skript\\p{L}*|schnittstelle\\p{L}*|anbindung\\p{L}*|bot'),
  'Writing & content': deRe('schreib\\p{L}*|text|texte|textes|entwurf|entwürfe|beitrag|beiträge|e-mail\\p{L}*|mail|mails|überschrift\\p{L}*|angebot\\p{L}*|formulier\\p{L}*|übersetz\\p{L}*'),
  'Data & analysis': deRe('daten|auswert\\p{L}*|analys\\p{L}*|analysier\\p{L}*|tabelle\\p{L}*|bericht\\p{L}*|kennzahl\\p{L}*|kampagne\\p{L}*|zahlen|statistik\\p{L}*|budget\\p{L}*|conversion\\p{L}*'),
  'Research & learning': deRe('recherch\\p{L}*|erklär\\p{L}*|was ist|wie funktioniert|wie geht|vergleich\\p{L}*|zusammenfass\\p{L}*|versteh\\p{L}*|lern\\p{L}*|warum'),
  'Design & media': deRe('gestalt\\p{L}*|bild|bilder|grafik\\p{L}*|farbe\\p{L}*|schrift\\p{L}*|stil|marke|folie\\p{L}*|präsentation\\p{L}*'),
  'DevOps & setup': deRe('installier\\p{L}*|einricht\\p{L}*|richte|eingerichtet|konfigur\\p{L}*|veröffentlich\\p{L}*'),
  'Refactoring & cleanup': deRe('aufräum\\p{L}*|räum\\p{L}*|umbau\\p{L}*|umbenenn\\p{L}*|vereinfach\\p{L}*|umstrukturier\\p{L}*|migrier\\p{L}*|sortier\\p{L}*'),
  'Testing & review': deRe('teste|testen|getestet|prüf\\p{L}*|überprüf\\p{L}*|kontroll\\p{L}*'),
};
const DE = {
  please: deRe('bitte', 'iu'),
  thanks: deRe('danke|dankeschön|danke schön|vielen dank|merci', 'iu'),
  sorry: deRe('entschuldig\\p{L}*|mein fehler', 'iu'),
  swears: deRe('scheiße|scheiss\\p{L}*|scheiß\\p{L}*|mist|verdammt\\p{L}*|kacke|verflucht\\p{L}*', 'iu'),
  pushback: deRe('(?:das|es|dies) (?:ist|war) (?:so |leider |immer noch |noch |wieder )?falsch|liegst (?:da |hier )?falsch|stimmt nicht|stimmt so nicht|(?:funktioniert|geht|klappt|läuft) (?:immer )?(?:noch )?nicht|nicht das,? was ich|nicht gemeint|versuch\\p{L}* (?:es )?(?:noch ?mal|nochmal|erneut)|nö|nee', 'iu'),
  wow: deRe('perfekt(?!-)|super|genial|mega|toll|großartig|wunderbar|sehr gut', 'iu'),
  absolutelyRight: deRe('(?:du hast|sie haben) (?:völlig |absolut |vollkommen |ganz )?recht', 'iu'),
  greatQuestion: deRe('gute frage', 'iu'),
};

export function categorize(text) {
  if (!text) return 'Everything else';
  const t = text.toLowerCase();
  let cat = null, best = 0;
  for (const [name, re] of CATEGORIES) { const n = (t.match(re) || []).length + (t.match(CATEGORIES_DE[name]) || []).length; if (n > best) { best = n; cat = name; } }
  return cat || 'Everything else';
}

export const pad = n => (n < 10 ? '0' + n : '' + n);
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

export function wordCount(s) {
  let n = 0, inWord = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const ws = c === 32 || c === 10 || c === 9 || c === 13;
    if (!ws && !inWord) { n++; inWord = true; } else if (ws) inWord = false;
  }
  return n;
}

export function newAgg() {
  return {
    files: 0, bytes: 0, subagentFiles: 0,
    models: {},               // model -> { msgs, input, output, cacheRead, cacheWrite }
    tools: {}, skills: {}, slash: {}, mcp: {}, agentTypes: {}, langs: {},
    hours: new Array(24).fill(0), weekdays: new Array(7).fill(0),
    days: {},                 // YYYY-MM-DD -> { prompts, msgs, minutes, tokens, sessions }
    sessions: [],
    prompts: 0, promptWords: 0, slashPrompts: 0,
    please: 0, thanks: 0, sorry: 0, swears: 0, pushback: 0, allCaps: 0, questions: 0, wow: 0,
    interrupts: 0, absolutelyRight: 0, greatQuestion: 0, claudeWords: 0, assistantTurns: 0,
    gitCommits: 0, gitPushes: 0, webSearches: 0, webFetches: 0, subagentsSpawned: 0, todoUpdates: 0,
    linesWritten: 0, filesTouched: 0,
    entrypoints: {}, versions: {},
    firstPrompt: null, longestPrompt: null,
  };
}

// Counts one human prompt into the aggregate: words, the receipts, questions, and ALL CAPS.
// Returns the prompt's word count.
export function scorePrompt(A, prompt) {
  const words = wordCount(prompt);
  A.promptWords += words;
  const low = prompt.toLowerCase();
  if (/\b(please|pls|plz)\b/.test(low) || DE.please.test(low)) A.please++;
  if (/\b(thank you|thanks|thx|ty|appreciate it)\b/.test(low) || DE.thanks.test(low)) A.thanks++;
  if (/\b(sorry|my bad|apologies)\b/.test(low) || DE.sorry.test(low)) A.sorry++;
  if (/\b(wtf|wth|ffs|fuck\w*|shit\w*|damn\w*|goddamn|ugh+|bruh)\b/.test(low) || DE.swears.test(low)) A.swears++;
  if (/\b(that'?s wrong|still (not|broken|doesn'?t|isn'?t)|not what i (asked|wanted)|doesn'?t work|try again|you broke|nope)\b/.test(low) || DE.pushback.test(low)) A.pushback++;
  if (/\b(wow|amazing|incredible|perfect|beautiful|love it|nailed it|awesome|insane)\b/.test(low) || DE.wow.test(low)) A.wow++;
  if (prompt.includes('?')) A.questions++;
  const letters = prompt.replace(/[^A-Za-z]/g, '');
  if (letters.length >= 12 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.75) A.allCaps++;
  return words;
}

// Counts one Claude reply's text: words and the catchphrases.
export function scoreReply(A, text) {
  A.claudeWords += wordCount(text);
  if (/absolutely right/i.test(text) || DE.absolutelyRight.test(text)) A.absolutelyRight++;
  if (/great question/i.test(text) || DE.greatQuestion.test(text)) A.greatQuestion++;
}
