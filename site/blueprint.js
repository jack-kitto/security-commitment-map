(() => {
  const root = document.getElementById('blueprintBuilder');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let ctx, includeStack = true;
  function render(context) {
    ctx = context;
    includeStack = ctx.profile.blueprintBudget !== false;
    const format = ctx.profile.blueprintFormat === 'files' ? 'files' : 'plan';
    const docs = SCM.Blueprint.documents(ctx.items), omitted = new Set(ctx.profile.blueprintOmit || []);
    const chosen = docs.filter((d) => !omitted.has(d.id));
    // ponytail: grouped by work item so people find documents under the task names they know; shared docs repeat, checkboxes stay in sync via re-render
    const groups = [...ctx.items].sort((a, b) => a.level - b.level).map((item) => ({ item, docs: docs.filter((d) => d.items.includes(item)) })).filter((g) => g.docs.length);
    const expanded = root.querySelector('details')?.open;
    root.innerHTML = `<div class="blueprint-intro"><div><h2>Take the plan with you.</h2><p>Download a blueprint for level 0${ctx.level}: an implementation checklist, the suggested document templates and primary-source links. Choose which starter documents to include.</p><p class="fine">This follows your chosen map level and applicable work already marked in place. It is a starter pack, not proof of compliance or a complete list of every required document.</p></div><div class="blueprint-download"><p role="status"><strong>${chosen.length} documents</strong> selected · ${ctx.items.length} work items</p><button type="button" class="btn" data-blueprint-download>Download blueprint ZIP</button><fieldset class="blueprint-format"><legend>Format</legend><label><input type="radio" name="blueprint-format" value="plan"${format === 'plan' ? ' checked' : ''}><span>One security plan <small>security-plan.md with policies by area and record templates, plus registers as spreadsheets</small></span></label><label><input type="radio" name="blueprint-format" value="files"${format === 'files' ? ' checked' : ''}><span>Separate files <small>One file per document, plus the checklist and sources</small></span></label></fieldset><label><input type="checkbox" data-blueprint-stack${includeStack ? ' checked' : ''}> Include stack and budget</label><p class="fine">Generated locally. No upload or account required. Included budgets may contain your quotes.</p></div></div><details id="blueprint-documents"${expanded ? ' open' : ''}><summary>Review documents by work item (${chosen.length} of ${docs.length} selected)</summary><div class="blueprint-selection"><button type="button" class="lnk" data-blueprint-select="all">Select all suggested documents</button><button type="button" class="lnk" data-blueprint-select="none">Deselect documents</button></div><div class="blueprint-list">${groups.map(({ item, docs: own }) => `<section class="blueprint-group"><h3>${esc(item.title)} <small>Level 0${item.level} · ${esc(item.cat)}</small></h3>${own.map((d) => `<label class="blueprint-document"><input type="checkbox" data-blueprint-document="${d.id}"${omitted.has(d.id) ? '' : ' checked'}><span><strong>${esc(d.name)}</strong><span>${esc(d.desc)}</span><small>${format === 'files' ? 'documents/' : d.file.endsWith('.csv') ? 'registers/' : 'security-plan.md · '}${esc(format === 'plan' && !d.file.endsWith('.csv') ? 'policy section' : d.file)}${d.items.length > 1 ? ` · also used by ${d.items.length - 1} other work item${d.items.length > 2 ? 's' : ''}` : ''}</small></span></label>`).join('')}</section>`).join('') || '<p>No work in this scope. The ZIP still contains the implementation plan and sources.</p>'}</div></details><p class="fine">Already have a document? Deselect it and update your existing version. Replace placeholders and example values, assign owners and obtain approval. The templates are editable Markdown and CSV files; downloading them does not complete the work.</p>`;
  }
  root.addEventListener('change', (e) => {
    if (e.target.name === 'blueprint-format') { ctx.onFormat(e.target.value); return; }
    if (e.target.matches('[data-blueprint-stack]')) { includeStack = e.target.checked; ctx.onBudget(includeStack); return; }
    const id = e.target.dataset.blueprintDocument;
    if (!id) return;
    const omit = new Set(ctx.profile.blueprintOmit || []);
    e.target.checked ? omit.delete(id) : omit.add(id);
    ctx.onOmit([...omit]); render(ctx);
    root.querySelector(`[data-blueprint-document="${id}"]`)?.focus({ preventScroll: true });
  });
  root.addEventListener('click', (e) => {
    const action = e.target.closest('[data-blueprint-select]');
    if (action) {
      const scope = SCM.Blueprint.documents(ctx.items).map((d) => d.id);
      const omit = new Set(ctx.profile.blueprintOmit || []);
      for (const id of scope) action.dataset.blueprintSelect === 'all' ? omit.delete(id) : omit.add(id);
      ctx.onOmit([...omit]); render(ctx);
    }
    if (e.target.closest('[data-blueprint-download]')) {
      const files = SCM.Blueprint.files({ items: ctx.items, level: ctx.level, done: ctx.profile.done, goals: ctx.profile.goals, omitted: ctx.profile.blueprintOmit || [], includeStack, format: ctx.profile.blueprintFormat === 'files' ? 'files' : 'plan', stackText: includeStack ? SCM.stackDocument({ items: ctx.items, scopeLabel: `Blueprint level 0${ctx.level}, including applicable work already marked in place` }) : '' });
      ctx.download(SCM.Blueprint.zip(files), `security-blueprint-level-0${ctx.level}.zip`, 'application/zip');
    }
  });
  SCM.renderBlueprint = render;
})();
