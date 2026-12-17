// Run: node scripts/stack-check.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const c = {}; c.window = c; vm.createContext(c);
for (const f of ['data/tools.js', 'data/items.js', 'data/stacks.js', 'stack-model.js']) vm.runInContext(readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8'), c);
const { Stack, STACK_PRESETS, STACK_SLOTS, STACK_OFFERS, ITEMS, TOOLS } = c.SCM;
const profile = { size: 'medium', identity: 'm365', os: ['windows'], cloud: ['gcp'] };
for (const slot of STACK_SLOTS) {
  for (const id of slot.options) assert.ok(Stack.offers[id], `${slot.id}: unknown offer ${id}`);
  for (const id of slot.items) assert.ok(ITEMS.some(i => i.id === id), `${slot.id}: unknown item ${id}`);
}
for (const [id, o] of Object.entries(Stack.offers)) for (const t of o.tools) assert.ok(TOOLS.some(x => x.id === t), `${id}: unknown tool ${t}`);
for (const [id, o] of Object.entries(STACK_OFFERS)) {
  assert.ok(Number.isFinite(o.rate) && o.rate >= 0, `${id}: invalid source rate`);
  assert.ok(o.source.startsWith('https://'), `${id}: missing source`);
}
for (const [id, p] of Object.entries(STACK_PRESETS)) {
  for (const slot of STACK_SLOTS) assert.ok(!p.choices[slot.id] || slot.options.includes(p.choices[slot.id]), `${id}/${slot.id}: invalid selection`);
  const draft = Stack.preset(id, profile);
  assert.deepEqual(JSON.parse(JSON.stringify(Stack.sanitise(JSON.parse(JSON.stringify(draft))))), JSON.parse(JSON.stringify(draft)), 'state round trip');
}
const draft = Stack.preset('microsoft', profile);
assert.equal(draft.choices.secrets, 'gcp-secret-manager', 'cloud fit is independent of identity');
const m = Stack.calculate(draft, ITEMS, 6);
assert.equal(m.lines.filter(l => l.id === 'm365-bp').length, 1, 'bundle counted once across jobs');
assert.equal(m.lines.find(l => l.id === 'm365-bp').monthly, 330);
assert.ok(!m.lines.some(l => l.id === 'intune'), 'no standalone charge for default bundled management');
assert.ok(m.unknown.length > 0, 'missing quotes never count as fully priced');
assert.equal(m.work.length, m.supported.length + m.missing.length + m.manual.length, 'work partition');
assert.equal(new Set([...m.supported, ...m.missing, ...m.manual].map(i => i.id)).size, ITEMS.length);
const before = m.incremental;
draft.prices['m365-bp'] = { rate: null, quantity: null, owned: true };
const owned = Stack.calculate(draft, ITEMS, 6);
assert.equal(owned.recurring, m.recurring, 'existing cost remains in run rate');
assert.ok(Math.abs(owned.incremental - (before - 330)) < 0.000001, 'existing cost excluded only from incremental spend');
draft.budgets = { hosting: 100, hours: 10, hourly: 50, setup: 20, hardware: 1000, assurance: 1200 };
const budgeted = Stack.calculate(draft, ITEMS, 6);
assert.equal(budgeted.labour, 500);
assert.equal(budgeted.setup, 1000);
assert.equal(budgeted.oneoff, 2000);
assert.equal(budgeted.firstYear, budgeted.recurring * 12 + 3200);
draft.scope = 'level';
const today = Stack.calculate(draft, ITEMS, 0);
assert.equal(today.lines.length, 0, 'no inactive slots or extras billed at level zero');
assert.equal(today.work.length, 0);
const bad = Stack.sanitise({ preset: 'toString', people: Infinity, choices: { identity: '__proto__' }, extras: ['__proto__', 'constructor', 'wazuh'], prices: { constructor: { rate: 42 } }, budgets: { hourly: -4 } });
assert.equal(bad.preset, 'selfhost');
assert.equal(bad.choices.identity, '');
assert.deepEqual(Array.from(bad.extras), ['wazuh']);
assert.equal(bad.budgets.hourly, null);
assert.equal(Stack.sanitise({ admins: 0, devices: 0 }).devices, 0);
assert.equal(Stack.sanitise({ admins: 0, devices: 0 }).admins, 0);
assert.equal(Stack.sanitise(null), null);
assert.equal(Stack.num(''), null);
assert.equal(Stack.num('not-a-price'), null);
console.log('✓ stack references, presets, deduplication, cost maths, scope and untrusted state');
