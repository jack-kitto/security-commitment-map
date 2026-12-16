# Security Commitment Map

## Product

An open-source tool that shows what each level of security commitment takes.

Security framed as a leadership choice with visible trade-offs, not a checklist: one screen, a slider, cumulative levels, a visible diff between steps, honest "risks still open".

## Rules

- **Accuracy.** Framework content comes from primary sources; every framework carries `source` and `version`. Mappings are coarse and labelled as such.
- **No invented prices.** Relative cost tags only.
- **Not advice or an assessment.** Keep the self-reported disclaimer visible.
- **No sponsored placements.** Tools are listed because a work item needs them.
- **Free path first.** Every paid tool needs an `ALTERNATIVES` entry: free/OSS alternatives, or a note explaining why there's none (audits, insurance, hardware).
- Every work item needs a guide in `guides.js`; resource links must be primary sources or well-known guides, and must resolve.
- **Relevant to everyone, not one company.** Every item must apply broadly to its target profiles (use `when` to gate it otherwise). For items people think are obvious, the value is in `missed`: the specific gaps most teams actually have.
- **Templates only for real artifacts** you'd otherwise write from scratch (plans, policies, registers, exact file formats). Never a template that restates the guide's steps.
- Answer the questions a non-expert would ask in `faq` (e.g. why the paid option, and what the free workarounds cost you).
- Run `node scripts/check.mjs` after any data change.

## Shape

- Static, no build: `site/index.html`, `site/styles.css`, `site/app.js`, data in `site/data/*.js`. Detail panels are hash-routed (`&d=item:<id>`, `tool:<id>`, `fw:<id>`) (classic scripts on `window.SCM` so it also works from `file://`).
- Everything on the map (decisions, costs, risks, coverage, deltas) is derived from `ITEMS`; don't hardcode per-level framework status.
- State lives in `localStorage` and the URL hash. No backend.

## Not yet

Ticket export (Linear/Jira/GitHub), saved maps, progress over time, MSP white-labelling, maintained price tables. Build only when validated.
