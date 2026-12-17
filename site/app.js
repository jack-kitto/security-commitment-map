(() => {
  const { FRAMEWORKS, TOOLS, TOOL_CATEGORIES, TOOL_KINDS, ITEMS, LEVELS, COSTS, EFFORTS, CATEGORIES, BASELINE, DEFAULT_GOALS, BUILDER_GOALS, GUIDES, GLOSSARY, TEMPLATES, ALTERNATIVES, WIDELY_USED } = window.SCM;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TOOL = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
  const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const FW = Object.fromEntries(FRAMEWORKS.map((f) => [f.id, f]));
  const STORE_KEY = "scm.profile.v1";
  const FREE_KINDS = new Set(["oss", "free", "guide"]);
  const popBadge = (t) => (WIDELY_USED.has(t.id) ? `<span class="pop" title="Widely recognised and used">Widely used</span>` : "");

  // ── Questionnaire ───────────────────────────────────────────
  const Q = {
    size: { label: "How many people?", opts: [["solo", "Just me"], ["small", "2–10"], ["medium", "11–50"], ["large", "51–200"], ["xl", "200+"]] },
    region: { label: "Where are you based?", hint: "Picks sensible starting frameworks", opts: [["au", "Australia"], ["nz", "New Zealand"], ["uk", "United Kingdom"], ["eu", "European Union"], ["us", "United States"], ["other", "Elsewhere"]] },
    identity: { label: "Email and accounts", opts: [["m365", "Microsoft 365"], ["google", "Google Workspace"], ["both", "Both"], ["none", "Neither / other"]] },
    devices: { label: "Who owns the laptops?", opts: [["company", "Company-owned"], ["byod", "Personal (BYOD)"], ["mixed", "A mix"]] },
    os: { multi: true, label: "Operating systems", hint: "Pick all", opts: [["mac", "macOS"], ["windows", "Windows"], ["linux", "Linux"]] },
    cloud: { multi: true, label: "Where do your apps and data run?", hint: "Pick all", opts: [["aws", "AWS"], ["gcp", "Google Cloud / Firebase"], ["azure", "Azure"], ["paas", "Vercel, Netlify, Supabase…"], ["onprem", "Own servers"]] },
    builds: { multi: true, label: "Do you build software?", hint: "Pick all, or none", opts: [["web", "Web apps or APIs"], ["mobile", "Mobile apps"]] },
    data: { multi: true, label: "Sensitive data you hold", hint: "Beyond staff records", opts: [["personal", "Customer personal info"], ["health", "Health info"], ["payments", "Payment card data"], ["children", "Children's data"]] },
  };
  const STEPS = [
    { title: "About your organisation", sub: "Size and location change which standards matter.", fields: ["size", "region"] },
    { title: "Your environment", sub: "So we can suggest tools that fit what you already use.", fields: ["identity", "devices", "os", "cloud"] },
    { title: "What you build and hold", sub: "Software and sensitive data add their own work items and standards.", fields: ["builds", "data"] },
    { title: "Where you are today", sub: "Tick what's genuinely in place now. It becomes level 00, so the map starts from reality.", baseline: true },
    { title: "What you're aiming for", sub: "Pre-selected from your answers. Change them any time in the Frameworks section.", goals: true },
  ];
  const EXAMPLE = { v: 1, size: "medium", region: "au", identity: "m365", devices: "mixed", os: ["mac", "windows"], cloud: ["gcp"], builds: ["web", "mobile"], data: ["personal", "health"], done: ["secret-scanning", "mfa-critical", "branch-protection"], goals: ["e8ml1", "e8ml2", "privacy", "iso", "ssdf", "asvs", "masvs"] };
  const BLANK = { v: 1, size: "small", region: "au", identity: "m365", devices: "mixed", os: ["mac"], cloud: [], builds: [], data: ["personal"], done: [], goals: [] };

  // ── Profile predicates (used by `when` in data files) ───────
  const P = {
    builds: (p) => p.builds.length > 0,
    notBuilds: (p) => p.builds.length === 0,
    web: (p) => p.builds.includes("web"),
    mobile: (p) => p.builds.includes("mobile"),
    m365: (p) => p.identity === "m365" || p.identity === "both",
    google: (p) => p.identity === "google" || p.identity === "both",
    office: (p) => p.identity === "m365" || p.identity === "both",
    windows: (p) => p.os.includes("windows"),
    mac: (p) => p.os.includes("mac"),
    byod: (p) => p.devices !== "company",
    cloud: (p) => p.cloud.some((c) => c !== "onprem") || P.m365(p),
    cloudOrBuilds: (p) => p.cloud.length > 0 || p.builds.length > 0,
    sensitive: (p) => p.data.length > 0,
    highrisk: (p) => p.data.includes("health") || p.data.includes("payments") || p.data.includes("children"),
    au: (p) => p.region === "au", uk: (p) => p.region === "uk", us: (p) => p.region === "us", eu: (p) => p.region === "eu",
  };
  const WHEN_LABEL = { builds: "you build software", notBuilds: "you don't build software", web: "you build web apps", mobile: "you build mobile apps", m365: "you use Microsoft 365", google: "you use Google Workspace", office: "you use Microsoft Office", windows: "you use Windows", mac: "you use macOS", byod: "personal devices are used for work", cloud: "you use cloud services", cloudOrBuilds: "you run cloud services or build software", sensitive: "you hold sensitive data", highrisk: "you hold health, payment or children's data", au: "you're in Australia", uk: "you're in the UK", us: "you're in the US", eu: "you're in the EU" };
  const ok = (when, p) => !when || [].concat(when).every((k) => (P[k] ? P[k](p) : true));
  const profileTags = (p) => {
    const t = new Set([...p.os, ...p.cloud, p.region]);
    if (P.m365(p)) t.add("m365");
    if (P.google(p)) t.add("google");
    if (P.builds(p)) t.add("builds");
    if (P.mobile(p)) t.add("mobile");
    return t;
  };
  const fits = (tool, tags) => !tool.fits || tool.fits.some((f) => tags.has(f));
  // Rank: built for your stack > works anywhere > built for something else; free breaks ties.
  const fitRank = (t, tags) => (t.fits ? (fits(t, tags) ? 2 : 0) : 1);
  const byFit = (tags) => (a, b) => fitRank(b, tags) - fitRank(a, tags) || FREE_KINDS.has(b.kind) - FREE_KINDS.has(a.kind);

  // ── State ───────────────────────────────────────────────────
  let profile = null;
  let isExample = false;
  let level = 2;
  let detail = null; // "item:id" | "tool:id" | "fw:id"
  const ui = { showOut: true, showAllFw: false, openFw: new Set(), toolCat: "All", toolKind: "all", fitsOnly: true, toolQuery: "" };

  const b64 = {
    enc: (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    dec: (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))))),
  };
  function sanitise(p) {
    const arr = (x, allowed) => (Array.isArray(x) ? x.filter((v) => allowed.includes(v)) : []);
    const one = (x, key) => (Q[key].opts.some(([v]) => v === x) ? x : BLANK[key]);
    return {
      v: 1, size: one(p.size, "size"), region: one(p.region, "region"), identity: one(p.identity, "identity"), devices: one(p.devices, "devices"),
      os: arr(p.os, Q.os.opts.map((o) => o[0])), cloud: arr(p.cloud, Q.cloud.opts.map((o) => o[0])),
      builds: arr(p.builds, Q.builds.opts.map((o) => o[0])), data: arr(p.data, Q.data.opts.map((o) => o[0])),
      done: arr(p.done, ITEMS.map((i) => i.id)), goals: arr(p.goals, FRAMEWORKS.map((f) => f.id)),
      stack: SCM.Stack.sanitise(p.stack),
      blueprintOmit: arr(p.blueprintOmit, Object.keys(TEMPLATES)), blueprintBudget: p.blueprintBudget !== false, blueprintFormat: p.blueprintFormat === 'files' ? 'files' : 'plan',
    };
  }
  const validRef = (ref) => {
    if (!ref) return false;
    const [kind, id] = ref.split(":");
    return (kind === "item" && ITEM[id]) || (kind === "tool" && TOOL[id]) || (kind === "fw" && FW[id]) ? ref : false;
  };
  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    const out = {};
    if (h.get("s")) { try { out.profile = sanitise(b64.dec(h.get("s"))); } catch { /* ignore bad links */ } }
    if (h.get("l") !== null && /^[0-6]$/.test(h.get("l"))) out.level = +h.get("l");
    out.detail = validRef(h.get("d")) || null;
    out.example = h.get("example") === "1";
    return out;
  }
  const hashStr = (d = detail) => `#s=${b64.enc(profile)}&l=${level}${isExample ? "&example=1" : ""}${d ? `&d=${encodeURIComponent(d)}` : ""}`;
  const shareUrl = (d = null) => `${location.origin}${location.pathname}${hashStr(d)}`;
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ profile, level, example: isExample })); }
    catch { /* The map still works when browser storage is unavailable. */ }
    history.replaceState(ourState(), "", hashStr());
  }
  // Our own history entries are tagged so popstate can tell them apart from a pasted/typed link.
  const ourState = (depth) => ({ scm: true, scmDepth: depth ?? ((history.state && history.state.scmDepth) || 0) });

  // ── Derived model ───────────────────────────────────────────
  function model() {
    const p = profile;
    const done = new Set(p.done);
    // Certifications only appear for frameworks you are aiming for.
    const items = ITEMS.filter((it) => ok(it.when, p) && (!it.attests || !p.goals.length || it.attests.some((g) => p.goals.includes(g))));
    const inc = (it, lv) => done.has(it.id) || (lv > 0 && it.level <= lv);
    const fws = FRAMEWORKS.filter((f) => ok(f.when, p)).map((f) => {
      const controls = f.controls.map((c) => {
        const mapped = items.filter((it) => (it.covers[f.id] || []).includes(c.id) || (f.includes && (it.covers[f.includes] || []).includes(c.id)));
        const na = !ok(c.when, p) || mapped.length === 0;
        return { ...c, mapped, na };
      });
      const attesters = items.filter((it) => (it.attests || []).includes(f.id));
      const score = (lv) => {
        const live = controls.filter((c) => !c.na);
        if (!live.length) return 0;
        return live.reduce((s, c) => s + c.mapped.filter((it) => inc(it, lv)).length / c.mapped.length, 0) / live.length;
      };
      const ctrlScore = (c, lv) => (c.na ? null : c.mapped.filter((it) => inc(it, lv)).length / c.mapped.length);
      const attested = (lv) => attesters.some((it) => inc(it, lv));
      return { ...f, controls, attesters, score, ctrlScore, attested, goal: p.goals.includes(f.id) };
    });
    return { items, done, inc, fws, tags: profileTags(p) };
  }

  const statusLabel = (s) => (s >= 0.999 ? "Covered" : s >= 0.75 ? "Mostly" : s >= 0.4 ? "Partial" : s > 0 ? "Early" : "Not started");
  const colorFor = () => "var(--signal)";
  const lnk = (ref, html, cls = "") => `<button type="button" class="lnk ${cls}" data-open="${ref}">${html}</button>`;

  // ── Icons ───────────────────────────────────────────────────
  const domainOf = (t) => t.domain || new URL(t.url).hostname.replace(/^www\./, "");
  function favicon(domain, name, cls = "") {
    const letter = esc((name.replace(/^[^A-Za-z0-9]+/, "")[0] || "?").toUpperCase());
    return `<span class="ico ${cls}" ><img src="https://icons.duckduckgo.com/ip3/${esc(domain)}.ico" alt="" loading="lazy" referrerpolicy="no-referrer" data-letter="${letter}"></span>`;
  }
  const icon = (t, cls) => favicon(domainOf(t), t.id, cls);
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName === "IMG" && img.dataset.letter && img.parentElement) {
      img.parentElement.classList.add("mono");
      img.parentElement.textContent = img.dataset.letter;
    }
  }, true);

  // ── Render: profile ─────────────────────────────────────────
  const optLabel = (key, v) => (Q[key].opts.find((o) => o[0] === v) || [, v])[1];
  function renderProfile() {
    const p = profile;
    $("profileLabel").textContent = isExample ? "Example organisation" : "Your organisation";
    $("exampleNotice").hidden = !isExample;
    $("editSetup").textContent = isExample ? "Your setup" : "Edit setup";
    $("editSetup2").textContent = isExample ? "Use your own setup" : "Change answers";
    $("startSetup").innerHTML = isExample ? 'Build your map <span aria-hidden="true">↗</span>' : 'Edit your setup <span aria-hidden="true">↗</span>';
    const sizeTxt = p.size === "solo" ? "A one-person business" : `An organisation of ${optLabel("size", p.size)} people`;
    const where = p.region === "other" ? "" : ` in ${optLabel("region", p.region).replace("United", "the United").replace("European Union", "the EU")}`;
    const idp = p.identity === "none" ? "" : ` on ${optLabel("identity", p.identity) === "Both" ? "Microsoft 365 and Google Workspace" : optLabel("identity", p.identity)}`;
    const builds = p.builds.length ? `, building ${p.builds.map((b) => (b === "web" ? "web apps" : "mobile apps")).join(" and ")}` : "";
    $("profileSummary").textContent = `${sizeTxt}${where}${idp}${builds}.`;
    const chips = [(p.devices === "mixed" ? "Mixed-ownership" : optLabel("devices", p.devices)) + " devices", ...p.os.map((o) => optLabel("os", o)), ...p.cloud.map((c) => optLabel("cloud", c).split(" /")[0].split(",")[0]), ...p.data.map((d) => optLabel("data", d))];
    $("profileChips").innerHTML = chips.map((c) => `<span class="chip">${esc(c)}</span>`).join("");
  }

  // ── Render: the map ─────────────────────────────────────────
  const stopsEl = $("stops");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const scrollLadder = matchMedia("(min-width: 1000px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)");
  let previewLevel = 2;
  let ladderFrame = 0;
  let ladderScrollEnabled = true;
  let ladderAnimation;
  const ladderPath = $("ladderPath");
  const pathData = "M50 260" + LEVELS.slice(1).map((_, i) => ` H${(i + 1) * 100} V${260 - (i + 1) * 36} H${(i + 1) * 100 + 50}`).join("");
  ladderPath.setAttribute("d", pathData);
  $("ladderPathBase").setAttribute("d", pathData);
  const ladderPathLength = ladderPath.getTotalLength();

  LEVELS.forEach((L, i) => {
    const b = document.createElement("button");
    b.className = "stop"; b.type = "button";
    b.style.setProperty("--step", i);
    b.setAttribute("aria-label", `Level ${i}: ${L.name}`);
    b.innerHTML = `<b>0${i}</b><span>${esc(L.short)}</span>`;
    b.addEventListener("click", () => {
      // A direct choice wins over scroll until the user leaves the ladder.
      pauseLadderScroll();
      showLadderPreview(i);
    });
    b.addEventListener("keydown", (e) => {
      const keys = { ArrowRight: Math.min(i + 1, 6), ArrowUp: Math.min(i + 1, 6), ArrowLeft: Math.max(i - 1, 0), ArrowDown: Math.max(i - 1, 0), Home: 0, End: 6 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      stopsEl.children[keys[e.key]].focus({ preventScroll: true });
      stopsEl.children[keys[e.key]].click();
    });
    stopsEl.appendChild(b);
    $("levelChoice").add(new Option(`0${i} / ${L.name}`, String(i)));
  });

  function drawLadderProgress(progress) {
    const point = ladderPath.getPointAtLength(progress * ladderPathLength);
    $("ladderMarker").setAttribute("cx", point.x);
    $("ladderMarker").setAttribute("cy", point.y);
    ladderPath.style.strokeDashoffset = 1 - progress;
    $("ladderMeter").style.transform = `scaleX(${progress})`;
  }

  function showLadderPreview(i, progress = i / 6) {
    const changed = previewLevel !== i;
    previewLevel = i;
    const L = LEVELS[i];
    const m = model();
    const included = m.items.filter((it) => m.inc(it, i));
    const added = m.items.filter((it) => i > 0 && it.level === i && !m.done.has(it.id));
    const costs = [...new Set(added.map((it) => it.cost))].sort((a, b) => COSTS[a].order - COSTS[b].order);
    $("lvl").value = i;
    $("levelChoice").value = i;
    $("lvl").setAttribute("aria-valuetext", `Preview level ${i}: ${L.name}`);
    $("ladderPreviewLabel").textContent = `Previewing level 0${i}`;
    $("ladderTitle").textContent = L.name;
    $("ladderDescription").textContent = L.desc;
    $("ladderFacts").innerHTML = `<p><strong>${i ? `+${added.length}` : m.done.size}</strong> ${i ? "work items at this step" : "items already in place"}</p><p><strong>${included.length}</strong> included in total</p><p class="ladder-cost">${costs.length ? costs.map((c) => esc(COSTS[c].label)).join(" · ") : i ? "No additional work for your setup" : "Your starting point, not a fresh commitment"}</p>`;
    $("ladderChosen").textContent = `Your plan: 0${level} / ${LEVELS[level].short}`;
    $("applyLevel").innerHTML = `Use level 0${i} <span aria-hidden="true">↗</span>`;
    [...stopsEl.children].forEach((b, n) => {
      b.setAttribute("aria-pressed", String(n === i));
      b.classList.toggle("climbed", n < i);
    });
    drawLadderProgress(progress);
    if (changed && !reducedMotion.matches && $("ladderCopy").animate) {
      ladderAnimation?.cancel();
      ladderAnimation = $("ladderCopy").animate([{ opacity: .35, transform: "translateY(7px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 220, easing: "cubic-bezier(.16,1,.3,1)" });
    }
  }

  function pauseLadderScroll() {
    ladderScrollEnabled = false;
    $("resumeLadder").hidden = !scrollLadder.matches;
  }

  function updateLadderScroll() {
    ladderFrame = 0;
    if (!scrollLadder.matches || document.querySelector("dialog[open]")) return;
    const section = $("ladderScroll");
    const stage = $("ladderStage");
    const rect = section.getBoundingClientRect();
    const stickyTop = parseFloat(getComputedStyle(stage).top);
    const distance = section.offsetHeight - stage.offsetHeight;
    const travelled = stickyTop - rect.top;
    if (travelled < -1 || travelled > distance + 1) {
      ladderScrollEnabled = true;
      $("resumeLadder").hidden = true;
      return;
    }
    if (!ladderScrollEnabled || !distance) return;
    const progress = Math.min(1, Math.max(0, travelled / distance));
    const next = Math.min(6, Math.round(progress * 6));
    if (next !== previewLevel) showLadderPreview(next, progress);
    else drawLadderProgress(progress);
  }
  function queueLadderScroll() {
    if (!ladderFrame) ladderFrame = requestAnimationFrame(updateLadderScroll);
  }
  window.addEventListener("scroll", queueLadderScroll, { passive: true });
  window.addEventListener("resize", queueLadderScroll);
  scrollLadder.addEventListener("change", () => { $("resumeLadder").hidden = !scrollLadder.matches || ladderScrollEnabled; showLadderPreview(previewLevel); queueLadderScroll(); });
  $("levelChoice").addEventListener("change", (e) => { pauseLadderScroll(); showLadderPreview(+e.target.value); });
  $("resumeLadder").addEventListener("click", () => { ladderScrollEnabled = true; $("resumeLadder").hidden = true; queueLadderScroll(); });
  $("applyLevel").addEventListener("click", () => {
    pauseLadderScroll();
    setLevel(previewLevel);
    $("plan").scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
  });

  function renderMap() {
    const m = model();
    const lv = level;
    const prev = Math.max(lv - 1, 0);
    const L = LEVELS[lv];
    showLadderPreview(lv);
    $("lvlnum").textContent = `Level 0${lv} / 06`;
    $("lvlname").textContent = L.name;
    $("lvldesc").textContent = L.desc;

    const incItems = m.items.filter((it) => m.inc(it, lv));
    const isNew = (it) => lv > 0 && it.level === lv && !m.done.has(it.id);
    const newItems = m.items.filter(isNew);
    const decisions = incItems.filter((it) => it.decision);
    const todo = incItems.filter((it) => !m.done.has(it.id));
    const effort = todo.reduce((s, it) => s + EFFORTS[it.effort].w, 0);
    const goals = m.fws.filter((f) => f.goal);
    const avg = goals.length ? goals.reduce((s, f) => s + f.score(lv), 0) / goals.length : 0;

    $("tiles").innerHTML = [
      [`${incItems.length}<small class="muted">/${m.items.length}</small>`, "work items"],
      [decisions.length, "decisions"],
      [effortLabel(effort), "effort"],
      [goals.length ? `${Math.round(avg * 100)}%` : "–", "mapped goals"],
    ].map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`).join("");

    // Delta
    const scope = goals.length ? goals : m.fws;
    const moved = lv ? scope.filter((f) => f.score(lv) - f.score(prev) > 0.001 || (f.attested(lv) && !f.attested(prev))) : [];
    const newDecisions = newItems.filter((it) => it.decision);
    $("delta").innerHTML = lv === 0
      ? `<h4>Starting point</h4><div class="none">${m.done.size ? `You already do ${m.done.size} of these work items. ` : "Nothing is ticked as in place yet. "}Move the slider to see what each step adds, or tick items you already do below.</div>`
      : `<div class="stats"><span><b>+${newItems.length}</b>work items</span><span><b>+${newDecisions.length}</b>decisions</span><span><b>${moved.length}</b>${goals.length ? "goal frameworks" : "frameworks"} move</span><span><b>${effortLabel(newItems.reduce((s, it) => s + EFFORTS[it.effort].w, 0))}</b>effort</span></div>
         <div class="cols">
           <div><h4>New at this step</h4><ul>${newItems.map((it) => `<li>${lnk(`item:${it.id}`, esc(it.title))}</li>`).join("") || "<li class='muted'>Nothing new for your setup, or you already do it</li>"}</ul></div>
           <div><h4>What moves</h4><ul>${moved.map((f) => `<li>${lnk(`fw:${f.id}`, esc(f.short))}: <span class="arrow">${statusLabel(f.score(prev))} ${Math.round(f.score(prev) * 100)}% →</span> ${statusLabel(f.score(lv))} ${Math.round(f.score(lv) * 100)}%${f.attested(lv) && !f.attested(prev) ? " · assurance work included" : ""}</li>`).join("") || "<li class='muted'>No framework change</li>"}</ul></div>
         </div>`;

    // Decisions
    const decList = decisions.sort((a, b) => a.level - b.level).map((it) => `<li class="${isNew(it) ? "new" : "old"}">${lnk(`item:${it.id}`, esc(it.decision))}</li>`);
    $("decisions").innerHTML = decList.length ? `<ul>${decList.join("")}</ul>` : `<div class="none">None needed yet</div>`;

    // Costs, grouped by kind
    const costGroups = {};
    todo.forEach((it) => { (costGroups[it.cost] ??= []).push(it); });
    const costRows = Object.entries(costGroups).sort((a, b) => COSTS[a[0]].order - COSTS[b[0]].order).map(([k, its]) => {
      const fresh = its.some(isNew) && !its.some((it) => !isNew(it));
      const examples = k === "free" || k === "time" ? [] : its;
      return `<div class="cost-row ${fresh ? "new" : its.some(isNew) ? "" : "old"}"><span>${esc(COSTS[k].label)}${examples.length ? `<br><small>${examples.map((it) => lnk(`item:${it.id}`, esc(it.title))).join(", ")}</small>` : ""}</span><small>${its.length} item${its.length > 1 ? "s" : ""}</small></div>`;
    });
    $("cost").innerHTML = costRows.length ? costRows.join("") : `<div class="none">Nothing extra</div>`;

    // Risks still open
    const open = m.items.filter((it) => !m.inc(it, lv)).sort((a, b) => a.level - b.level);
    const shown = open.slice(0, 7);
    $("risks").innerHTML = open.length
      ? `<ul>${shown.map((it) => `<li>${lnk(`item:${it.id}`, esc(it.risk))}<small class="closes">Addressed by ${esc(it.title)} · 0${it.level}</small></li>`).join("")}</ul>${open.length > shown.length ? `<div class="more">+ ${open.length - shown.length} more, mostly at higher levels</div>` : ""}`
      : `<div class="none">All applicable work is included in this plan. Implementation, maintenance and independent assurance still need to happen; risk remains.</div>`;

    renderFrameworks(m, lv, prev);
    renderItems(m, lv, isNew);
    renderRoadmap(m, lv);
  }

  function effortLabel(w) {
    if (!w) return "0";
    const weeks = w / 12;
    if (weeks >= 1) return `~${Math.round(weeks)}w`;
    return `~${Math.max(1, Math.round(w / 4))}d`;
  }

  function renderFrameworks(m, lv, prev) {
    const list = m.fws.filter((f) => ui.showAllFw || f.goal || !profile.goals.length);
    list.sort((a, b) => (b.goal - a.goal));
    $("fw").innerHTML = list.map((f) => {
      const s = f.score(lv), ps = lv ? f.score(prev) : s;
      const up = lv > 0 && s - ps > 0.001;
      const cert = f.attested(lv);
      const ctrls = f.controls.map((c) => {
        const cs = f.ctrlScore(c, lv);
        return c.na
          ? `<div class="ctrl na"><span>n/a</span><span>${esc(c.name)}</span></div>`
          : `<div class="ctrl"><div class="mini" style="--c:${colorFor(cs)}"><i style="width:${Math.round(cs * 100)}%"></i></div>${lnk(`fw:${f.id}`, esc(c.name))}</div>`;
      }).join("");
      return `<div class="fwrow ${up ? "up" : ""} ${ui.openFw.has(f.id) ? "open" : ""}" data-fw="${f.id}">
        <button type="button" class="fwtoggle" aria-expanded="${ui.openFw.has(f.id)}"><span class="fwname">${f.goal ? `<span class="goal" title="Goal">★</span>` : ""}${esc(f.short)}<span class="chev" aria-hidden="true">▸</span></span>
          <span class="bar" style="--c:${colorFor(s)}" role="img" aria-label="${esc(f.name)}: ${Math.round(s * 100)}%"><i class="now" style="width:${s * 100}%"></i><i class="prev" style="width:${ps * 100}%"></i></span>
          <span class="fwstatus">${cert ? `<span class="badge cert">Assurance work included</span>` : ""}${statusLabel(s)} <b>${Math.round(s * 100)}%</b></span></button>
        <div class="controls">${ctrls}<p class="fw-note">${esc(f.version)} · ${lnk(`fw:${f.id}`, "Full framework details →", "strong")}</p></div>
      </div>`;
    }).join("") || `<div class="none">No frameworks selected. Star some in the Frameworks section.</div>`;
  }
  $("fw").addEventListener("click", (e) => {
    if (e.target.closest("[data-open]")) return;
    const btn = e.target.closest(".fwtoggle");
    if (!btn) return;
    const id = btn.closest(".fwrow").dataset.fw;
    ui.openFw.has(id) ? ui.openFw.delete(id) : ui.openFw.add(id);
    renderMap();
  });

  function freePath(it, tags) {
    const tools = (it.tools || []).map((id) => TOOL[id]).filter(Boolean);
    const free = tools.filter((t) => FREE_KINDS.has(t.kind) || (t.kind === "included" && fits(t, tags)));
    return { free, hasFree: free.length > 0 || ["free", "time"].includes(it.cost) };
  }

  function renderItems(m, lv, isNew) {
    const goalIds = new Set(m.fws.filter((f) => f.goal).map((f) => f.id));
    const incCount = m.items.filter((it) => m.inc(it, lv)).length;
    $("itemcount").textContent = `Work items · ${incCount} of ${m.items.length} included`;
    $("items").innerHTML = CATEGORIES.map((cat) => {
      const rows = m.items.filter((it) => it.cat === cat && (ui.showOut || m.inc(it, lv))).sort((a, b) => a.level - b.level).map((it) => {
        const inc = m.inc(it, lv), done = m.done.has(it.id), fresh = isNew(it);
        const fwTags = [...new Set([...Object.keys(it.covers), ...(it.attests || [])])].filter((f) => goalIds.has(f)).map((f) => `<span class="tag fw">${esc(FW[f].short)}</span>`);
        const tags = [
          done ? `<span class="tag done">done</span>` : fresh ? `<span class="tag new">new</span>` : "",
          `<span class="tag lvl">0${it.level}</span>`,
          `<span class="tag cost">${esc(COSTS[it.cost].label)}</span>`,
          `<span class="tag">${esc(EFFORTS[it.effort].label)}</span>`,
          it.decision ? `<span class="tag dec">decision</span>` : "",
          ...fwTags,
        ].join("");
        const tools = (it.tools || []).map((id) => TOOL[id]).filter(Boolean).sort(byFit(m.tags));
        const shownTools = tools.slice(0, 6);
        const toolHtml = tools.length ? `<div class="toolrow">${shownTools.map((t) => `<button type="button" class="toolchip ${fits(t, m.tags) ? "" : "nofit"}" data-open="tool:${t.id}" title="${esc(t.desc)}">${icon(t)}${esc(t.name)}${FREE_KINDS.has(t.kind) ? `<span class="freedot" title="${esc(TOOL_KINDS[t.kind])}"></span>` : ""}</button>`).join("")}${tools.length > shownTools.length ? lnk(`item:${it.id}`, `+${tools.length - shownTools.length} more`, "toolmore") : ""}</div>` : "";
        const g = GUIDES[it.id];
        const extras = g ? [g.steps?.length && `${g.steps.length} steps`, g.templates?.length && `${g.templates.length} template${g.templates.length > 1 ? "s" : ""}`, g.links?.length && `${g.links.length} resources`].filter(Boolean).join(" · ") : "";
        return `<div class="item ${inc ? "in" : "out"} ${done ? "done" : ""} ${fresh ? "new" : ""}">
          <button class="tick" type="button" data-done="${it.id}" aria-pressed="${done}" title="${done ? "Unmark: not in place yet" : "Mark as already in place"}" aria-label="Already in place: ${esc(it.title)}">${inc ? "✓" : ""}</button>
          <div>${lnk(`item:${it.id}`, esc(it.title), "title")}<small>${esc(it.detail)}</small>${it.decision ? `<div class="decision">${esc(it.decision)}</div>` : ""}${toolHtml}${extras ? `<div class="more-link">${lnk(`item:${it.id}`, `How to do it → <span>${esc(extras)}</span>`)}</div>` : ""}</div>
          <div class="tags">${tags}</div></div>`;
      }).join("");
      return rows ? `<div class="cat"><h4>${esc(cat)}</h4>${rows}</div>` : "";
    }).join("");
  }
  // Roadmap: levels as phases, work items as steps, a checkpoint closing each phase. Shows one level past the plan as a preview.
  function renderRoadmap(m, lv) {
    const last = Math.min(LEVELS.length - 1, Math.max(lv, 1) + (lv < LEVELS.length - 1 ? 1 : 0));
    const goals = m.fws.filter((f) => f.goal);
    let n = 0, total = 0, doneCount = 0;
    const phases = [];
    for (let l = 1; l <= last; l++) {
      const steps = m.items.filter((it) => it.level === l);
      if (!steps.length) continue;
      const preview = l > lv, finished = steps.filter((it) => m.done.has(it.id)).length;
      if (!preview) { total += steps.length; doneCount += finished; }
      const docs = [...new Set(steps.flatMap((it) => GUIDES[it.id]?.templates || []))].map((id) => TEMPLATES[id].name);
      const decisions = steps.filter((it) => it.decision);
      const stepHtml = steps.map((it) => {
        const done = m.done.has(it.id), g = GUIDES[it.id] || {};
        n++;
        return `<li class="rm-step ${done ? "done" : ""}">
          <button class="rm-dot" type="button" data-done="${it.id}" aria-pressed="${done}" aria-label="${done ? "Mark not done" : "Mark done"}: ${esc(it.title)}">${done ? "✓" : n}</button>
          <div class="rm-body"><div class="rm-meta">${esc(it.cat)} · ${esc(EFFORTS[it.effort].label)} · ${esc(COSTS[it.cost].label)}</div>
            ${lnk(`item:${it.id}`, esc(it.title), "title")}
            ${it.decision ? `<div class="decision">${esc(it.decision)}</div>` : ""}
            ${g.done?.length ? `<div class="rm-done"><span>Done when</span><ul>${g.done.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>` : ""}
          </div></li>`;
      }).join("");
      const coverage = goals.map((f) => `<li><strong>${esc(f.short)}</strong> ${Math.round(f.score(l) * 100)}% · ${statusLabel(f.score(l))}</li>`).join("");
      phases.push(`<li class="rm-phase ${preview ? "preview" : ""}">
        <div class="rm-head"><span class="rm-level">Phase 0${l}</span><h4>${esc(LEVELS[l].name)}</h4><p>${esc(LEVELS[l].desc)}</p>
          <div class="rm-progress" role="img" aria-label="${finished} of ${steps.length} steps done"><span style="width:${Math.round((finished / steps.length) * 100)}%"></span></div>
          <small>${finished} of ${steps.length} steps done${preview ? ` · beyond your plan (level 0${lv})` : ""}</small></div>
        <ol class="rm-steps">${stepHtml}</ol>
        <div class="rm-checkpoint ${finished === steps.length ? "reached" : ""}"><div class="rm-flag" aria-hidden="true">${finished === steps.length ? "✓" : "⚑"}</div><div>
          <h5>Checkpoint · ${esc(LEVELS[l].short)} ${finished === steps.length ? "reached" : `· ${steps.length - finished} step${steps.length - finished === 1 ? "" : "s"} to go`}</h5>
          <div class="rm-check-grid">
            ${decisions.length ? `<div><span>Decisions approved</span><ul>${decisions.map((it) => `<li>${esc(it.decision)}</li>`).join("")}</ul></div>` : ""}
            ${docs.length ? `<div><span>Documents in place</span><ul>${docs.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>` : ""}
            ${coverage ? `<div><span>Goal coverage at this point</span><ul>${coverage}</ul></div>` : ""}
          </div>
          ${!preview && l < lv ? `<p class="fine">Hold a short review before starting phase 0${l + 1}: confirm the evidence for each “done when”, record exceptions, then move on.</p>` : ""}
        </div></div></li>`);
    }
    $("roadmapSummary").textContent = `${doneCount} of ${total} steps done · ${Math.max(lv, 1)} phase${Math.max(lv, 1) > 1 ? "s" : ""} to level 0${Math.max(lv, 1)}`;
    $("roadmapList").innerHTML = phases.join("");
  }
  $("roadmapList").addEventListener("click", (e) => { const b = e.target.closest("[data-done]"); if (b) toggleDone(b.dataset.done); });
  $("items").addEventListener("click", (e) => {
    const b = e.target.closest("[data-done]");
    if (!b) return;
    toggleDone(b.dataset.done);
  });
  function toggleDone(id) {
    const s = new Set(profile.done);
    s.has(id) ? s.delete(id) : s.add(id);
    profile.done = [...s];
    persist(); renderAll();
  }

  // ── Tools directory ─────────────────────────────────────────
  function usedByMap(items) {
    const usedBy = {};
    items.forEach((it) => (it.tools || []).forEach((t) => (usedBy[t] ??= []).push(it)));
    return usedBy;
  }
  function altLine(t) {
    if (FREE_KINDS.has(t.kind)) return "";
    const a = ALTERNATIVES[t.id];
    if (!a) return "";
    if (a.alts.length) return `<div class="altline"><span>Free alternative${a.alts.length > 1 ? "s" : ""}:</span> ${a.alts.map((id) => esc(TOOL[id].name)).join(", ")}</div>`;
    return `<div class="altline none-alt"><span>No free equivalent</span></div>`;
  }
  function renderTools() {
    const m = model();
    const usedBy = usedByMap(m.items);
    const q = ui.toolQuery.trim().toLowerCase();
    const base = TOOLS.filter((t) => !ui.fitsOnly || fits(t, m.tags));
    const counts = { All: base.length };
    base.forEach((t) => { counts[t.cat] = (counts[t.cat] || 0) + 1; });
    $("toolCats").innerHTML = ["All", ...TOOL_CATEGORIES].filter((c) => counts[c]).map((c) => `<button class="filter" type="button" data-cat="${esc(c)}" aria-pressed="${ui.toolCat === c}">${esc(c)}<small>${counts[c]}</small></button>`).join("");
    $("toolKinds").innerHTML = [["all", "Any licence"], ["freeany", "Free or open source"], ["popular", "Widely used"], ...Object.entries(TOOL_KINDS)].map(([k, l]) => `<button class="filter" type="button" data-kind="${k}" aria-pressed="${ui.toolKind === k}">${esc(l)}</button>`).join("");
    const list = base
      .filter((t) => ui.toolCat === "All" || t.cat === ui.toolCat)
      .filter((t) => ui.toolKind === "all" || (ui.toolKind === "freeany" ? FREE_KINDS.has(t.kind) : ui.toolKind === "popular" ? WIDELY_USED.has(t.id) : t.kind === ui.toolKind))
      .filter((t) => !q || `${t.name} ${t.desc} ${t.cat}`.toLowerCase().includes(q))
      .sort((a, b) => (usedBy[b.id]?.length || 0) - (usedBy[a.id]?.length || 0) || WIDELY_USED.has(b.id) - WIDELY_USED.has(a.id) || a.name.localeCompare(b.name));
    $("toolGrid").innerHTML = list.map((t) => {
      const used = usedBy[t.id] || [];
      return `<button type="button" class="tool" data-open="tool:${t.id}">
        <div class="tool-head">${icon(t)}<div><strong>${esc(t.name)}</strong><span>${esc(t.cat)}</span></div><span class="kind ${t.kind}">${esc(TOOL_KINDS[t.kind])}</span></div>${popBadge(t)}
        <p>${esc(t.desc)}</p>
        ${altLine(t)}
        <div class="helps">${used.length ? `Helps with <b>${used.slice(0, 3).map((it) => esc(it.title)).join("</b>, <b>")}</b>${used.length > 3 ? ` +${used.length - 3} more` : ""}` : "General reference"}</div>
      </button>`;
    }).join("") || `<div class="empty">No tools match. Try another filter.</div>`;
  }
  $("toolCats").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (b) { ui.toolCat = b.dataset.cat; renderTools(); } });
  $("toolKinds").addEventListener("click", (e) => { const b = e.target.closest("[data-kind]"); if (b) { ui.toolKind = b.dataset.kind; renderTools(); } });
  $("toolSearch").addEventListener("input", (e) => { ui.toolQuery = e.target.value; renderTools(); });
  $("fitsOnly").addEventListener("change", (e) => { ui.fitsOnly = e.target.checked; ui.toolCat = "All"; renderTools(); });

  // ── Frameworks reference ────────────────────────────────────
  function renderFwGrid() {
    const m = model();
    const live = new Map(m.fws.map((f) => [f.id, f]));
    $("fwGrid").innerHTML = FRAMEWORKS.map((f) => {
      const lf = live.get(f.id);
      const goal = profile.goals.includes(f.id);
      return `<article class="fwcard ${goal ? "goal" : ""} ${lf ? "" : "na"}">
        <header><h4>${lnk(`fw:${f.id}`, esc(f.name))}</h4>${lf ? `<button class="star" type="button" data-goal="${f.id}" aria-pressed="${goal}">${goal ? "★ Goal" : "☆ Add goal"}</button>` : `<span class="star">n/a for you</span>`}</header>
        <div class="meta">${esc(f.publisher)} · ${esc(f.version)} · ${esc(f.region)}</div>
        <p>${esc(f.about || f.note || "")}</p>
        <p class="muted">${f.controls.length} control groups modelled${lf ? ` · ${Math.round(lf.score(level) * 100)}% at level 0${level}` : ""}</p>
        <div class="fwcard-foot">${lnk(`fw:${f.id}`, "Details →", "strong")}<a href="${esc(f.source)}" target="_blank" rel="noopener">Primary source ↗</a></div>
      </article>`;
    }).join("");
  }
  function toggleGoal(id) {
    const s = new Set(profile.goals);
    s.has(id) ? s.delete(id) : s.add(id);
    profile.goals = [...s];
    persist(); renderAll();
  }
  $("fwGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-goal]"); if (b) toggleGoal(b.dataset.goal); });

  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-add-stack]");
    if (!button) return;
    const added = SCM.addStackTool(button.dataset.addStack);
    closeDetail();
    $("stack").scrollIntoView({ behavior: "instant" });
    toast(added ? "Added to the stack. Check its scope, plan and budget." : "This tool already supports your selected stack.");
  });
  function renderStack() { SCM.renderStack({ profile, level, items: model().items, download, onChange: (stack) => { profile.stack = stack; persist(); } }); }
  function renderBlueprint() {
    const m = model();
    SCM.renderBlueprint({ profile, level, items: m.items.filter((it) => m.inc(it, level)), download,
      onOmit: (ids) => { profile.blueprintOmit = ids; persist(); },
      onBudget: (include) => { profile.blueprintBudget = include; persist(); },
      onFormat: (format) => { profile.blueprintFormat = format; persist(); renderBlueprint(); } });
  }
  function renderAll() { renderProfile(); renderMap(); renderTools(); renderFwGrid(); renderStack(); renderBlueprint(); if (detail) renderDetail(); }
  function setLevel(i) { level = i; persist(); renderMap(); renderFwGrid(); renderStack(); renderBlueprint(); if (detail) renderDetail(); }
  $("lvl").addEventListener("input", (e) => { pauseLadderScroll(); showLadderPreview(+e.target.value); });
  $("showOut").addEventListener("change", (e) => { ui.showOut = e.target.checked; renderMap(); });
  $("showAllFw").addEventListener("change", (e) => { ui.showAllFw = e.target.checked; renderMap(); });

  // ── Glossary: explain jargon in place ───────────────────────
  const GLOSS = GLOSSARY.map((g) => {
    const words = [g.term, ...g.aka].sort((a, b) => b.length - a.length);
    const src = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    // Short acronyms match case-sensitively so "pia" in a word doesn't trigger PIA.
    const re = new RegExp(`(?<![A-Za-z0-9])(${src})(?![A-Za-z0-9])`, words.some((w) => w.length <= 4 && w === w.toUpperCase()) ? "g" : "gi");
    return { ...g, re };
  });
  function findTerms(text) {
    return GLOSS.filter((g) => { g.re.lastIndex = 0; return g.re.test(text); });
  }
  // Wrap the first occurrence of each term (once per panel) in an <abbr> with its definition.
  function annotate(text, seen) {
    const hits = [];
    GLOSS.forEach((g) => {
      if (seen.has(g.term)) return;
      g.re.lastIndex = 0;
      const mm = g.re.exec(text);
      if (mm) hits.push({ start: mm.index, end: mm.index + mm[0].length, g });
    });
    hits.sort((a, b) => a.start - b.start || b.end - a.end);
    let out = "", pos = 0;
    for (const h of hits) {
      if (h.start < pos || seen.has(h.g.term)) continue;
      seen.add(h.g.term);
      out += esc(text.slice(pos, h.start)) + `<abbr class="gl" tabindex="0" title="${esc(h.g.def)}">${esc(text.slice(h.start, h.end))}</abbr>`;
      pos = h.end;
    }
    return out + esc(text.slice(pos));
  }

  // Paragraphs separated by newlines; consecutive "- " lines become a list.
  function richText(text, seen) {
    let out = "", list = [];
    const flush = () => { if (list.length) { out += `<ul>${list.map((l) => `<li>${annotate(l, seen)}</li>`).join("")}</ul>`; list = []; } };
    for (const line of text.split("\n")) {
      if (line.startsWith("- ")) list.push(line.slice(2));
      else { flush(); if (line.trim()) out += `<p>${annotate(line, seen)}</p>`; }
    }
    flush();
    return out;
  }

  // ── Detail panels ───────────────────────────────────────────
  const drawer = $("drawer");
  function openDetail(ref) {
    if (!validRef(ref)) return;
    if (ref === detail && drawer.open) return;
    const depth = (history.state && history.state.scmDepth) || 0;
    detail = ref;
    history.pushState(ourState(depth + 1), "", hashStr());
    renderDetail();
  }
  function closeDetail() {
    const depth = (history.state && history.state.scmDepth) || 0;
    if (depth > 0) { history.go(-depth); return; } // popstate closes it
    detail = null;
    history.replaceState(ourState(0), "", hashStr());
    hideDrawer();
  }
  function hideDrawer() { if (drawer.open) drawer.close(); document.body.classList.remove("drawer-open"); }
  function renderDetail() {
    if (!detail || !profile) { hideDrawer(); return; }
    const [kind, id] = detail.split(":");
    const m = model();
    const html = kind === "item" ? itemDetail(ITEM[id], m) : kind === "tool" ? toolDetail(TOOL[id], m) : fwDetail(FW[id], m);
    $("drawerBody").innerHTML = html;
    if (!drawer.open) { drawer.showModal(); document.body.classList.add("drawer-open"); }
    $("drawerBody").scrollTop = 0;
    $("drawerBody").focus({ preventScroll: true });
  }
  const section = (title, body, cls = "") => (body ? `<section class="d-sec ${cls}"><h3>${title}</h3>${body}</section>` : "");

  function toolMini(t, m, note = "") {
    const fit = fits(t, m.tags);
    return `<button type="button" class="tmini" data-open="tool:${t.id}">${icon(t)}<span class="tmini-main"><strong>${esc(t.name)}</strong><small>${esc(t.desc)}</small>${note ? `<small class="tnote">${esc(note)}</small>` : ""}</span><span class="tmini-side"><span class="kind ${t.kind}">${esc(TOOL_KINDS[t.kind])}</span>${popBadge(t)}${fit ? "" : `<span class="nofit-tag">may not fit</span>`}</span></button>`;
  }
  // Group an item's tools: already in your stack, free & open source, established paid options.
  function toolGroups(tools, m) {
    const inStack = tools.filter((t) => (t.kind === "included" || t.kind === "cloud") && t.fits && fits(t, m.tags));
    const free = tools.filter((t) => FREE_KINDS.has(t.kind));
    const paid = tools.filter((t) => !inStack.includes(t) && !free.includes(t));
    const grp = (title, list) => (list.length ? `<h4 class="tgroup">${title}</h4>${list.map((t) => toolMini(t, m)).join("")}` : "");
    return grp("Already in your stack", inStack) + grp("Free and open source", free) + grp("Established paid options", paid.sort(byFit(m.tags)).sort((a, b) => fitRank(b, m.tags) - fitRank(a, m.tags) || WIDELY_USED.has(b.id) - WIDELY_USED.has(a.id)));
  }
  function itemRow(it, m) {
    const inc = m.inc(it, level), done = m.done.has(it.id);
    return `<li class="irow ${inc ? "in" : "out"}"><span class="mark">${done ? "●" : inc ? "✓" : "·"}</span>${lnk(`item:${it.id}`, esc(it.title))}<span class="tag lvl">0${it.level}</span></li>`;
  }

  function itemDetail(it, m) {
    const g = GUIDES[it.id] || {};
    const applicable = m.items.includes(it);
    const done = m.done.has(it.id), inc = m.inc(it, level);
    const seen = new Set();
    const status = done ? "Already in place" : !applicable ? "Not part of your map" : inc ? `Included at level 0${level}` : `Comes in at level 0${it.level}`;
    const reason = !applicable && it.when ? `Shown because you opened it, but it applies only when ${[].concat(it.when).map((w) => WHEN_LABEL[w] || w).join(" and ")}.` : "";

    const tools = (it.tools || []).map((tid) => TOOL[tid]).filter(Boolean).sort(byFit(m.tags));
    const fp = freePath(it, m.tags);
    const freeBox = (() => {
      if (g.free) return `<div class="callout ${fp.hasFree ? "good" : "warn"}"><b>${fp.hasFree ? "Free path" : "No fully free path"}</b><p>${annotate(g.free, seen)}</p></div>`;
      if (!tools.length) return `<div class="callout good"><b>Free path</b><p>No product needed: this is process work. ${g.templates?.length ? "Start from the templates below." : ""}</p></div>`;
      if (fp.free.length) return `<div class="callout good"><b>Free path</b><p>${fp.free.map((t) => lnk(`tool:${t.id}`, esc(t.name))).join(", ")} ${fp.free.length > 1 ? "are" : "is"} ${fp.free.every((t) => t.kind === "oss") ? "open source" : "free or already in your licence"}.</p></div>`;
      return `<div class="callout warn"><b>No free option listed</b><p>Every tool listed here costs money. If you know a good free or open-source option, please contribute it.</p></div>`;
    })();

    const counts = m.fws.filter((f) => (it.covers[f.id] || []).length || (f.includes && (it.covers[f.includes] || []).length) || (it.attests || []).includes(f.id))
      .sort((a, b) => b.goal - a.goal)
      .map((f) => {
        const ctrls = [...new Set([...(it.covers[f.id] || []), ...(f.includes ? it.covers[f.includes] || [] : [])])].map((c) => f.controls.find((x) => x.id === c)?.name).filter(Boolean);
        return `<li>${f.goal ? `<span class="goal">★</span>` : ""}${lnk(`fw:${f.id}`, esc(f.short))}<span class="muted"> · ${(it.attests || []).includes(f.id) ? "independent assurance" : esc(ctrls.join(", "))}</span></li>`;
      }).join("");

    const tpls = (g.templates || []).map((tid) => TEMPLATES[tid] && { id: tid, ...TEMPLATES[tid] }).filter(Boolean).map((t) => `
      <div class="tpl">
        <div class="tpl-head"><div><strong>${esc(t.name)}</strong><small>${esc(t.desc)}</small></div>
          <div class="tpl-actions"><button type="button" class="btn small ghost" data-copy-tpl="${t.id}">Copy</button><button type="button" class="btn small ghost" data-dl-tpl="${t.id}">Download ${esc(t.file.split(".").pop().toUpperCase())}</button></div></div>
        <details><summary>Preview</summary><pre>${esc(t.body)}</pre></details>
      </div>`).join("");

    const links = (g.links || []).map(([title, url]) => {
      const host = new URL(url).hostname.replace(/^www\./, "");
      return `<li><a href="${esc(url)}" target="_blank" rel="noopener">${favicon(host, host)}<span>${esc(title)}<small>${esc(host)}</small></span><span class="ext">↗</span></a></li>`;
    }).join("");

    const terms = findTerms([it.title, it.detail, it.decision, g.what, g.why, g.concepts, g.implementation, g.roles, g.options, ...(g.sections || []).map((s) => s.body), ...(g.steps || []), ...(g.missed || []), ...(g.faq || []).flat()].filter(Boolean).join(" \n "));
    const related = m.items.filter((x) => x.cat === it.cat && x.id !== it.id).sort((a, b) => Math.abs(a.level - it.level) - Math.abs(b.level - it.level)).slice(0, 6).sort((a, b) => a.level - b.level);

    return `
      <header class="d-head">
        <p class="eyebrow">${esc(it.cat)} · Level 0${it.level}${LEVELS[it.level].name !== it.cat ? ` · ${esc(LEVELS[it.level].name)}` : ""}</p>
        <h2>${esc(it.title)}</h2>
        <div class="d-tags"><span class="tag status ${done ? "done" : inc ? "in" : ""}">${esc(status)}</span><span class="tag cost">${esc(COSTS[it.cost].label)}</span><span class="tag">${esc(EFFORTS[it.effort].label)} of effort</span>${it.decision ? `<span class="tag dec">Leadership decision</span>` : ""}</div>
        ${reason ? `<p class="muted small">${esc(reason)}</p>` : ""}
        <div class="d-actions">
          <button type="button" class="btn small ${done ? "ghost" : ""}" data-mark="${it.id}">${done ? "Unmark as in place" : "✓ We already do this"}</button>
          ${!inc && applicable ? `<button type="button" class="btn small ghost" data-level="${it.level}">Slide to level 0${it.level}</button>` : ""}
          <button type="button" class="btn small ghost" data-copy-link>Copy link</button>
        </div>
      </header>
      <p class="d-lead">${annotate(g.what || it.detail, seen)}</p>
      ${g.what ? `<p class="muted">${annotate(it.detail, seen)}</p>` : ""}
      ${section("Why it matters", `${g.why ? `<p>${annotate(g.why, seen)}</p>` : ""}<div class="callout risk"><b>If you skip it</b><p>${esc(it.risk)}</p></div>`)}
      ${(g.sections || []).map((s) => section(esc(s.title), richText(s.body, seen))).join("")}
      ${g.scenario ? SCM.renderDeveloperScenario() : ""}
      ${section("How the concepts fit together", g.concepts ? richText(g.concepts, seen) : "")}
      ${section("Tools and services by job", g.implementation ? richText(g.implementation, seen) : "")}
      ${section("Match the workspace to the task", g.roles ? richText(g.roles, seen) : "")}
      ${section("Compare the delivery options", g.options ? richText(g.options, seen) : "")}
      ${section("Common questions", g.faq ? g.faq.map(([q, ans]) => `<details class="faq"><summary>${esc(q)}</summary>${richText(ans, seen)}</details>`).join("") : "")}
      ${section("Commonly missed", g.missed ? `<ul class="missed">${g.missed.map((x) => `<li>${annotate(x, seen)}</li>`).join("")}</ul>` : "", "missed-sec")}
      ${it.decision ? section("What leadership has to agree", `<div class="callout dec"><p>${esc(it.decision)}</p></div>`) : ""}
      ${section("How to do it", g.steps ? `<ol class="steps">${g.steps.map((s) => `<li>${annotate(s, seen)}</li>`).join("")}</ol>` : "")}
      ${section("You're done when", g.done ? `<ul class="checklist">${g.done.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : "")}
      ${section("Templates", tpls ? `${tpls}<p class="fine">Starting points, not legal advice. Replace [placeholders] and cut what doesn't apply.</p>` : "")}
      ${section("Tools that help", `${freeBox}${toolGroups(tools, m)}`)}
      ${section("Resources", links ? `<ul class="links">${links}</ul>` : "")}
      ${section("Counts toward", counts ? `<ul class="plain">${counts}</ul><p class="fine">Coarse mapping. Check the primary source for the exact requirement.</p>` : "")}
      ${section("Jargon explained", terms.length ? `<dl class="gloss">${terms.map((t) => `<dt>${esc(t.term)}</dt><dd>${esc(t.def)}</dd>`).join("")}</dl>` : "")}
      ${section(`More in ${esc(it.cat)}`, related.length ? `<ul class="plain">${related.map((x) => itemRow(x, m)).join("")}</ul>` : "")}
      <p class="fine edit">Spotted something wrong or out of date? The content for this page lives in <code>site/data/guides.js</code> under <code>${esc(it.id)}</code>.</p>`;
  }

  function toolDetail(t, m) {
    const fit = fits(t, m.tags);
    const a = ALTERNATIVES[t.id];
    const used = ITEMS.filter((it) => (it.tools || []).includes(t.id));
    const usedHere = used.filter((it) => m.items.includes(it));
    const similar = TOOLS.filter((x) => x.cat === t.cat && x.id !== t.id && !(a?.alts || []).includes(x.id)).sort(byFit(m.tags));
    const fitsTxt = !t.fits ? "Works with any stack." : fit ? "Fits your stack." : `Built for ${t.fits.map((f) => ({ m365: "Microsoft 365", google: "Google Workspace", mac: "macOS", windows: "Windows", linux: "Linux", aws: "AWS", gcp: "Google Cloud", azure: "Azure", builds: "teams that build software", mobile: "mobile apps", au: "Australia", uk: "the UK", us: "the US", onprem: "self-hosted servers" }[f] || f)).join(", ")}, which may not match your setup.`;

    let altBody;
    if (t.kind === "oss") {
      altBody = `<div class="callout good"><b>Open source</b><p>Free to use and inspect. You may need to host and maintain it yourself.${a?.note ? ` ${esc(a.note)}` : ""}</p></div>${a?.alts.length ? a.alts.map((x) => toolMini(TOOL[x], m)).join("") : ""}`;
    } else if (t.kind === "free" || t.kind === "guide") {
      altBody = `<div class="callout good"><b>Free</b><p>${a?.note ? esc(a.note) : "Free to use."}</p></div>`;
    } else if (a && a.alts.length) {
      altBody = `<p>${esc(a.note)}</p>${a.alts.map((x) => toolMini(TOOL[x], m)).join("")}`;
    } else if (a) {
      altBody = `<div class="callout ${t.kind === "included" ? "good" : "warn"}"><b>${t.kind === "included" ? "Already paid for, if you have the licence" : "No free equivalent"}</b><p>${esc(a.note)}</p></div>`;
    } else {
      altBody = `<div class="callout warn"><b>No free alternative listed yet</b><p>If you know one, please contribute it.</p></div>`;
    }

    return `
      <header class="d-head">
        <p class="eyebrow">${esc(t.cat)} · ${esc(TOOL_KINDS[t.kind])}</p>
        <div class="tool-title">${icon(t, "big")}<h2>${esc(t.name)}</h2></div>
        <div class="d-tags"><span class="kind ${t.kind}">${esc(TOOL_KINDS[t.kind])}</span>${popBadge(t)}<span class="tag ${fit ? "status in" : ""}">${fit ? "Fits your stack" : "Check fit"}</span></div>
        <div class="d-actions"><a class="btn small" href="${esc(t.url)}" target="_blank" rel="noopener">Visit ${esc(domainOf(t))} ↗</a>${t.kind !== "guide" ? `<button type="button" class="btn small ghost" data-add-stack="${t.id}">Add to implementation stack</button>` : ""}<button type="button" class="btn small ghost" data-copy-link>Copy link</button></div>
      </header>
      <p class="d-lead">${esc(t.desc)}</p>
      <p class="muted">${esc(fitsTxt)}</p>
      ${section(FREE_KINDS.has(t.kind) ? "Cost" : "Free and open-source alternatives", altBody)}
      ${section("Helps with", used.length ? `<ul class="plain">${(usedHere.length ? usedHere : used).sort((x, y) => x.level - y.level).map((it) => itemRow(it, m)).join("")}</ul>${usedHere.length && usedHere.length < used.length ? `<p class="fine">${used.length - usedHere.length} more item${used.length - usedHere.length > 1 ? "s" : ""} don't apply to your setup.</p>` : ""}` : `<p class="muted">A general reference rather than a tool for one work item.</p>`)}
      ${section(`Other ${esc(t.cat.toLowerCase())} options`, similar.length ? similar.slice(0, 6).map((x) => toolMini(x, m)).join("") : "")}
      <p class="fine edit">Listing isn't endorsement and nothing here is sponsored. Edit in <code>site/data/tools.js</code>.</p>`;
  }

  function fwDetail(f, m) {
    const lf = m.fws.find((x) => x.id === f.id);
    const goal = profile.goals.includes(f.id);
    let body;
    if (lf) {
      const s = lf.score(level);
      body = `
        <div class="d-cover"><div class="bar big" style="--c:${colorFor(s)}"><i class="now" style="width:${s * 100}%"></i></div><span>${statusLabel(s)} <b>${Math.round(s * 100)}%</b> at level 0${level}${lf.attested(level) ? ` · <span class="badge cert">Assurance work included</span>` : ""}</span></div>
        ${section("Controls and the work items behind them", lf.controls.map((c) => {
          const cs = lf.ctrlScore(c, level);
          return `<div class="d-ctrl ${c.na ? "na" : ""}"><div class="d-ctrl-head"><strong>${esc(c.name)}</strong>${c.na ? `<span class="muted">n/a for your setup</span>` : `<span class="mini" style="--c:${colorFor(cs)}"><i style="width:${Math.round(cs * 100)}%"></i></span><span class="muted">${c.mapped.filter((it) => m.inc(it, level)).length}/${c.mapped.length}</span>`}</div>${c.mapped.length ? `<ul class="plain">${c.mapped.sort((a, b) => a.level - b.level).map((it) => itemRow(it, m)).join("")}</ul>` : ""}</div>`;
        }).join(""))}
        ${lf.attesters.length ? section("Independent assurance", `<ul class="plain">${lf.attesters.map((it) => itemRow(it, m)).join("")}</ul>`) : ""}`;
    } else {
      body = `<div class="callout warn"><b>Not part of your map</b><p>This framework applies only when ${[].concat(f.when).map((w) => WHEN_LABEL[w] || w).join(" and ")}. Change your setup answers to include it.</p></div>`;
    }
    return `
      <header class="d-head">
        <p class="eyebrow">${esc(f.publisher)} · ${esc(f.region)}</p>
        <h2>${esc(f.name)}</h2>
        <div class="d-tags"><span class="tag">${esc(f.version)}</span>${goal ? `<span class="tag goaltag">★ Goal</span>` : ""}</div>
        <div class="d-actions"><a class="btn small" href="${esc(f.source)}" target="_blank" rel="noopener">Read the primary source ↗</a>${lf ? `<button type="button" class="btn small ghost" data-goal="${f.id}">${goal ? "Remove from goals" : "☆ Add to goals"}</button>` : ""}<button type="button" class="btn small ghost" data-copy-link>Copy link</button></div>
      </header>
      <p class="d-lead">${esc(f.about || "")}</p>
      ${f.note ? `<p class="muted">${esc(f.note)}</p>` : ""}
      ${body}
      ${section("How this is modelled", `<p>Each control group is mapped onto work items. Coverage is the share of mapped items you've included, averaged across groups that apply to you. It's an estimate to guide decisions, not an assessment. The full requirements are in the primary source.</p>`)}
      <p class="fine edit">Edit in <code>site/data/frameworks.js</code> and <code>site/data/items.js</code>.</p>`;
  }

  // Drawer interactions
  drawer.addEventListener("cancel", (e) => { e.preventDefault(); closeDetail(); });
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) { closeDetail(); return; }
    const t = e.target;
    if (t.closest("[data-close]")) { closeDetail(); return; }
    const mark = t.closest("[data-mark]"); if (mark) { toggleDone(mark.dataset.mark); toast(profile.done.includes(mark.dataset.mark) ? "Marked as already in place" : "Unmarked"); return; }
    const lv = t.closest("[data-level]"); if (lv) { setLevel(+lv.dataset.level); toast(`Moved to level 0${lv.dataset.level}`); return; }
    const goal = t.closest("[data-goal]"); if (goal) { toggleGoal(goal.dataset.goal); return; }
    if (t.closest("[data-copy-link]")) { copy(shareUrl(detail), "Link to this page copied"); return; }
    const ct = t.closest("[data-copy-tpl]"); if (ct) { copy(TEMPLATES[ct.dataset.copyTpl].body, "Template copied"); return; }
    const dt = t.closest("[data-dl-tpl]"); if (dt) { const tp = TEMPLATES[dt.dataset.dlTpl]; download(tp.body, tp.file); }
  });

  // Anything with data-open opens a detail panel.
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open]");
    if (!t) return;
    e.preventDefault();
    openDetail(t.dataset.open);
  });
  // In-page nav without clobbering the state in the URL hash.
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-scroll]");
    if (!a) return;
    e.preventDefault();
    $(a.dataset.scroll)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  });

  // ── Wizard ──────────────────────────────────────────────────
  let draft = null, step = 0;
  const dlg = $("wizard");
  function openWizard() {
    if (drawer.open) hideDrawer();
    draft = JSON.parse(JSON.stringify(isExample ? BLANK : (profile || BLANK)));
    step = 0; renderWizard(); dlg.showModal();
  }
  function suggestedGoals(p) {
    const g = new Set(DEFAULT_GOALS[p.region] || DEFAULT_GOALS.other);
    if (p.size === "solo" || p.size === "small") g.delete("iso");
    if (P.builds(p)) BUILDER_GOALS.forEach((x) => g.add(x));
    if ((p.region === "eu" || p.region === "uk") && p.data.length) g.add("gdpr");
    return FRAMEWORKS.filter((f) => g.has(f.id) && ok(f.when, p)).map((f) => f.id);
  }
  function renderWizard() {
    const S = STEPS[step];
    $("wizStep").textContent = `Step ${step + 1} of ${STEPS.length}`;
    $("wizTitle").textContent = S.title;
    $("wizSub").textContent = S.sub;
    $("wizDots").innerHTML = STEPS.map((_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("");
    $("wizBack").disabled = step === 0;
    $("wizNext").textContent = step === STEPS.length - 1 ? "Show my map" : "Next";
    let html = "";
    if (S.fields) {
      html = S.fields.map((k) => {
        const q = Q[k];
        const opts = q.opts.map(([v, l]) => {
          const on = q.multi ? draft[k].includes(v) : draft[k] === v;
          return `<button type="button" class="opt" data-k="${k}" data-v="${v}" aria-pressed="${on}">${esc(l)}</button>`;
        }).join("");
        return `<div class="q">${esc(q.label)}${q.hint ? `<small>${esc(q.hint)}</small>` : ""}</div><div class="opts" role="group" aria-label="${esc(q.label)}">${opts}</div>`;
      }).join("");
    } else if (S.baseline) {
      const qs = BASELINE.filter((b) => ok(b.when, draft));
      html = `<div class="checks">${qs.map((b) => `<button type="button" class="opt" data-bdone="${b.id}" aria-pressed="${draft.done.includes(b.id)}">${esc(b.q)}</button>`).join("")}</div>`;
    } else if (S.goals) {
      if (!draft._goalsTouched && !draft.goals.length) draft.goals = suggestedGoals(draft);
      const avail = FRAMEWORKS.filter((f) => ok(f.when, draft));
      html = `<div class="checks">${avail.map((f) => `<button type="button" class="opt" data-bgoal="${f.id}" aria-pressed="${draft.goals.includes(f.id)}"><span>${esc(f.name)}<small>${esc(f.publisher)} · ${esc(f.region)}</small></span></button>`).join("")}</div>`;
    }
    $("wizBody").innerHTML = html;
  }
  $("wizBody").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.k) {
      const k = b.dataset.k, v = b.dataset.v;
      if (Q[k].multi) draft[k] = draft[k].includes(v) ? draft[k].filter((x) => x !== v) : [...draft[k], v];
      else draft[k] = v;
      if (["region", "builds", "size"].includes(k)) { draft.goals = []; draft._goalsTouched = false; }
    } else if (b.dataset.bdone) {
      const id = b.dataset.bdone;
      draft.done = draft.done.includes(id) ? draft.done.filter((x) => x !== id) : [...draft.done, id];
    } else if (b.dataset.bgoal) {
      const id = b.dataset.bgoal;
      draft._goalsTouched = true;
      draft.goals = draft.goals.includes(id) ? draft.goals.filter((x) => x !== id) : [...draft.goals, id];
    }
    renderWizard();
  });
  $("wizNext").addEventListener("click", () => {
    if (step < STEPS.length - 1) { step++; renderWizard(); return; }
    isExample = false;
    profile = sanitise(draft);
    dlg.close(); persist(); renderAll();
    $("map").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  });
  $("wizBack").addEventListener("click", () => { if (step > 0) { step--; renderWizard(); } });
  $("wizExample").addEventListener("click", () => { isExample = true; profile = sanitise(EXAMPLE); level = 2; dlg.close(); persist(); renderAll(); toast("Loaded an example: a 15-person Australian dev agency"); });
  dlg.addEventListener("cancel", (e) => { if (!profile) { e.preventDefault(); } });
  $("editSetup").addEventListener("click", openWizard);
  $("editSetup2").addEventListener("click", openWizard);
  $("startSetup").addEventListener("click", openWizard);
  $("tailorMap").addEventListener("click", openWizard);
  $("wizClose").addEventListener("click", () => dlg.close());

  // ── Share & export ──────────────────────────────────────────
  let toastTimer;
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { prompt("Copy this:", text); }
  }
  function download(text, name, type = "text/plain") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $("share").addEventListener("click", () => copy(shareUrl(), "Share link copied. It includes your setup, stack and budget inputs."));

  function rowsForExport() {
    const m = model();
    return m.items.filter((it) => m.inc(it, level)).sort((a, b) => a.level - b.level).map((it) => ({
      it, done: m.done.has(it.id),
      fws: [...new Set([...Object.keys(it.covers), ...(it.attests || [])])].filter((f) => profile.goals.includes(f)).map((f) => FW[f].short),
      tools: (it.tools || []).map((t) => TOOL[t]).filter((t) => t && fits(t, m.tags)).map((t) => t.name),
    }));
  }
  $("exportMd").addEventListener("click", () => {
    const L = LEVELS[level];
    const m = model();
    const open = m.items.filter((it) => !m.inc(it, level)).sort((a, b) => a.level - b.level);
    const lines = [
      `# Security commitment: level 0${level}, ${L.name}`, "", `${$("profileSummary").textContent}`, "", `Map: ${shareUrl()}`, "",
      "## Decisions", ...rowsForExport().filter((r) => r.it.decision).map((r) => `- ${r.it.decision}`), "",
      "## Work items",
      ...rowsForExport().map((r) => {
        const g = GUIDES[r.it.id] || {};
        return [`- [${r.done ? "x" : " "}] **${r.it.title}** (0${r.it.level} · ${COSTS[r.it.cost].label} · ${EFFORTS[r.it.effort].label}${r.it.decision ? " · decision" : ""})  `,
          `  ${r.it.detail}  `,
          ...(g.steps ? g.steps.map((s, i) => `  ${i + 1}. ${s}`) : []),
          r.tools.length ? `  Tools: ${r.tools.join(", ")}  ` : "",
          r.fws.length ? `  Frameworks: ${r.fws.join(", ")}  ` : "",
          `  Details: ${shareUrl(`item:${r.it.id}`)}`].filter(Boolean).join("\n");
      }),
      "", "## Risks we are accepting at this level", ...open.map((it) => `- ${it.risk}`), "",
      "_Self-reported, not an assessment. Generated by Security Commitment Map._",
    ];
    copy(lines.join("\n"), "Markdown copied. Paste it into an issue, doc or board pack.");
  });
  $("exportCsv").addEventListener("click", () => {
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    const rows = [["Level", "Category", "Title", "Detail", "Decision", "Cost", "Effort", "Status", "Frameworks", "Tools", "Risk if skipped", "Steps", "Link"]]
      .concat(rowsForExport().map((r) => [`0${r.it.level}`, r.it.cat, r.it.title, r.it.detail, r.it.decision || "", COSTS[r.it.cost].label, EFFORTS[r.it.effort].label, r.done ? "Done" : "To do", r.fws.join("; "), r.tools.join("; "), r.it.risk, (GUIDES[r.it.id]?.steps || []).map((s, i) => `${i + 1}. ${s}`).join("\n"), shareUrl(`item:${r.it.id}`)]));
    download(rows.map((r) => r.map(q).join(",")).join("\n"), `security-commitment-level-0${level}.csv`, "text/csv");
  });
  $("print").addEventListener("click", () => window.print());

  // ── Boot ────────────────────────────────────────────────────
  $("dataStats").textContent = `${FRAMEWORKS.length} frameworks · ${ITEMS.length} work items · ${Object.keys(TEMPLATES).length} templates · ${TOOLS.length} tools and guides`;
  const fromHash = readHash();
  let stored = null;
  try { stored = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch { /* ignore */ }
  isExample = fromHash.profile ? fromHash.example : !!stored?.example;
  profile = fromHash.profile || (stored && stored.profile ? sanitise(stored.profile) : null);
  level = fromHash.level ?? (stored && Number.isInteger(stored.level) ? stored.level : 2);
  detail = fromHash.detail;
  if (profile) { persist(); renderAll(); }
  else { detail = null; isExample = true; profile = sanitise(EXAMPLE); history.replaceState(ourState(0), "", location.href); renderAll(); }

  // Back/forward only moves between detail panels; older history entries carry stale answers,
  // so keep the in-memory profile and level and rewrite the entry to match.
  window.addEventListener("popstate", (e) => {
    if (!profile || !(e.state && e.state.scm)) return; // not ours: a pasted link, handled by hashchange
    detail = readHash().detail;
    persist();
    detail ? renderDetail() : hideDrawer();
  });
  // A pasted share link (manual hash edit) does replace the answers.
  window.addEventListener("hashchange", () => {
    const h = readHash();
    if (history.state && history.state.scm) return; // our own navigation, handled by popstate
    if (!h.profile || hashStr(h.detail) === location.hash) return;
    profile = h.profile;
    isExample = h.example;
    if (h.level !== undefined) level = h.level;
    detail = h.detail;
    persist(); renderAll();
    if (!detail) hideDrawer();
  });
})();
