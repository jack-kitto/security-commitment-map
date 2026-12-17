// Local-only document bundles. ZIP uses the standard uncompressed format; no dependency or server.
(() => {
  const { TEMPLATES, GUIDES, FRAMEWORKS, LEVELS } = SCM;
  const encoder = new TextEncoder();
  const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc32 = (bytes) => {
    let crc = 0xffffffff;
    for (const b of bytes) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  };
  const u16 = (v, n, x) => v.setUint16(n, x, true);
  const u32 = (v, n, x) => v.setUint32(n, x, true);
  function zip(files) {
    const local = [], central = [];
    const now = new Date();
    const date = ((Math.max(1980, Math.min(2107, now.getFullYear())) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
    let offset = 0, centralSize = 0;
    for (const { name, text } of files) {
      if (!name || name.includes('..') || name.startsWith('/') || name.includes('\\')) throw new Error('Invalid blueprint file name');
      const path = encoder.encode(name), data = encoder.encode(text), crc = crc32(data);
      const h = new Uint8Array(30 + path.length), v = new DataView(h.buffer);
      u32(v, 0, 0x04034b50); u16(v, 4, 20); u16(v, 6, 0x800); u16(v, 10, time); u16(v, 12, date);
      u32(v, 14, crc); u32(v, 18, data.length); u32(v, 22, data.length); u16(v, 26, path.length); h.set(path, 30);
      const c = new Uint8Array(46 + path.length), cv = new DataView(c.buffer);
      u32(cv, 0, 0x02014b50); u16(cv, 4, 20); u16(cv, 6, 20); u16(cv, 8, 0x800); u16(cv, 12, time); u16(cv, 14, date);
      u32(cv, 16, crc); u32(cv, 20, data.length); u32(cv, 24, data.length); u16(cv, 28, path.length); u32(cv, 42, offset); c.set(path, 46);
      local.push(h, data); central.push(c); offset += h.length + data.length; centralSize += c.length;
    }
    const end = new Uint8Array(22), ev = new DataView(end.buffer);
    u32(ev, 0, 0x06054b50); u16(ev, 8, files.length); u16(ev, 10, files.length); u32(ev, 12, centralSize); u32(ev, 16, offset);
    const output = new Uint8Array(offset + centralSize + end.length);
    let cursor = 0;
    for (const part of [...local, ...central, end]) { output.set(part, cursor); cursor += part.length; }
    return output;
  }
  function documents(items) {
    const result = new Map();
    for (const it of [...items].sort((a, b) => a.level - b.level)) for (const id of GUIDES[it.id]?.templates || []) {
      if (!result.has(id)) result.set(id, { id, ...TEMPLATES[id], items: [] });
      result.get(id).items.push(it);
    }
    return [...result.values()];
  }
  const AREAS = ['Governance', 'Data & privacy', 'Identity & access', 'Devices', 'Network & email', 'Code & pipeline', 'Operations', 'People'];
  // Filled in once per leaver, supplier, test or decision: kept as copyable templates in an appendix, not as policy text.
  const FORMS = new Set(['offboarding-checklist', 'onboarding-checklist', 'vendor-review', 'restore-test-log', 'tabletop-scenarios', 'scorecard', 'threat-model', 'privacy-impact-assessment', 'pentest-scope', 'decision-record', 'insurance-readiness']);
  const shift = (md) => md.replace(/^(#{1,4}) /gm, '##$1 ');
  // One security-plan.md: policies and procedures inline by area, registers stay as CSVs with a summary table.
  function planDocument({ docs, level, targets, plan, sources, includeStack }) {
    const byArea = new Map(AREAS.map((a) => [a, []]));
    for (const d of docs) { const a = d.items[0].cat; if (!byArea.has(a)) byArea.set(a, []); byArea.get(a).push(d); }
    const areas = [...byArea].filter(([, ds]) => ds.length);
    const cell = (x) => String(x).replace(/\|/g, '\\|').replace(/\n/g, ' ');
    const section = ([area, ds]) => {
      const registers = ds.filter((d) => d.file.endsWith('.csv')), forms = ds.filter((d) => FORMS.has(d.id));
      const inline = ds.filter((d) => !d.file.endsWith('.csv') && !FORMS.has(d.id));
      return [`## ${area}`, '',
        ...(registers.length ? ['### Records we keep', '', '| Register | What it is for | Owner | Review | File | Columns |', '|---|---|---|---|---|---|',
          ...registers.map((d) => `| ${cell(d.name)} | ${cell(d.desc)} | [name] | [frequency] | [registers/${d.file}](registers/${d.file}) | ${cell(d.body.split('\n')[0].split(',').join(', '))} |`), ''] : []),
        ...inline.flatMap((d) => d.file.endsWith('.md')
          ? [/^# /.test(d.body) ? '' : `### ${d.name}\n`, shift(d.body).trim(), '']
          : [`### ${d.name}`, '', d.desc, '', `File to publish: \`${d.file}\``, '', '```', d.body.trim(), '```', '']),
        ...(forms.length ? [`Record templates for this area (Appendix A): ${forms.map((d) => d.name).join('; ')}.`, ''] : []),
        `*Supports: ${[...new Set(ds.flatMap((d) => d.items.map((it) => it.title)))].join('; ')}.*`, ''].join('\n');
    };
    return ['# Security plan · [Company]', '',
      '| Owner | Approved by | Approved on | Next review |', '|---|---|---|---|', '| [security owner] | [leadership] | [date] | [date] |', '',
      '## Overview', '', `Scope: commitment level 0${level} · ${LEVELS[level].name}, plus applicable work already marked in place.`, '',
      `Framework goals: ${targets.map((f) => `${f.short} (${f.version})`).join('; ') || 'none selected'}.`, '',
      'This document holds our security policies and procedures. Registers and logs change often, so they live as spreadsheets in `registers/`; each area lists the ones it relies on. Replace [placeholders], delete what does not apply, and have owners approve the rules they are accountable for.', '',
      '## Contents', '', ...areas.map(([a]) => `- ${a}`), '- Appendix A: Record templates', '- Appendix B: Implementation checklist', '- Appendix C: Primary sources', ...(includeStack ? ['- Appendix D: Stack and budget (stack-and-budget.md)'] : []), '',
      ...areas.map(section),
      '## Appendix A: Record templates', '', 'Copy the relevant template each time you onboard or offboard someone, review a supplier, test a restore, run an exercise or record a decision. Keep completed records with your evidence.', '',
      ...docs.filter((d) => FORMS.has(d.id)).flatMap((d) => [shift(d.body).trim(), '']),
      '## Appendix B: Implementation checklist', '', plan.replace(/^# .*\n\n/, '').replace(/^## /gm, '### '), '',
      '## Appendix C: Primary sources', '', sources, ''].join('\n');
  }
  function files({ items, level, done = [], goals = [], omitted = [], includeStack = true, stackText = '', format = 'plan' }) {
    const docs = documents(items).filter((d) => !omitted.includes(d.id));
    const combined = format === 'plan';
    const where = (t) => !combined ? `documents/${t.file}` : t.file.endsWith('.csv') ? `registers/${t.file}` : `security-plan.md${FORMS.has(t.id) ? ', Appendix A' : ''}, ${t.name}`;
    const complete = new Set(done), targets = FRAMEWORKS.filter((f) => goals.includes(f.id));
    const sourceMap = new Map();
    for (const it of items) for (const [title, url] of GUIDES[it.id]?.links || []) sourceMap.set(url, title);
    for (const f of targets) sourceMap.set(f.source, `${f.name} · ${f.version}`);
    const inventory = docs.map((d) => `- ${where(d)}: ${d.name}. Helps with: ${d.items.map((it) => it.title).join('; ')}.`);
    const readme = [
      '# Your security setup blueprint', '', `Scope: commitment level 0${level} · ${LEVELS[level].name}, plus applicable work already marked in place.`,
      `Framework goals: ${targets.map((f) => `${f.short} (${f.version})`).join('; ') || 'No goals selected'}.`,
      `Included work items: ${items.length}. Selected starter documents: ${docs.length}.`, '',
      '## Start here',
      ...(combined ? ['1. Open security-plan.md. It holds every selected policy and procedure by area, a summary of the registers each area relies on, record templates (Appendix A) and the implementation checklist (Appendix B). Assign owners, dates and evidence to the work.',
        '2. Start with the information inventory, classification and role-access decisions where included. Use those decisions to scope devices, products and production access.',
        '3. Import the CSVs in registers/ into your spreadsheet or tool. Replace [placeholders], remove illustrative rows and example deadlines, and merge into existing approved documents rather than creating duplicates.']
      : ['1. Review implementation-plan.md. Assign owners, dates and evidence to the work; the checklist includes technical tasks as well as documentation.',
        '2. Start with the information inventory, classification and role-access decisions where included. Use those decisions to scope devices, products and production access.',
        '3. Adapt the files in documents/. Replace [placeholders], remove illustrative rows and example deadlines, and merge into existing approved documents rather than creating duplicates.']),
      '4. Have owners approve the actual rules. Get qualified review of legal, privacy, employment and contractual content where appropriate.',
      '5. Implement and test the controls, retain evidence and set review dates. Possessing these files is not the same as operating the controls.', '',
      '## What is included', ...inventory,
      ...(includeStack && stackText ? ['', 'stack-and-budget.md contains the selected stack recalculated for this blueprint’s included work. Quantities and operating budgets remain your inputs; review their allocation to this scope. Unknown costs remain excluded from partial subtotals.'] : []), '',
      '## Limits and handling',
      'These are suggested starting documents associated with this plan, not a complete list of every document a law, contract or assessment may require. Deselected documents may already exist or may still need work.',
      'Framework mappings are coarse. No certification, compliance or effective implementation is established by downloading the pack.',
      'Templates contain illustrative examples and placeholders. Do not store live passwords, keys or customer records in the registers.',
      'The pack is generated in your browser. If included, stack budgets can contain commercially sensitive quotes; store and share the pack appropriately.',
      'The archive deliberately omits the encoded map share link and raw saved profile. It contains no completed document content from your local files.',
    ].join('\n');
    const plan = ['# Implementation plan', '', `Commitment level 0${level} · ${LEVELS[level].name}`, '',
      ...[...items].sort((a, b) => a.level - b.level).map((it) => {
        const g = GUIDES[it.id];
        return [`## ${complete.has(it.id) ? '[x]' : '[ ]'} ${it.title}`, `Level 0${it.level} · ${it.cat}`, it.detail,
          'Owner: [name] | Target / next review: [date] | Evidence: [link or record]',
          ...(g.steps || []).map((step, i) => `${i + 1}. ${step}`),
          'Verify:', ...(g.done || []).map((d) => `- [ ] ${d}`),
          ...(g.templates?.length ? [`Suggested documents: ${g.templates.map((id) => `${TEMPLATES[id].name}${omitted.includes(id) ? ' (not included in this download)' : ` (${where(TEMPLATES[id])})`}`).join('; ')}`] : []),
          ''].join('\n');
      }), '', 'Checked headings reflect the map’s self-reported status; verification checkboxes still require evidence.'].join('\n');
    const sources = 'Verify current requirements before adopting the blueprint.\n\n' + [...sourceMap].map(([url, title]) => `- [${title}](${url})`).join('\n');
    const stack = includeStack && stackText ? [{ name: 'stack-and-budget.md', text: stackText }] : [];
    if (combined) return [{ name: 'README.md', text: readme },
      { name: 'security-plan.md', text: planDocument({ docs, level, targets, plan, sources, includeStack: !!stack.length }) },
      ...docs.filter((d) => d.file.endsWith('.csv')).map((d) => ({ name: `registers/${d.file}`, text: d.body })), ...stack];
    return [{ name: 'README.md', text: readme }, { name: 'implementation-plan.md', text: plan },
      { name: 'primary-sources.md', text: '# Primary sources and reference guides\n\n' + sources },
      ...docs.map((d) => ({ name: `documents/${d.file}`, text: d.body })), ...stack];
  }
  SCM.Blueprint = { documents, files, zip, crc32 };
})();
