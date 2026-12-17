# Security Commitment Map

A free, open-source static site that shows what each level of security commitment **costs, requires, unlocks and leaves exposed**, tailored to your stack.

Explore the labelled example, or answer five short questions (size, location, stack, what you build and hold, what you already do), then slide through seven cumulative levels:

| Level | | What it asks of you |
|---|---|---|
| 00 | Today | What you already have |
| 01 | Hygiene | Baseline fixes using existing tools where possible |
| 02 | Process & ownership | Leadership decisions, little spend |
| 03 | Identity & access | Enforced access rules, controlled credentials and reliable revocation |
| 04 | Devices & workspaces | Enforced controls for physical and hosted workspaces, matched to task and access |
| 05 | Assurance | Phishing-resistant MFA, logging, a management system |
| 06 | Certification & independent testing | Outsiders verify earlier levels: certifications, assessments, pentests. No new technical controls |

For each level you see the decisions leadership must make, relative costs, the risks still open, framework coverage (Essential Eight ML1/ML2, Cyber Essentials, CIS IG1, NIST CSF 2.0, ISO 27001, SOC 2, Privacy Act, GDPR, NIST SSDF, OWASP ASVS/MASVS, SLSA), and the work items with tools that help. Everything is clickable: work items, decisions, risks, costs and frameworks open a detail panel with a plain-English explanation, step-by-step guide, templates to copy or download, primary-source resources and jargon explained. Tools show free and open-source alternatives, or say honestly when there isn't one. Every panel has its own shareable link.

It's a map, not an assessment. Status is self-reported, coverage comes from a coarse mapping, and work-item costs use relative tags. The stack builder adds sourced prices and editable estimates.

## Information and access

Start with **Company and client information inventory**, **Classify information and define handling rules**, and **Define access by role, data and action**. The map distinguishes ownership, personal-information status, confidentiality and the impact of unauthorised changes or outages. Example classification labels come with handling-policy and role-access templates.

Software teams also get **Scoped, read-only production debugging**: redacted diagnostics first, with explicit record/field boundaries, export controls, audit and time limits for exceptional production reads. Read-only permissions do not make sensitive data safe to disclose.

## Implementation stacks

Use **Build a stack** to start with a Microsoft-led, Google-led or self-hosted example, swap products, add complementary tools and review work without selected tool support. The scope can follow the chosen commitment level or the full applicable roadmap. Product links are coarse assistance mappings, not proof of implementation or compliance.

The cost sheet deduplicates repeated products, distinguishes existing from additional spend, and includes hosting, operator time, equipment, setup and annual assurance budgets. Blank quotes stay unknown. Public prices are USD, excluding tax, with source dates and plan terms. Selections and budgets are stored locally and included in map share links; a standalone Markdown stack/budget export is available.

Run `node scripts/stack-check.mjs` for reference, state and calculation checks.

## Roadmap

The **Roadmap** section shows the plan as a scrolling timeline: one phase per commitment level up to the chosen level (plus a dimmed preview of the next), numbered steps with their “done when” criteria, and a checkpoint closing each phase listing the decisions, documents and framework-goal coverage expected at that point. Ticking a step marks the work item as in place everywhere.

## Downloadable blueprint

**Get blueprint** beside the work-item exports or **Blueprint** in navigation opens a locally generated ZIP pack for the chosen commitment level, including applicable work already marked in place. Review and select suggested templates before downloading. Shared documents are included once.

Two formats, chosen with a toggle and saved with the map. **One security plan** (default) produces `security-plan.md` with policies and procedures by area, a records-we-keep table per area, record templates, the implementation checklist and sources as appendices, plus `registers/*.csv` for living registers. **Separate files** produces a README, implementation checklist, primary-source links and one editable Markdown/CSV file per document. Stack and budget inclusion is optional and recalculated for the blueprint’s work scope. The encoded map share link and raw profile are omitted. It is a starter pack, not a complete document requirement list or proof of compliance.

Run `node scripts/blueprint-check.mjs` to check scope, exclusions and ZIP extraction.

## Run it

No build step. Serve `site/` with any static server:

```sh
python3 -m http.server -d site 4719
```

Deploy `site/` as-is to Cloudflare Pages, GitHub Pages or Netlify.

## Design

The staircase identity uses a whiteboard surface and sticky notes, with static Kalam headings and Public Sans body text. Fonts are self-hosted under SIL OFL 1.1. The workshop theme is in `site/workshop.css`; handwriting animation is a separate exploration. Product and design decisions are recorded in `PRODUCT.md` and `DESIGN.md`. Field notes explain the practices behind the map without reproducing the unverified claims in the source blog draft.

## Data

Everything is derived from three files in `site/data/`:

- `frameworks.js`: framework packs, versions, primary sources, coarse control groups
- `items.js`: work items (level, cost, effort, decision, risk, framework mapping, tools, applicability) plus the setup checklist
- `tools.js`: tools, products and free government guides, plus `ALTERNATIVES`: free/open-source alternatives for every paid tool, or a note saying why there isn't one
- `guides.js`: the detail page for every work item (what it is, why, steps, done-when, resources, templates) and a glossary that explains jargon in place
- `templates.js`: copyable starting points (incident response plan, offboarding checklist, systems register, BYOD policy, security.txt and more)

Check references after editing:

```sh
node scripts/check.mjs
```

Contributions should cite the primary source for any framework change.

## Privacy

Answers are stored in `localStorage` and the share link (`#s=…&l=…`) only. No backend, no analytics. Tool logos load from DuckDuckGo's favicon service.
