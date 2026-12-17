// Pure calculations shared by the interface and regression checks.
(() => {
  const { TOOLS, STACK_OFFERS, STACK_SLOTS, STACK_PRESETS } = SCM;
  const offers = Object.assign(Object.create(null), STACK_OFFERS);
  for (const t of TOOLS.filter((t) => t.kind !== "guide")) if (!offers[t.id]) {
    const free = ["oss", "free"].includes(t.kind);
    offers[t.id] = { name: t.name, tools: [t.id], rate: free ? 0 : null, unit: "flat", source: t.url, note: free ? "Software-only baseline. Confirm the needed features and licence; hosting, support and operator time are separate." : "Plan, usage or quote needed. Enter a monthly budget and confirm feature entitlements; no unverified price is assumed." };
  }
  for (const id of ["fleet", "jamf", "mosyle", "iru", "intune", "defender", "crowdstrike", "sentinelone", "huntress", "ninjaone"]) offers[id].unit = "devices";
  offers["entra-pim"].unit = "admins";
  offers["app-control"].rate = 0;
  const num = (v, max = 10000000) => v === "" || v == null || typeof v === "boolean" ? null : Number.isFinite(+v) && +v >= 0 ? Math.min(+v, max) : null;
  const count = (v, fallback) => Math.max(1, Math.round(num(v, 100000) ?? fallback));
  const recommended = (p) => p.identity === "google" ? "google" : ["m365", "both"].includes(p.identity) ? "microsoft" : "selfhost";
  function sanitise(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const s = { preset: Object.hasOwn(STACK_PRESETS, raw.preset) ? raw.preset : "selfhost", scope: raw.scope === "level" ? "level" : "all", people: count(raw.people, 15), admins: Math.round(num(raw.admins, 100000) ?? 2), devices: Math.round(num(raw.devices, 100000) ?? 15), tb: num(raw.tb, 100000) ?? 1, choices: {}, extras: [], prices: {}, budgets: {} };
    for (const slot of STACK_SLOTS) s.choices[slot.id] = slot.options.includes(raw.choices?.[slot.id]) ? raw.choices[slot.id] : "";
    s.extras = [...new Set(Array.isArray(raw.extras) ? raw.extras.filter((id) => offers[id]) : [])].slice(0, 120);
    for (const [id, v] of Object.entries(raw.prices || {}).slice(0, 150)) if (offers[id] && v && typeof v === "object") s.prices[id] = { rate: num(v.rate), quantity: num(v.quantity, 100000), owned: v.owned === true };
    for (const k of ["hosting", "hours", "hourly", "hardware", "setup", "assurance"]) s.budgets[k] = num(raw.budgets?.[k]);
    return s;
  }
  function preset(id, p, previous) {
    const people = { solo: 1, small: 5, medium: 15, large: 75, xl: 250 }[p.size] || 15;
    const template = STACK_PRESETS[id] || STACK_PRESETS[recommended(p)];
    const choices = { ...template.choices };
    choices.execution = p.os.includes("windows") ? "app-control" : p.os.includes("mac") ? "santa" : "";
    choices.secrets = p.cloud.includes("aws") ? "aws-secrets-manager" : p.cloud.includes("gcp") ? "gcp-secret-manager" : p.cloud.includes("azure") ? "azure-key-vault" : "openbao";
    return sanitise({ preset: id, choices, extras: template.extras, people: previous?.people ?? people, admins: previous?.admins ?? (people === 1 ? 1 : 2), devices: previous?.devices ?? people, tb: previous?.tb ?? 1, scope: previous?.scope || "all", budgets: previous?.budgets });
  }
  const scoped = (items, level, state) => items.filter((it) => state.scope !== "level" || it.level <= level);
  const activeSlots = (items) => STACK_SLOTS.filter((s) => s.items.some((id) => items.some((it) => it.id === id)));
  function calculate(state, items, level) {
    const work = scoped(items, level, state);
    const slots = activeSlots(work);
    // Additional products only participate if linked to work currently in scope.
    const ids = [...new Set([...slots.map((s) => state.choices[s.id]), ...state.extras.filter((id) => work.some((it) => offers[id].tools.some((t) => it.tools.includes(t))))].filter((id) => offers[id]))];
    const lines = ids.map((id) => {
      const o = offers[id], edit = state.prices[id];
      const rate = edit && edit.rate !== null ? edit.rate : o.rate;
      const quantity = edit?.quantity ?? (o.unit === "people" ? state.people : o.unit === "admins" ? state.admins : o.unit === "devices" ? state.devices : o.unit === "tb" ? state.tb : 1);
      const monthly = rate === null ? null : rate * quantity;
      return { id, ...o, rate, quantity, monthly, owned: edit?.owned || false, custom: edit?.rate != null && edit.rate !== o.rate };
    });
    const selected = new Set(lines.flatMap((l) => l.tools));
    const toolMap = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
    const supported = work.filter((it) => it.tools.some((id) => selected.has(id)));
    const manual = work.filter((it) => !it.tools.some((id) => toolMap[id]?.kind !== "guide"));
    const missing = work.filter((it) => !supported.includes(it) && !manual.includes(it));
    const b = state.budgets;
    const labour = b.hours === 0 ? 0 : b.hours !== null && b.hourly !== null ? b.hours * b.hourly : null;
    const setup = b.setup === 0 ? 0 : b.setup !== null && b.hourly !== null ? b.setup * b.hourly : null;
    const productMonthly = lines.reduce((n, l) => n + (l.monthly ?? 0), 0);
    const incremental = lines.reduce((n, l) => n + (!l.owned ? l.monthly ?? 0 : 0), 0);
    const recurring = productMonthly + (b.hosting ?? 0) + (labour ?? 0);
    const oneoff = (b.hardware ?? 0) + (setup ?? 0);
    const unknown = lines.filter((l) => l.monthly === null).map((l) => l.name);
    if (b.hosting === null) unknown.push("Hosting, usage and support budget");
    if (labour === null) unknown.push("Ongoing operator time");
    if (b.hardware === null) unknown.push("Hardware / initial equipment budget");
    if (setup === null) unknown.push("Setup and implementation time");
    if (b.assurance === null) unknown.push("Annual assessment / assurance budget");
    const warnings = [];
    if (ids.includes("m365-bp") && state.people > 300) warnings.push("Business Premium is limited to 300 users. Choose eligible enterprise plans and enter a quote.");
    if (ids.includes("google-plus") && state.people > 300) warnings.push("Google Business editions are limited to 300 users. Use an appropriate enterprise quote.");
    if (ids.includes("m365-bp") && ["intune", "defender", "entra"].some((id) => ids.includes(id))) warnings.push("A standalone Microsoft component may overlap Business Premium. Remove duplicates or price only the extra entitlement you need.");
    if (state.admins > state.people) warnings.push("Admin quantity exceeds people. Check whether you are counting accounts or licensed people.");
    return { slots, work, lines, supported, manual, missing, recurring, incremental: incremental + (b.hosting ?? 0) + (labour ?? 0), oneoff, firstYear: recurring * 12 + oneoff + (b.assurance ?? 0), unknown, warnings, labour, setup };
  }
  SCM.Stack = { offers, sanitise, preset, recommended, calculate, num };
})();
