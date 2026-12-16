# Security Commitment Map

A free, open-source static site that shows what each level of security commitment **costs, requires, unlocks and leaves exposed**, tailored to your stack.

Explore the labelled example, or answer five short questions (size, location, stack, what you build and hold, what you already do), then slide through seven cumulative levels:

| Level | | What it asks of you |
|---|---|---|
| 00 | Today | What you already have |
| 01 | Hygiene | Free fixes; time only |
| 02 | Process & ownership | Leadership decisions, little spend |
| 03 | Identity & access | Per-user subscriptions, enforced MFA/SSO |
| 04 | Devices | Managed devices; usually unlocks Essential Eight / Cyber Essentials |
| 05 | Assurance | Phishing-resistant MFA, logging, a management system |
| 06 | Certification | Independent proof; recurring spend |

For each level you see the decisions leadership must make, relative costs, the risks still open, framework coverage (Essential Eight ML1/ML2, Cyber Essentials, CIS IG1, NIST CSF 2.0, ISO 27001, SOC 2, Privacy Act, GDPR, NIST SSDF, OWASP ASVS/MASVS, SLSA), and the work items with tools that help. Everything is clickable: work items, decisions, risks, costs and frameworks open a detail panel with a plain-English explanation, step-by-step guide, templates to copy or download, primary-source resources and jargon explained. Tools show free and open-source alternatives, or say honestly when there isn't one. Every panel has its own shareable link.

It's a map, not an assessment. Status is self-reported, coverage comes from a coarse mapping, and costs are relative tags, never prices.

## Run it

No build step. Serve `site/` with any static server:

```sh
python3 -m http.server -d site 4719
```

Deploy `site/` as-is to Cloudflare Pages, GitHub Pages or Netlify.

## Design

The staircase identity uses yellow, paper and ink, with self-hosted Newsreader and Public Sans fonts under SIL OFL 1.1. Product and design decisions are recorded in `PRODUCT.md` and `DESIGN.md`. Field notes explain the practices behind the map without reproducing the unverified claims in the source blog draft.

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
