(() => {
  const root = document.getElementById("stackBuilder");
  const { Stack, STACK_PRESETS, STACK_PRICING_DATE, TOOLS, FRAMEWORKS } = SCM;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
  const tool = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
  const input = (key, label, value, step = "1") => `<label for="sb-${key}">${esc(label)}<input id="sb-${key}" data-stack-field="${key}" type="number" min="0" max="10000000" step="${step}" inputmode="decimal" value="${value ?? ""}" placeholder="Not budgeted"></label>`;
  SCM.renderDeveloperScenario = () => {
    const scenario = SCM.GUIDES["workspace-strategy"].scenario;
    return `<section class="developer-example" aria-label="Developer device and cloud workspace example"><h3>${esc(scenario.title)}</h3><p>${esc(scenario.intro)}</p><dl>${scenario.rows.map(([title, body]) => `<div><dt>${esc(title)}</dt><dd>${esc(body)}</dd></div>`).join("")}</dl><p><strong>If the connecting laptop is compromised</strong><br>${esc(scenario.failure)}</p><p class="developer-answer">${esc(scenario.answer)}</p><p class="fine"><button class="lnk" type="button" data-open="item:workspace-strategy">Read the workspace guide and sources</button> · <button class="lnk" type="button" data-open="item:admin-devices">When an admin workstation is needed</button></p></section>`;
  };
  let ctx, state, calculation;
  const detail = (id, label) => `<button class="lnk" type="button" data-open="item:${id}">${esc(label)}</button>`;
  const toolButtons = (offer) => offer.tools.map((id) => `<button class="lnk" type="button" data-open="tool:${id}">${esc(tool[id].name)}</button>`).join(" · ");
  function render(context) {
    const expanded = new Map([...root.querySelectorAll("details[id]")].map((el) => [el.id, el.open]));
    ctx = context;
    state = Stack.sanitise(ctx.profile.stack) || Stack.preset(Stack.recommended(ctx.profile), ctx.profile);
    calculation = Stack.calculate(state, ctx.items, ctx.level);
    const m = calculation;
    const goals = ctx.profile.goals.map((id) => FRAMEWORKS.find((f) => f.id === id)?.short).filter(Boolean);
    const options = (ids, selected) => `<option value="">Choose later / existing process</option>${ids.map((id) => `<option value="${id}"${id === selected ? " selected" : ""}>${esc(Stack.offers[id].name)}</option>`).join("")}`;
    const rows = m.slots.map((slot) => {
      const id = state.choices[slot.id], offer = Stack.offers[id];
      const work = m.work.filter((it) => slot.items.includes(it.id));
      return `<article class="stack-row"><div class="stack-job"><label for="sb-choice-${slot.id}">${esc(slot.name)}</label><p>${esc(slot.hint)}</p><details id="sb-work-${slot.id}"><summary>${work.length} related work items</summary><ul>${work.map((it) => `<li>${detail(it.id, it.title)}</li>`).join("")}</ul></details></div><div class="stack-choice"><select id="sb-choice-${slot.id}" data-stack-choice="${slot.id}">${options(slot.options, id)}</select>${offer ? `<p>${toolButtons(offer)}</p><small>${esc(offer.note)}</small>` : `<p class="muted">A deliberate gap. Record the existing process or add a product below; no control is marked complete.</p>`}</div></article>`;
    }).join("");
    const bills = m.lines.map((l) => `<tr><th scope="row"><span>${esc(l.name)}</span><small>${l.custom ? "Your budget overrides list price" : l.rate === 0 ? "Software only" : l.source && l.rate !== null ? `Price checked ${STACK_PRICING_DATE}` : "Quote / usage budget needed"} · <a href="${esc(l.source)}" target="_blank" rel="noopener">${l.custom || l.rate === null ? "Product / pricing source" : "Source & terms"}</a></small></th><td><label class="sr-only" for="sb-rate-${l.id}">Monthly unit price in USD for ${esc(l.name)}</label><input id="sb-rate-${l.id}" data-stack-price="${l.id}" data-price-key="rate" type="number" min="0" max="10000000" step="0.01" value="${l.rate ?? ""}" placeholder="Unknown"></td><td><label class="sr-only" for="sb-qty-${l.id}">Quantity for ${esc(l.name)}</label><input id="sb-qty-${l.id}" data-stack-price="${l.id}" data-price-key="quantity" type="number" min="0" max="100000" step="0.01" value="${l.quantity}"><small>${l.unit === "people" ? "seats" : l.unit === "admins" ? "licensed people" : l.unit === "devices" ? "devices" : l.unit === "tb" ? "TB retained" : "budget units"}</small></td><td><label class="stack-owned"><input id="sb-owned-${l.id}" type="checkbox" data-stack-price="${l.id}" data-price-key="owned"${l.owned ? " checked" : ""}><span>Already paid</span></label></td><td class="stack-money">${l.monthly === null ? "Unknown" : money(l.monthly)}</td></tr>`).join("");
    const workList = (items) => `<ul class="stack-gap-list">${items.map((it) => `<li>${detail(it.id, it.title)}<small>Level 0${it.level}</small></li>`).join("")}</ul>`;
    root.innerHTML = `
      <p class="stack-prerequisites">Before choosing products: ${detail("data-inventory", "inventory company and client information")}, ${detail("data-classification", "define classifications and handling")}, then ${detail("least-access", "set role and action permissions")}${ctx.profile.builds.length ? `, including ${detail("debug-access", "production debugging")}` : ""}.</p>
      ${ctx.profile.builds.length ? SCM.renderDeveloperScenario() : ""}
      <div class="stack-start"><div><p>Start with a suggested combination, then change it. These examples assemble compatible building blocks; they are not assessed or complete reference architectures.</p><div class="stack-presets" aria-label="Stack starting points">${Object.entries(STACK_PRESETS).map(([id, p]) => `<button class="btn small ${state.preset === id ? "" : "ghost"}" type="button" data-stack-preset="${id}" aria-pressed="${state.preset === id}">${esc(p.name)}</button>`).join("")}</div><p class="fine">${esc(STACK_PRESETS[state.preset].why)} Applying a starting point replaces product choices and price overrides; quantities and operating budgets stay.</p></div><div class="stack-scope"><label for="sb-scope">Plan scope</label><select id="sb-scope" data-stack-field="scope"><option value="all"${state.scope === "all" ? " selected" : ""}>Full applicable roadmap</option><option value="level"${state.scope === "level" ? " selected" : ""}>Through chosen level 0${ctx.level}</option></select><p class="fine">${goals.length ? `Framework goals: ${esc(goals.join(", "))}.` : "Choose framework goals on the map."} Changing scope changes the work and products counted here.</p></div></div>
      <div class="stack-assumptions">${input("people", "People / default seats", state.people)}${input("admins", "Privileged users", state.admins)}${input("devices", "Devices in the managed baseline", state.devices)}${input("tb", "Backup storage, TB retained", state.tb, "0.1")}</div>
      <p class="fine">Quantities start from an illustrative point within your organisation-size band. Replace them with real counts. Count devices whose access requires the managed baseline, rather than automatically counting every personal laptop. Product quantities can be overridden in the cost sheet.</p>
      <div class="stack-workbench"><div class="stack-main"><h3>Your implementation stack</h3><div class="stack-rows">${rows || '<p>No work is in this scope. Choose a higher level or the full roadmap.</p>'}</div>
        <div class="stack-add"><label for="sb-extra">Add a complementary product</label><div><select id="sb-extra"><option value="">Search the product list…</option>${Object.entries(Stack.offers).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([id, o]) => `<option value="${id}">${esc(o.name)}</option>`).join("")}</select><button class="btn small ghost" type="button" data-stack-add>Add product</button></div><p class="fine">Use this for a second platform, a complementary scanner or another missing capability. Only products linked to work in this scope enter the cost sheet.</p>${state.extras.length ? `<ul class="stack-extras">${state.extras.map((id) => `<li>${esc(Stack.offers[id].name)} <button type="button" class="lnk" data-stack-remove="${id}" aria-label="Remove additional ${esc(Stack.offers[id].name)}">Remove</button>${m.lines.some((l) => l.id === id) ? "" : " <small>Outside scope</small>"}</li>`).join("")}</ul>` : ""}</div>
      </div><aside class="stack-budget" aria-label="Stack cost estimate"><h3>Working budget</h3><p class="stack-currency">USD, excluding tax</p><dl><div><dt>Costed monthly subtotal</dt><dd>${money(m.recurring)}</dd></div><div><dt>Additional monthly spend</dt><dd>${money(m.incremental)}</dd></div><div><dt>Costed first year</dt><dd>${money(m.firstYear)}</dd></div></dl><details id="sb-cost-method"><summary>How the estimate works</summary><p>First year = 12 months of costed recurring lines + setup / equipment + annual assurance. Annual-plan prices are monthly equivalents; payment timing differs.</p><p>“Already paid” removes a product from additional spend, while keeping it in the stack’s running cost. Bundles selected for multiple jobs are counted once.</p></details><p class="stack-budget-status" role="status">${m.unknown.length ? `${m.unknown.length} unpriced components remain. This is a partial estimate.` : "All budget lines have amounts. Check scope and supplier terms before purchase."}</p>${m.unknown.length ? `<details><summary>See unpriced components</summary><ul>${m.unknown.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></details>` : ""}${m.warnings.map((w) => `<p class="stack-warning">${esc(w)}</p>`).join("")}<button type="button" class="btn small" data-stack-export>Download stack & budget</button><p class="fine">Your selections and budgets are included in the map’s share link. Keep commercially sensitive quotes out of links you share publicly.</p></aside></div>
      <details id="sb-cost-sheet" class="stack-cost-sheet" open><summary>Product cost sheet · ${m.lines.length} distinct products</summary><p>Enter USD monthly unit prices and quantities. For quote-only products, use one unit for the whole monthly budget or enter a quoted unit rate. Zero software cost does not include hosting or labour. Reset a product’s price with its source after checking current terms.</p><div class="stack-table-wrap"><table><caption>Selected product costs in USD per month</caption><thead><tr><th scope="col">Product / plan</th><th scope="col">Unit USD / month</th><th scope="col">Quantity</th><th scope="col">Existing spend</th><th scope="col">Monthly</th></tr></thead><tbody>${bills || '<tr><td colspan="5">No products selected in this scope.</td></tr>'}</tbody></table></div></details>
      <details id="sb-operations" class="stack-operations"><summary>Hosting, people, equipment & assurance budgets</summary><p>Enter your own estimates or quotes in USD. Leave unknown amounts blank; enter 0 only when you have established there is no additional cost. Avoid counting a cost here if it is already in a product line.</p><div class="stack-assumptions">${input("budget-hosting", "Other hosting / usage / support per month", state.budgets.hosting, "0.01")}${input("budget-hours", "Operator hours per month", state.budgets.hours, "0.5")}${input("budget-hourly", "Loaded hourly rate, USD", state.budgets.hourly, "0.01")}${input("budget-setup", "Initial implementation hours", state.budgets.setup, "0.5")}${input("budget-hardware", "Initial equipment / hardware, USD", state.budgets.hardware, "0.01")}${input("budget-assurance", "Annual assessment / assurance, USD", state.budgets.assurance, "0.01")}</div><p class="fine">Include internal staff cost as well as supplier fees. Hosting can include VM runtime, log ingestion, backup egress, support and incident-response retainers. Assurance may include independent testing and audit quotes; certification is a separate decision.</p></details>
      <div class="stack-review"><h3>What this stack still needs</h3><p>Selections are matched against the map’s existing tool-to-work links. A match means a tool can help, not that it implements every part of the item. No selection changes your completion ticks or framework score.</p><details id="sb-supported"><summary>${m.supported.length} work items have a selected supporting tool</summary>${workList(m.supported)}</details><details id="sb-missing"${m.missing.length ? " open" : ""}><summary>${m.missing.length} work items have no selected supporting tool</summary>${m.missing.length ? workList(m.missing) : "<p>Every tool-linked item has a match. Verify the actual capabilities, licences and configuration.</p>"}</details><details id="sb-manual"><summary>${m.manual.length} items need process, people or specialist work</summary>${workList(m.manual)}</details><p class="fine">Even matched items need an owner, implementation, evidence, review and maintenance. Check platform and licence compatibility, target coverage, recovery and bypass paths. A stack of products does not establish compliance with any standard.</p></div>
    `;
    for (const [id, open] of expanded) { const el = document.getElementById(id); if (el) el.open = open; }
  }
  function save(focusId) {
    ctx.onChange(state);
    render(ctx);
    if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
  }
  root.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.stackChoice) { state.choices[el.dataset.stackChoice] = el.value; save(el.id); }
    else if (el.dataset.stackField) {
      const key = el.dataset.stackField;
      if (key === "scope") state.scope = el.value;
      else if (key.startsWith("budget-")) state.budgets[key.slice(7)] = Stack.num(el.value);
      else state[key] = Stack.num(el.value);
      state = Stack.sanitise(state); save(el.id);
    } else if (el.dataset.stackPrice) {
      const id = el.dataset.stackPrice, key = el.dataset.priceKey;
      const current = state.prices[id] || { rate: null, quantity: null, owned: false };
      state.prices[id] = { ...current, [key]: key === "owned" ? el.checked : Stack.num(el.value) };
      save(el.id);
    }
  });
  root.addEventListener("click", (e) => {
    const preset = e.target.closest("[data-stack-preset]");
    if (preset) { state = Stack.preset(preset.dataset.stackPreset, ctx.profile, state); save(); }
    if (e.target.closest("[data-stack-add]")) {
      const id = document.getElementById("sb-extra").value;
      if (Stack.offers[id] && !state.extras.includes(id)) { state.extras.push(id); save(); }
    }
    const remove = e.target.closest("[data-stack-remove]");
    if (remove) { state.extras = state.extras.filter((id) => id !== remove.dataset.stackRemove); save(); }
    if (e.target.closest("[data-stack-export]")) ctx.download(stackDocument(), "security-stack-and-budget.md", "text/markdown");
  });
  function stackDocument({ items, scopeLabel } = {}) {
    const m = items ? Stack.calculate({ ...state, scope: "all" }, items, ctx.level) : calculation;
      const text = ["# Security implementation stack", "", `Starting point: ${STACK_PRESETS[state.preset].name}`, `Scope: ${scopeLabel || (state.scope === "all" ? "Full applicable roadmap" : `Through level 0${ctx.level}`)}`, `People: ${state.people}; privileged users: ${state.admins}; work devices: ${state.devices}; retained backup TB: ${state.tb}`, "", "## Selected products and monthly budgets (USD, excluding tax)", ...m.lines.map((l) => `- ${l.name}: ${l.monthly === null ? "Unknown" : `${money(l.rate)} × ${l.quantity} = ${money(l.monthly)}`}${l.owned ? " (already paid)" : ""}. ${l.note} Source: ${l.source}`), "", `Costed monthly subtotal: ${money(m.recurring)}`, `Additional monthly spend: ${money(m.incremental)}`, `Costed first year: ${money(m.firstYear)}`, `Unpriced: ${m.unknown.join("; ") || "None recorded"}`, "", "## Additional budget assumptions", ...Object.entries(state.budgets).map(([k, v]) => `- ${k}: ${v ?? "Unknown"}`), "", "## Work without a selected supporting tool", ...m.missing.map((it) => `- ${it.title}`), "", "## People, process or specialist work", ...m.manual.map((it) => `- ${it.title}`), "", "Product support is a coarse mapping, not completed controls or compliance. Public prices checked " + STACK_PRICING_DATE + "; verify current terms. Annual-commitment prices are monthly equivalents. Hosting, tax, labour and assurance costs may be incomplete."];
    return text.join("\n");
  }
  SCM.stackDocument = stackDocument;
  SCM.addStackTool = (id) => {
    if (!ctx || !Stack.offers[id]) return false;
    if (calculation.lines.some((l) => l.tools.includes(id))) return false;
    state.extras = [...new Set([...state.extras, id])]; save(); return true;
  };
  SCM.renderStack = render;
})();
