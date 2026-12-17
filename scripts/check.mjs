// Validates the data files: ids are unique, references resolve, every control is reachable.
// Run: node scripts/check.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = {}; ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["frameworks", "tools", "items", "templates", "guides"]) vm.runInContext(readFileSync(new URL(`../site/data/${f}.js`, import.meta.url), "utf8"), ctx, { filename: f });
const { FRAMEWORKS, TOOLS, ITEMS, GUIDES, TEMPLATES, GLOSSARY, ALTERNATIVES, CATEGORIES, COSTS, EFFORTS, BASELINE, TOOL_CATEGORIES, TOOL_KINDS, DEFAULT_GOALS, BUILDER_GOALS } = ctx.window.SCM;

const errors = [];
const err = (m) => errors.push(m);
const dupes = (arr, what) => arr.filter((x, i) => arr.indexOf(x) !== i).forEach((d) => err(`duplicate ${what} id: ${d}`));
const PREDICATES = ["builds", "notBuilds", "web", "mobile", "m365", "google", "office", "windows", "mac", "byod", "cloud", "cloudOrBuilds", "sensitive", "highrisk", "au", "uk", "us", "eu"];

dupes(FRAMEWORKS.map((f) => f.id), "framework");
dupes(TOOLS.map((t) => t.id), "tool");
dupes(ITEMS.map((i) => i.id), "item");
const fw = Object.fromEntries(FRAMEWORKS.map((f) => [f.id, f]));
const tool = new Set(TOOLS.map((t) => t.id));
const usedTools = new Set();

for (const f of FRAMEWORKS) {
  dupes(f.controls.map((c) => c.id), `${f.id} control`);
  if (!f.source?.startsWith("https://")) err(`${f.id}: source must be an https URL`);
  if (!f.version) err(`${f.id}: missing version`);
  if (f.includes && !fw[f.includes]) err(`${f.id}: includes unknown framework ${f.includes}`);
  for (const w of [].concat(f.when || [], ...f.controls.map((c) => c.when || []))) if (!PREDICATES.includes(w)) err(`${f.id}: unknown predicate ${w}`);
}
for (const t of TOOLS) {
  if (!TOOL_CATEGORIES.includes(t.cat)) err(`tool ${t.id}: unknown category ${t.cat}`);
  if (!TOOL_KINDS[t.kind]) err(`tool ${t.id}: unknown kind ${t.kind}`);
  if (!t.url.startsWith("https://")) err(`tool ${t.id}: url must be https`);
}
for (const it of ITEMS) {
  const where = `item ${it.id}`;
  if (!(it.level >= 1 && it.level <= 6)) err(`${where}: level must be 1–6`);
  if (!CATEGORIES.includes(it.cat)) err(`${where}: unknown category ${it.cat}`);
  if (!COSTS[it.cost]) err(`${where}: unknown cost ${it.cost}`);
  if (!EFFORTS[it.effort]) err(`${where}: unknown effort ${it.effort}`);
  if (!it.risk) err(`${where}: missing risk`);
  for (const w of [].concat(it.when || [])) if (!PREDICATES.includes(w)) err(`${where}: unknown predicate ${w}`);
  for (const [f, ctrls] of Object.entries(it.covers)) {
    if (!fw[f]) { err(`${where}: unknown framework ${f}`); continue; }
    for (const c of ctrls) if (!fw[f].controls.some((x) => x.id === c)) err(`${where}: ${f} has no control ${c}`);
  }
  for (const f of it.attests || []) if (!fw[f]) err(`${where}: attests unknown framework ${f}`);
  for (const t of it.tools) { if (!tool.has(t)) err(`${where}: unknown tool ${t}`); usedTools.add(t); }
}
for (const b of BASELINE) if (!ITEMS.some((i) => i.id === b.id)) err(`baseline ${b.id}: no such item`);
for (const g of [...Object.values(DEFAULT_GOALS).flat(), ...BUILDER_GOALS]) if (!fw[g]) err(`default goal ${g}: no such framework`);

// Every control must be covered by at least one item (directly or via `includes`).
for (const f of FRAMEWORKS) for (const c of f.controls) {
  const hit = ITEMS.some((it) => (it.covers[f.id] || []).includes(c.id) || (f.includes && (it.covers[f.includes] || []).includes(c.id)));
  if (!hit) err(`${f.id}/${c.id}: no work item covers this control`);
}
// Level 6 is outside verification only; technical controls belong in earlier levels.
for (const it of ITEMS) if (it.level === 6 && !it.attests?.length && it.id !== "pentest") err(`item ${it.id}: level 6 is for certification and independent testing only`);

// Guides, templates, alternatives
const usedTemplates = new Set();
for (const [id, g] of Object.entries(GUIDES)) {
  if (!ITEMS.some((i) => i.id === id)) err(`guide ${id}: no such item`);
  for (const t of g.templates || []) { if (!TEMPLATES[t]) err(`guide ${id}: unknown template ${t}`); usedTemplates.add(t); }
  for (const l of g.links || []) if (!Array.isArray(l) || l.length !== 2 || !String(l[1]).startsWith("https://")) err(`guide ${id}: bad link ${JSON.stringify(l)}`);
  for (const section of g.sections || []) if (!section.title || !section.body) err(`guide ${id}: section needs title and body`);
  if (!g.templates?.length) err(`guide ${id}: every work item needs at least one blueprint document`);
  if (!g.what) err(`guide ${id}: missing 'what'`);
  if (!g.steps?.length) err(`guide ${id}: missing steps`);
}
const noGuide = ITEMS.filter((i) => !GUIDES[i.id]).map((i) => i.id);
if (noGuide.length) console.warn(`note: ${noGuide.length} items have no guide yet: ${noGuide.join(", ")}`);
for (const [id, t] of Object.entries(TEMPLATES)) {
  if (!t.name || !t.file || !t.body) err(`template ${id}: needs name, file and body`);
  if (!usedTemplates.has(id)) console.warn(`note: template ${id} isn't attached to any guide`);
}
for (const [id, a] of Object.entries(ALTERNATIVES)) {
  if (!tool.has(id)) err(`alternatives: unknown tool ${id}`);
  for (const x of a.alts) if (!tool.has(x)) err(`alternatives ${id}: unknown tool ${x}`);
  if (!a.note) err(`alternatives ${id}: needs a note`);
}
const paidNoAlt = TOOLS.filter((t) => ["paid", "freemium", "included", "cloud"].includes(t.kind) && !ALTERNATIVES[t.id]).map((t) => t.id);
if (paidNoAlt.length) err(`paid/freemium tools without an alternatives entry (add alts or a note saying there's none): ${paidNoAlt.join(", ")}`);
for (const id of ctx.window.SCM.WIDELY_USED) if (!tool.has(id)) err(`WIDELY_USED: unknown tool ${id}`);
for (const g of GLOSSARY) if (!g.term || !g.def) err(`glossary entry missing term/def`);

for (const t of TOOLS) if (!usedTools.has(t.id)) console.warn(`note: tool ${t.id} isn't suggested by any work item (directory only)`);

if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join("\n")); process.exit(1); }
console.log(`✓ ${FRAMEWORKS.length} frameworks, ${ITEMS.length} items (${Object.keys(GUIDES).length} guides), ${Object.keys(TEMPLATES).length} templates, ${TOOLS.length} tools, ${GLOSSARY.length} glossary terms: all references resolve`);
