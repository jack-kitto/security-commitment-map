# Security Commitment Map

## Product

An open-source tool that shows what each level of security commitment takes.

Security framed as a leadership choice with visible trade-offs, not a checklist: one screen, a slider, cumulative levels, a visible diff between steps, honest "risks still open".

## Rules

- **Accuracy.** Framework content comes from primary sources; every framework carries `source` and `version`. Mappings are coarse and labelled as such.
- **Scope access before device controls.** Classify what a role can read or change, including source integrity, CI, release and identity authority. Limited low-risk BYOD can have lighter controls; do not imply every developer or personal device universally requires MDM/EDR. Framework and contractual scope still apply.
- **Cloud is not a BYOD escape hatch.** Never present cloud workspaces as a substitute for the connecting device controls. Keep device ownership, physical-device security, application hosting and dedicated admin hardware distinct. ASD's dedicated-workstation flexibility does not exempt unmanaged personal clients.
- **Outcomes before products.** Separate security requirements from implementation examples. Give viable alternatives and their limits. Do not require a subscription, product, certification or fixed cadence unless the target requirement does. Carry the same distinction into setup questions, completion criteria, templates and cost tags.
- **No invented prices.** Work items use relative tags. The stack builder may use dated, linked primary-source prices with explicit currency, plan, unit and commitment terms. Unpriced products and operating costs remain unknown until the user enters a budget. Never treat product selection as completed controls.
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

Ticket export (Linear/Jira/GitHub), saved maps, progress over time, MSP white-labelling, automatic price feeds. Build only when validated.
