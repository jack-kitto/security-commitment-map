// Copyable starting points. Generic on purpose: replace [placeholders], cut what doesn't apply.
// They're not legal advice; have anything legal (privacy policy, contracts) reviewed.
window.SCM = window.SCM || {};
SCM.TEMPLATES = {
  "systems-register": { name: "Systems register", file: "systems-register.csv", desc: "One row per system or SaaS. The backbone for offboarding, access reviews and breach response.",
    body: `System,What it's for,Data it holds,Sensitivity (low/med/high),Owner,Backup owner,Admins,Sign-in (SSO/own password),MFA enforced?,How to request access,How to remove access,Vendor contact / status page,Last reviewed
Google Workspace,Email & docs,Staff + customer emails,High,[Name],[Name],[Names],SSO (IdP),Yes,Access request form,Suspend user in admin console,https://www.google.com/appsstatus,[YYYY-MM-DD]
GitHub,Source code,Code + secrets risk,High,[Name],[Name],[Names],SSO,Yes,Request form → owner approves,Remove from org,https://www.githubstatus.com,[YYYY-MM-DD]
` },
  "device-inventory": { name: "Device inventory", file: "device-inventory.csv", desc: "Every laptop and phone with company data. Pull most of it from your MDM once you have one.",
    body: `Device,Type,Owner (company/personal),Assigned to,Serial,OS + version,Disk encrypted?,Recovery key stored where,Screen lock ≤5 min?,Managed (MDM)?,Last check-in,Notes
MBP-014,Laptop,Company,[Name],[Serial],macOS [version],Yes,MDM escrow,Yes,Yes,[YYYY-MM-DD],
[Name]'s phone,Phone,Personal,[Name],-,iOS [version],Yes (default),-,Yes,Work profile only,[YYYY-MM-DD],
` },
  "offboarding-checklist": { name: "Offboarding checklist", file: "offboarding-checklist.md", desc: "Same-day leaver process, driven by the systems register.",
    body: `# Offboarding: [Name], last day [YYYY-MM-DD]

Owner: [manager]  ·  Security check: [security owner]

## On the last day (before they leave)
- [ ] Suspend identity provider account (Google / Entra). This kills SSO everywhere.
- [ ] Revoke sessions and app passwords; remove MFA devices
- [ ] Remove from every system in the register that isn't behind SSO (check the "Sign-in" column)
- [ ] Remove from code hosting org, cloud projects, app stores, domain registrar, DNS
- [ ] Transfer ownership of docs, drives, calendars and shared inboxes
- [ ] Rotate any shared secrets they could see (password manager "shared" vaults, API keys, CI secrets)
- [ ] Revoke personal access tokens and SSH keys
- [ ] Collect company devices; remove company data / work profile from personal devices
- [ ] Forward or archive mailbox per retention policy

## Within a week
- [ ] Delete or archive account per retention schedule
- [ ] Confirm the access drift report shows nothing left
- [ ] Note anything that was missed and fix the process

Signed off by: [security owner]  ·  Date: [YYYY-MM-DD]
` },
  "onboarding-checklist": { name: "Onboarding checklist", file: "onboarding-checklist.md", desc: "Start people secure from day one, with only the access their role needs.",
    body: `# Onboarding: [Name], start date [YYYY-MM-DD]

Role: [role]  ·  Manager: [name]

## Before day one
- [ ] Create identity provider account; require MFA at first sign-in
- [ ] Add to role group (grants the standard app set via SSO)
- [ ] Prepare device: enrolled in MDM, encrypted, standard user, updates on
- [ ] Password manager invite; add to team shared vaults only

## Day one
- [ ] Set up MFA (passkey or authenticator app; no SMS)
- [ ] 30-minute security basics session (phishing, MFA prompts, how to report)
- [ ] Read and accept: acceptable use, device policy, transparency note
- [ ] Extra access only via the access request form

## After 30 days
- [ ] Manager confirms access still matches the role
` },
  "security-owner-role": { name: "Security owner role", file: "security-owner-role.md", desc: "A one-page role description so the job is real, even part-time.",
    body: `# Security owner

Named person: [name]  ·  Time allocated: [e.g. half a day a week]  ·  Reports to: [leadership]

## Accountable for
- Keeping the systems register and risk register current
- The monthly security scorecard and presenting it to leadership
- Leading incident response (or delegating it) and running the yearly exercise
- Approving exceptions to security policy, recording each with an expiry
- Tracking work items on the commitment map to the level leadership chose

## Not accountable for
- Doing every security task personally; system owners own their systems
- Accepting risk on the business's behalf; leadership does that, in writing

## Authority
- Can pause a deploy or revoke access during a suspected incident
- Can require a security review before launch of anything handling sensitive data
` },
  "incident-response-plan": { name: "Incident response plan", file: "incident-response-plan.md", desc: "A short plan people will actually open during a bad day. Adapt the notification section to your jurisdiction.",
    body: `# Incident response plan · [Company]

Last tested: [YYYY-MM-DD]  ·  Owner: [security owner]

## 1. Who to call
| Role | Primary | Backup | Phone |
|---|---|---|---|
| Incident lead | [security owner] | [name] | [number] |
| Decision-maker (leadership) | [name] | [name] | [number] |
| Technical lead | [name] | [name] | [number] |
| Comms | [name] | [name] | [number] |
| Cyber insurer hotline | [policy #] | | [number] |
| Lawyer | [firm] | | [number] |

Keep this page printed or offline. Your email may be the thing that's compromised.

## 2. Is it an incident?
Anything suggesting unauthorised access, data exposure, malware, account takeover, a lost device with company data, or a supplier telling you they were breached. If unsure, treat it as one and downgrade later.

## 3. First hour
1. Open an incident channel/doc. Write down times and actions from now on.
2. Contain: disable affected accounts, revoke sessions and tokens, isolate devices (don't wipe yet: evidence).
3. Preserve evidence: export relevant logs before they roll over.
4. Call the incident lead and decision-maker. Call the insurer **before** hiring outside help if your policy requires it.

## 4. Assess
- What happened, since when, which systems and data?
- Is personal information involved? Whose, how much, how sensitive?
- Is it still happening?

## 5. Notify (check current deadlines for your jurisdiction)
- Australia: assess suspected eligible data breaches within 30 days; notify the OAIC and affected people if serious harm is likely. Report cybercrime to ASD ReportCyber.
- UK/EU: notify the ICO / supervisory authority within 72 hours of becoming aware, where required.
- Customers/contracts: check contractual notification clauses.

## 6. Recover
Restore from known-good backups, rotate credentials, patch the way in, monitor for return.

## 7. Afterwards
Blameless review within two weeks: timeline, root cause, what helped, what to change. Add actions to the work items.
` },
  "data-inventory": { name: "Personal data inventory", file: "data-inventory.csv", desc: "What personal data you hold, where, why and for how long. Also your record of processing.",
    body: `Data set,Whose data,Fields,Sensitive? (health/financial/children/etc),Purpose,Lawful basis / why we need it,System(s),Location / country,Who can access,Shared with (processors),Retention,Deletion method,Owner
Customer accounts,Customers,"Name, email, phone",No,Service delivery,Contract,[App DB],[Region],Support + engineering (prod tier),[Email provider],Account life + 2 years,Scheduled job,[Name]
` },
  "retention-schedule": { name: "Retention schedule", file: "retention-schedule.csv", desc: "How long you keep each kind of record, and what triggers deletion.",
    body: `Record type,Keep for,Starts from,Legal or business reason,Then,Owner
Customer account data,2 years,Account closure,Support and disputes,Delete,[Name]
Financial records,[check local law],End of financial year,Tax law,Delete,[Name]
Application logs,90 days,Creation,Troubleshooting and security,Delete,[Name]
Security / audit logs,[12+ months],Creation,Incident investigation,Delete,[Name]
Former staff mailbox,[e.g. 90 days],Leave date,Handover,Delete,[Name]
` },
  "privacy-policy-outline": { name: "Privacy policy outline", file: "privacy-policy-outline.md", desc: "Headings to write from your data inventory. Have the final text reviewed.",
    body: `# Privacy policy · [Company]   (outline, not legal text)

1. Who we are and how to contact us about privacy
2. What personal information we collect (from the data inventory, in plain words)
3. How we collect it (directly, automatically, from third parties)
4. Why we use it
5. Who we share it with (types of suppliers, and why)
6. Overseas disclosure: which countries, and how it's protected
7. How we keep it secure (in general terms)
8. How long we keep it
9. Your rights: access, correction, complaints, and how to exercise them
10. How to complain, and to which regulator
11. Changes to this policy, and the date it was last updated
` },
  "vendor-review": { name: "Supplier security review", file: "vendor-review.md", desc: "A light review for suppliers that hold your data. Most answers come from their trust page.",
    body: `# Supplier review: [Supplier]

- What they do for us: [ ]
- Data they hold: [ ]   Sensitivity: [low / med / high]
- Where it's stored (countries): [ ]
- Sub-processors listed? [link]
- Independent assurance: [SOC 2 Type II / ISO 27001 / none]  Report date: [ ]
- SSO and MFA supported? [ ]   Enforced on our account? [ ]
- Data processing agreement signed? [ ] Date: [ ]
- Breach notification commitment: [hours/days]
- Can we export and delete our data on exit? [ ]
- Decision: [approve / approve with conditions / reject]   By: [ ]   Review again: [YYYY-MM-DD]
` },
  "byod-policy": { name: "Personal device (BYOD) policy", file: "byod-policy.md", desc: "Short, clear rules people can agree to.",
    body: `# Using personal devices for work

## Allowed
- Email, chat, docs and calendar on personal phones and laptops **via the managed work profile / enrolment**
- Signing in through company SSO with MFA

## Required on any personal device with work data
- Supported OS version with automatic updates on
- Screen lock (PIN, password or biometrics) after ≤5 minutes
- Disk encryption on (default on modern phones and Macs)
- Enrolment in [MDM / work profile] (see the transparency note for what we can and can't see)

## Never on personal devices
- Production or cloud admin access
- Bulk exports of customer data

## If the device is lost or you leave
Tell [security owner] the same day. We remove company data only; we never wipe your personal data.
` },
  "transparency-note": { name: "Device management transparency note", file: "transparency-note.md", desc: "What device management can and can't see. Publish it before you ask anyone to enrol.",
    body: `# What device management can and can't see

We use [Intune / Jamf / Fleet / Google endpoint management] to keep company data safe.

## We CAN see
- Device model, serial number, OS version and whether updates are installed
- Whether disk encryption, screen lock and firewall are on
- Company apps and their versions (and on company devices: all installed apps)
- Approximate compliance status (pass/fail)

## We CAN'T see
- Your personal email, messages, photos, browsing history or files
- Your location (unless the device is reported lost and you ask us to locate it)
- Personal apps' content

## What we can do
- Push settings and company apps
- Remove company data (personal devices) or wipe the device (company devices only)

Questions: [security owner]
` },
  "security-txt": { name: "security.txt", file: "security.txt", desc: "Serve at /.well-known/security.txt (RFC 9116). Regenerate before Expires.",
    body: `Contact: mailto:security@[yourdomain]
Expires: [YYYY-MM-DD]T00:00:00.000Z
Preferred-Languages: en
Policy: https://[yourdomain]/security
Canonical: https://[yourdomain]/.well-known/security.txt
` },
  "vdp": { name: "Vulnerability disclosure policy", file: "vulnerability-disclosure.md", desc: "Tell researchers how to report, what's in scope, and that you won't pursue good-faith reports.",
    body: `# Reporting security issues

If you think you've found a vulnerability in [Company] systems, please tell us at security@[yourdomain].

## Please include
What you found, where, steps to reproduce, and the impact you think it has.

## What we'll do
- Acknowledge within [3] business days
- Keep you updated and tell you when it's fixed
- Credit you if you'd like

## In scope
[yourdomain] and its subdomains, our mobile apps, our public APIs.

## Please don't
Access or change other people's data, degrade our services, use social engineering or physical attacks, or publish before we've fixed it.

## Safe harbour
We won't take legal action against good-faith research that follows this policy.
` },
  "dmarc-records": { name: "SPF, DKIM and DMARC records", file: "email-auth-dns.txt", desc: "Example DNS records. Your email provider's docs give the exact SPF include and DKIM key.",
    body: `; SPF: list every service that sends as your domain. Exactly one SPF record. End with ~all or -all.
@        TXT  "v=spf1 include:[provider SPF, e.g. _spf.google.com or spf.protection.outlook.com] include:[your mail/CRM service] ~all"

; DKIM: generated in your email provider's admin console; publish the selector they give you.
[selector]._domainkey  TXT  "v=DKIM1; k=rsa; p=[public key from provider]"

; DMARC stage 1: monitor only, collect reports
_dmarc   TXT  "v=DMARC1; p=none; rua=mailto:[reports address]; fo=1"

; DMARC stage 2 (after 2–4 weeks of clean reports)
; _dmarc TXT  "v=DMARC1; p=quarantine; pct=25; rua=mailto:[reports address]"

; DMARC stage 3: the goal
; _dmarc TXT  "v=DMARC1; p=reject; rua=mailto:[reports address]"

; Domains that never send email: lock them down
; @      TXT  "v=spf1 -all"
; _dmarc TXT  "v=DMARC1; p=reject"
` },
  "scorecard": { name: "Monthly security scorecard", file: "security-scorecard.md", desc: "Five to eight numbers, the same every month, bad ones included.",
    body: `# Security scorecard · [Month YYYY]

| Measure | Target | This month | Last month | Trend |
|---|---|---|---|---|
| People with MFA enforced | 100% | | | |
| Devices managed and compliant | 100% | | | |
| Devices > 30 days behind on OS updates | 0 | | | |
| Open critical/high vulnerabilities > SLA | 0 | | | |
| Leavers fully offboarded same day | 100% | | | |
| Standing production/admin accounts | [n] | | | |
| Last successful restore test | < 90 days | | | |
| Phishing reports from staff | ↑ | | | |

## Risks accepted this month
- [risk] accepted by [leader] until [date]

## Asks of leadership
- [decision needed]
` },
  "risk-register": { name: "Risk register", file: "risk-register.csv", desc: "What could go wrong, how bad, and who decided what to do about it.",
    body: `ID,Risk,Cause,Impact,Likelihood (1-5),Impact (1-5),Score,Treatment (reduce/accept/transfer/avoid),Actions / work items,Owner,Accepted by,Review date
R1,Production token stolen from an unmanaged laptop,Infostealer malware,Customer data breach,3,5,15,Reduce,Dedicated admin devices; time-limited prod access,[Name],,[YYYY-MM-DD]
R2,Ransomware encrypts file shares,Phishing + local admin,Outage and data loss,2,4,8,Reduce,Immutable backups; standard users; EDR,[Name],,[YYYY-MM-DD]
` },
  "tabletop-scenarios": { name: "Tabletop exercise scenarios", file: "tabletop-scenarios.md", desc: "Three ready-to-run scenarios for a 60–90 minute session with leadership.",
    body: `# Tabletop exercise

Facilitator: [name]  ·  Players: leadership, technical lead, comms  ·  60–90 minutes
Rules: talk through what you'd actually do with what you actually have. No blame. Note gaps.

## Scenario A: compromised mailbox
09:10 Finance tells you a customer paid an invoice to new bank details "you" emailed.
- Inject 1: the CEO's mailbox has an inbox rule forwarding invoices externally.
- Inject 2: a journalist asks for comment.
Questions: who leads? What do you disable first? Who do you notify, by when?

## Scenario B: leaked cloud key
A researcher emails security@ saying they found an AWS/GCP key in a public repo.
- Inject 1: logs show the key was used yesterday from an unknown IP.
- Inject 2: a storage bucket with customer exports was listed.
Questions: how fast can you rotate? Can you tell what was read? Is it notifiable?

## Scenario C: ransomware on a laptop
A designer's laptop shows a ransom note; the shared drive is syncing encrypted files.
Questions: how do you isolate it? When were backups last restored? Who calls the insurer?

## Afterwards
List each gap → owner → work item → date.
` },
  "restore-test-log": { name: "Restore test log", file: "restore-test-log.md", desc: "Proof your backups work. Run one per quarter, rotating systems.",
    body: `# Restore test · [YYYY-MM-DD]

- System restored: [e.g. production database]
- Backup used: [snapshot id / date]
- Restored to: [isolated environment]
- Time to restore: [hh:mm]  (target RTO: [ ])
- Data loss window: [ ] (target RPO: [ ])
- Verified by: [how you checked the data was complete and usable]
- Problems found: [ ]
- Actions: [ ]
- Tested by: [name]
` },
  "access-review": { name: "Access review sheet", file: "access-review.csv", desc: "One row per person per system. Owners mark keep / reduce / remove.",
    body: `System,Person,Access level,Granted (date / request #),Still needed? (keep/reduce/remove),Reviewer (system owner),Reviewed on,Removed on
GitHub,[Name],Admin,[date],,[Owner],,
Cloud console,[Name],Production editor,[date],,[Owner],,
` },
  "threat-model": { name: "Lightweight threat model", file: "threat-model.md", desc: "Four questions, 30 minutes, written down with the feature.",
    body: `# Threat model: [feature]

## 1. What are we building?
Diagram or bullet list: users, components, data stores, trust boundaries, external services.

## 2. What can go wrong? (STRIDE as prompts)
- Spoofing: can someone pretend to be another user or service?
- Tampering: can data be changed in transit, at rest, or in the client?
- Repudiation: could we prove who did what?
- Information disclosure: what leaks if a token, log or bucket is exposed?
- Denial of service: what's expensive to call?
- Elevation of privilege: can a normal user reach admin actions?

## 3. What are we going to do about it?
| Threat | Mitigation | Ticket |
|---|---|---|

## 4. Did we do a good job?
Reviewed by: [ ]  ·  Date: [ ]
` },
  "exceptions-register": { name: "Exceptions register", file: "exceptions-register.csv", desc: "Approved exceptions (admin rights, app allowlist, MFA) with an expiry, so they don't become permanent.",
    body: `ID,Control,Who / what,Reason,Compensating control,Approved by,Approved on,Expires,Status
EX1,Standard user,[Name],Needs to install drivers weekly,Time-limited admin via Privileges; logged,[Security owner],[date],[date],Active
` },
  "security-basics-talk": { name: "Security basics session", file: "security-basics-session.md", desc: "A 30-minute agenda you can run without a security background.",
    body: `# Security basics · 30 minutes

1. **Why we're doing this** (3 min): one real local example of a small business breach.
2. **Phishing** (8 min): what it looks like now (invoice fraud, fake login pages, QR codes). The test: would I be surprised if this came from them? Check via another channel.
3. **MFA prompts** (5 min): never approve a prompt you didn't start. Report it, it means your password is known.
4. **Passwords** (4 min): password manager, unique for everything, never in chat.
5. **Devices** (4 min): updates on, screen lock, report lost devices the same day.
6. **Reporting** (4 min): how to report anything odd, [channel/form]. Reporting fast is what we want; nobody gets in trouble for clicking.
7. **Questions** (2 min)
` },
  "patch-sla": { name: "Patch timeframes", file: "patch-timeframes.md", desc: "Agree timeframes, then measure them. Check your target framework's exact numbers.",
    body: `# Patch timeframes (agreed by leadership on [date])

| What | Exploit known / critical | Otherwise |
|---|---|---|
| Internet-facing services and apps | 48 hours | 2 weeks |
| Workstation OS, browsers, office, PDF, email | 48 hours | 2 weeks |
| Other applications | 2 weeks | 1 month |
| Unsupported software | Remove or isolate | Remove or isolate |

Measured on the monthly scorecard. Exceptions go in the exceptions register with an expiry.
Check against your framework (e.g. Essential Eight ML2, Cyber Essentials: 14 days for high/critical).
` },
  "secrets-inventory": { name: "Secrets inventory", file: "secrets-inventory.csv", desc: "Every API key and credential your apps and CI use, with an owner and rotation date.",
    body: `Secret,Used by,Stored in,Grants access to,Owner,Created,Last rotated,Rotate every,Rotate on leaver?,Notes
STRIPE_SECRET_KEY,API (prod),Secrets manager / prod,Payments,[Name],[date],[date],12 months,Yes,
GCP deploy service account,CI,Workload identity (no key),Prod deploy,[Name],[date],n/a,n/a,No,Prefer keyless
` },
  "isms-starter": { name: "Security policy (starter)", file: "security-policy.md", desc: "A one-page top-level policy. Detailed rules live in the work items, not here.",
    body: `# Information security policy · [Company]

Approved by: [leadership]  ·  Date: [ ]  ·  Review: yearly

1. **Commitment.** Leadership has chosen commitment level [0X] on the security commitment map and accepts the remaining risks listed in the risk register.
2. **Ownership.** [Name] is the security owner. Every system has a named owner.
3. **Access.** Access is requested, approved by the system owner, recorded, reviewed quarterly and removed on the last day.
4. **Identity.** MFA is required everywhere it's supported. Shared credentials live only in the company password manager.
5. **Devices.** Devices with company data are managed, encrypted and updated.
6. **Data.** We keep only the personal data we need, for as long as we need it.
7. **Suppliers.** Suppliers that hold our data are reviewed before use.
8. **Incidents.** Anyone who suspects an incident reports it immediately; we follow the incident response plan.
9. **Exceptions.** Exceptions are approved by the security owner, recorded and expire.
10. **Improvement.** We measure monthly, review yearly, and fix the causes of incidents.
` },
};
