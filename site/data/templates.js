// Copyable starting points. Generic on purpose: replace [placeholders], cut what doesn't apply.
// They're not legal advice; have anything legal (privacy policy, contracts) reviewed.
window.SCM = window.SCM || {};
SCM.TEMPLATES = {
  "role-access-matrix": {"name":"Role and data access matrix","file":"role-data-access.csv","desc":"Separate information sensitivity from actions, scope, device conditions and expiry. Illustrative rows need approval and enforcement.","body":"Role/identity,Task,Information set/classification,Environment,Client/record/field scope,View/query,Export,Change/delete,Deploy/publish,Admin/secrets,Device/access conditions,Approval,Duration/expiry,Audit evidence,Enforcement and denied tests,Owner\nSandbox developer,Build feature,Public code and synthetic data,Isolated sandbox,No protected data or live credentials,Allowed,Only sandbox output,None in production,None in production,None,Approved limited BYOD baseline,[Owner],[Review date],[Evidence],Deny production network/identity/secrets/release paths,[Owner]\nDiagnostic engineer,Investigate case,[Classification],Production diagnostic view,Approved client and redacted fields,Scoped read,Denied unless approved,Denied,Denied,Denied,[Required device baseline and access path],[Case approval],[Task expiry],[Access and query events],Deny other clients/raw data/bulk export/writes,[Owner]\nRelease operator,Deploy approved artifact,[Integrity impact],Production release workflow,Approved artifact and service,As needed,Denied unless required,Only approved deployment,Approved workflow,No unrelated admin,[Privileged access policy],[Approval],[Activation window],[Release and access evidence],Deny arbitrary artifact or broader role,[Owner]\n"},
  "data-classification": {"name":"Information classification and handling policy","file":"information-classification.md","desc":"Define what your labels mean and the handling rules each requires. Example labels are business labels, not government classifications.","body":"# Information classification and handling\nOwner: [name] | Approved: [date] | Review triggers: [changes and schedule]\n\n## Scope\nCompany information, client information and copies in logs, tickets, exports, backups and development environments.\nCompany/client ownership and personal-information status are attributes recorded alongside classification.\n\n## Labels and rules\nExample names only. Adapt or replace before adoption.\n| Label | Disclosure impact / examples | Allowed recipients | Allowed systems and devices | Sharing and export | Debugging and test use | Retention / recovery | Approval owner |\n|---|---|---|---|---|---|---|---|\n| Public | Approved public material | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| Internal | Ordinary non-public operations | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| Confidential | Harmful disclosure to company/client/person | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| Restricted | Particularly damaging exposure or misuse | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n\n## Integrity and availability\nFor each information set, record consequences of unauthorised changes and outages separately from confidentiality.\nPublic information may require tightly controlled publishing and recovery.\n\n## Client and legal obligations\nRecord applicable restrictions, client instructions, permitted locations and notification duties: [ ]\n\n## Copies and reclassification\nCopies retain the source handling rules unless an authorised owner approves a documented change.\nRemoving names alone does not establish de-identification. Validate masking and synthetic-data generation before permitting lower-risk use.\nWho may reclassify, evidence required, exception expiry: [ ]\n"},
  "systems-register": { name: "Systems register", file: "systems-register.csv", desc: "One row per system or SaaS. The backbone for offboarding, access reviews and breach response.",
    body: `System,What it's for,Data it holds,Sensitivity (low/med/high),Owner,Backup owner,Admins,Sign-in (SSO/own password),MFA enforced?,How to request access,How to remove access,Vendor contact / status page,Last reviewed
Google Workspace,Email & docs,Staff + customer emails,High,[Name],[Name],[Names],SSO (IdP),Yes,Access request form,Suspend user in admin console,https://www.google.com/appsstatus,[YYYY-MM-DD]
GitHub,Source code,Code + secrets risk,High,[Name],[Name],[Names],SSO,Yes,Request form → owner approves,Remove from org,https://www.githubstatus.com,[YYYY-MM-DD]
` },
  "device-inventory": { name: "Device and workspace inventory", file: "device-workspace-inventory.csv", desc: "Every laptop, phone, virtual desktop and hosted workspace that touches company data. Pull most of it from your MDM or cloud console once you have one.",
    body: `Device or workspace,Type,Owner (company/personal/provider),Assigned to,Serial or instance ID,Platform + version,Approved access model,Disk encrypted?,Recovery key stored where,Screen lock ≤5 min?,Managed (MDM/console)?,Malware protection,Highest information classification allowed,Last check-in,Notes
MBP-014,Laptop,Company,[Name],[Serial],macOS [version],Full company device,Yes,MDM escrow,Yes,Yes,[Product],[Label],[YYYY-MM-DD],
[Name]'s phone,Phone,Personal,[Name],-,iOS [version],Work profile only,Yes (default),-,Yes,Work profile only,-,[Label],[YYYY-MM-DD],
dev-ws-03,Cloud workspace,Provider,[Name],[Instance ID],[Image + version],Browser/remote access only,Provider-managed,-,Session timeout,Yes,[Product],[Label],[YYYY-MM-DD],
` },
  "offboarding-checklist": { name: "Offboarding checklist", file: "offboarding-checklist.md", desc: "Revoke access at the agreed departure time, driven by the systems register.",
    body: `# Offboarding: [Name], last day [YYYY-MM-DD]

Owner: [manager]  ·  Security check: [security owner]

## On the last day (before they leave)
- [ ] Suspend identity provider account at the agreed departure time. Verify downstream application sessions, local logins and tokens separately.
- [ ] Revoke sessions and app passwords; remove MFA devices
- [ ] Remove from every system in the register that isn't behind SSO (check the "Sign-in" column)
- [ ] Remove from code hosting org, cloud projects, app stores, domain registrar, DNS
- [ ] Transfer ownership of docs, drives, calendars and shared inboxes
- [ ] Revoke shared access and rotate credentials they could retain that still grant access; verify workload credentials are unaffected or safely replaced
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
- [ ] Prepare the approved role-specific device or hosted workspace and verify the connecting-client baseline
- [ ] Provision credential storage and recovery as needed; grant only relevant shared collections

## Day one
- [ ] Set up MFA (passkey or authenticator app; no SMS)
- [ ] 30-minute security basics session (phishing, MFA prompts, how to report)
- [ ] Read and accept: acceptable use, device policy, transparency note
- [ ] Extra access needs recorded owner approval or approved role provisioning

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
  "data-inventory": {"name":"Company and client information inventory","file":"information-inventory.csv","desc":"Information sets, ownership, impact, copies and handling obligations. Record metadata only; never put real credentials in this register.","body":"Information set,Company/client interests,Accountable owner,Personal information?,Classification,Disclosure impact,Unauthorised change impact,Outage impact,Purpose,Systems and copies,Location/country,Permitted roles and actions,Client/legal requirements,Retention basis,Deletion/return process,Reviewed\nPublic documentation,Company,[Owner],No,Public,Low,High if misleading,Low,Public guidance,Website and source repo,[Region],Public read; approved publisher writes,[Requirements],[Justify],[Process],[Date]\nCustomer support records,Client and individuals,[Owner],Yes,[Owner decision],[Assess],[Assess],[Assess],Resolve support cases,App DB; redacted diagnostics; tickets; backups,[Region],Support scoped view; exceptional engineering reads,[Requirements],[Justify],[Process],[Date]\nProduction signing keys,Company and clients,[Owner],No,[Owner decision],High,High,High,Authenticate releases,Approved key service; recovery material,[Region],Release identity signs; restricted recovery,[Requirements],[Justify],[Process],[Date]\n"},
  "retention-schedule": { name: "Retention schedule", file: "retention-schedule.csv", desc: "How long you keep each kind of record, and what triggers deletion.",
    body: `Record type,Keep for,Starts from,Legal or business reason,Then,Owner
Customer account data,[justify retention],Account closure,Support and disputes,Delete,[Name]
Financial records,[check local law],End of financial year,Tax law,Delete,[Name]
Application logs,[justify retention],Creation,Troubleshooting and security,Delete,[Name]
Security / audit logs,[requirements and investigation needs],Creation,Incident investigation,Delete,[Name]
Former staff mailbox,[justify retention],Leave date,Handover,Delete,[Name]
` },
  "privacy-policy-outline": { name: "Privacy policy outline", file: "privacy-policy-outline.md", desc: "Headings for personal-information processing in your inventory. Have the final text reviewed.",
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
- Applicable processor or other data-protection terms agreed? [ ] Basis / date: [ ]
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
- Compliance with [required physical-device management and protection baseline]. A remote desktop does not replace these requirements. See the transparency note for what we can and can't see.

## Restricted access
- Privileged production or cloud administration only through [approved separate admin environment and trusted client requirements]
- Sensitive-data access through [approved apps or remote workspace], with [download / clipboard / printing rules]
- Bulk exports of customer data require [approval and controlled destination]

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
| Devices outside applicable patch deadlines | 0 | | | |
| Open critical/high vulnerabilities > SLA | 0 | | | |
| Leavers fully offboarded at agreed departure time | 100% | | | |
| Standing production/admin accounts | [n] | | | |
| Last successful restore test | [agreed recovery-test schedule] | | | |
| Phishing reports from staff | ↑ | | | |

## Risks accepted this month
- [risk] accepted by [leader] until [date]

## Asks of leadership
- [decision needed]
` },
  "risk-register": { name: "Risk register", file: "risk-register.csv", desc: "What could go wrong, how bad, and who decided what to do about it.",
    body: `ID,Risk,Cause,Impact,Likelihood (1-5),Impact (1-5),Score,Treatment (reduce/accept/transfer/avoid),Actions / work items,Owner,Accepted by,Review date
R1,Production token stolen from an unmanaged laptop,Infostealer malware,Customer data breach,3,5,15,Reduce,Separate trusted admin workspaces; time-limited prod access,[Name],,[YYYY-MM-DD]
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
  "restore-test-log": { name: "Restore test log", file: "restore-test-log.md", desc: "Record a real restore and compare it with recovery targets. Set the test schedule from risk and applicable requirements.",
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

1. **Why we're doing this** (3 min): one relevant example of an organisational breach.
2. **Phishing** (8 min): what it looks like now (invoice fraud, fake login pages, QR codes). The test: would I be surprised if this came from them? Check via another channel.
3. **MFA prompts** (5 min): never approve a prompt you didn't start. Report unexpected prompts so they can be investigated.
4. **Passwords** (4 min): password manager, unique for everything, never in chat.
5. **Devices** (4 min): updates on, screen lock, report lost devices the same day.
6. **Reporting** (4 min): how to report anything odd, [channel/form]. Reporting fast is what we want; nobody gets in trouble for clicking.
7. **Questions** (2 min)
` },
  "patch-sla": { name: "Patch timeframes", file: "patch-timeframes.md", desc: "Agree timeframes, then measure them. Check your target framework's exact numbers.",
    body: `# Patch timeframes (agreed by leadership on [date])

Illustrative targets only. Replace these with deadlines for the actual platform, exposure, severity and applicable requirements before adoption. This table does not reproduce a complete framework.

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
STRIPE_SECRET_KEY,API (prod),Approved secret store / prod,Payments,[Name],[date],[date],[risk and provider policy],[if retained access remains],
GCP deploy service account,CI,Workload identity (no key),Prod deploy,[Name],[date],n/a,n/a,No,Prefer keyless
` },
  "isms-starter": { name: "Security policy (starter)", file: "security-policy.md", desc: "A one-page top-level policy. Detailed rules live in the work items, not here.",
    body: `# Information security policy · [Company]

Approved by: [leadership]  ·  Date: [ ]  ·  Review: yearly

1. **Commitment.** Leadership has chosen commitment level [0X] on the security commitment map and accepts the remaining risks listed in the risk register.
2. **Ownership.** [Name] is the security owner. Every system has a named owner.
3. **Access.** Access is authorised by role or recorded owner approval, reviewed on [risk-based schedule] and revoked at the agreed departure time.
4. **Identity.** MFA is required everywhere it's supported. Work credentials use approved storage, sharing and recovery controls.
5. **Devices.** Devices and hosted workspaces follow approved role-specific security baselines, including connecting-client requirements.
6. **Data.** We keep only the personal data we need, for as long as we need it.
7. **Suppliers.** Suppliers that hold our data are reviewed before use.
8. **Incidents.** Anyone who suspects an incident reports it immediately; we follow the incident response plan.
9. **Exceptions.** Exceptions are approved by the security owner, recorded and expire.
10. **Improvement.** We measure on [operational schedule], review on [required management schedule], and fix the causes of incidents.
` },
  "privileged-accounts": { name: "Critical and privileged accounts register", file: "critical-privileged-accounts.csv", desc: "Crown-jewel, admin and shared accounts: who holds them, how they sign in and how you get back in if someone leaves. Never record passwords or recovery codes here.",
    body: `Account / role,System,Why it is critical,Holder(s),Backup holder,Separate from daily account?,MFA method,Phishing-resistant?,Recovery method + where recovery material is held,Break-glass?,Elevation (standing / just-in-time),Last used,Last reviewed
Super admin,[Identity provider],Controls every sign-in,[Name],[Name],Yes,Security key,Yes,Sealed recovery codes in [location],Yes,Standing (break-glass only),[YYYY-MM-DD],[YYYY-MM-DD]
Domain registrar owner,[Registrar],Controls DNS and email routing,[Name],[Name],Yes,Authenticator app,No,[Company-controlled vault entry],No,Standing,[YYYY-MM-DD],[YYYY-MM-DD]
Cloud org admin,[Cloud provider],Can delete production and backups,[Names],[Name],Yes,Security key,Yes,[Process],No,Just-in-time,[YYYY-MM-DD],[YYYY-MM-DD]
` },
  "payment-change-procedure": { name: "Payment and bank-detail change procedure", file: "payment-change-procedure.md", desc: "A call-back rule for new or changed bank details and urgent payment requests, plus a log of checks.",
    body: `# Payment and bank-detail change procedure
Owner: [finance lead] | Approved: [date]

## The rule
1. Any new payee, changed bank details or unusual urgent payment request is verified **by phone, using a number we already hold**, never a number in the request.
2. Payments over [amount] or to a new payee need a second approver.
3. Nobody is penalised for delaying a payment to verify it, including requests that appear to come from leadership.
4. Suspected fraud: stop, do not reply to the message, tell [security owner] and call the bank immediately.

## Verification log
| Date | Supplier / payee | Change requested | Verified by | Number called (from where) | Outcome |
|------|------------------|------------------|-------------|----------------------------|---------|
| [YYYY-MM-DD] | [Supplier] | New account | [Name] | From signed contract | Confirmed |
` },
  "access-request-log": { name: "Access request and grant log", file: "access-request-log.csv", desc: "Every grant recorded with who asked, who approved, what level and when it expires. Most identity tools can export this.",
    body: `Date requested,Person,System,Access level / role,Business reason,Requested by,Approved by (system owner),Granted by,Date granted,Expiry or review date,Date removed,Ticket / link
[YYYY-MM-DD],[Name],[System],Read-only,Support rota,[Manager],[Owner],[Admin],[YYYY-MM-DD],[YYYY-MM-DD],,[Link]
` },
  "change-record": { name: "Production change and release record", file: "production-change-record.md", desc: "What a reviewed production change must record, plus an emergency-change rule. Your pipeline and pull requests should generate most of this.",
    body: `# Production changes
Owner: [engineering lead] | Approved: [date]

## Every production change
- Reviewed by someone other than the author (branch protection enforces this).
- Deployed by the pipeline from a protected branch, not from a laptop.
- Traceable: commit, pull request, approver, pipeline run and build artifact.
- Rollback is known before release.

## Emergency changes
Allowed when [criteria]. Record them within [timeframe] and have them reviewed after the fact.

## Exceptions
Direct production access or manual deployment needs [approver] and is logged in the exceptions register.

## Change log (if not generated by tooling)
| Date | Change | Author | Reviewer | Pipeline run / artifact | Emergency? | Rolled back? |
|------|--------|--------|----------|-------------------------|------------|--------------|
| [YYYY-MM-DD] | [Summary] | [Name] | [Name] | [Link] | No | No |
` },
  "app-verification": { name: "Application security verification checklist", file: "app-security-verification.csv", desc: "Track ASVS or MASVS requirements per app: applicable, met, evidence. Copy requirement IDs from the current OWASP standard.",
    body: `App,Standard + version,Level,Requirement ID,Requirement (short),Applicable?,Status (met/partial/not met),Evidence (test/link),Owner,Target date,Notes
[App],OWASP ASVS [version],L1,[V-id],[Summary],Yes,Partial,[Automated test or review link],[Name],[YYYY-MM-DD],
[Mobile app],OWASP MASVS [version],L1,[MASVS-id],[Summary],Yes,Met,[MASTG test link],[Name],[YYYY-MM-DD],
` },
  "privacy-impact-assessment": { name: "Privacy impact assessment", file: "privacy-impact-assessment.md", desc: "For new or changed processing of personal information. Adapt to the OAIC, GDPR DPIA or local guidance that applies to you.",
    body: `# Privacy impact assessment: [project]
Owner: [name] | Privacy reviewer: [name] | Date: [date]

## 1. Describe the processing
What personal information, about whom, from where, for what purpose, which systems and recipients, which countries, retained for how long.

## 2. Necessity and proportionality
Why each item is needed. What you could avoid collecting. Lawful basis or consent where relevant.

## 3. Risks to individuals
| Risk | Likelihood | Severity | Mitigation | Residual risk | Owner |
|------|------------|----------|------------|---------------|-------|
| [Over-collection] | [L/M/H] | [L/M/H] | [Action] | [L/M/H] | [Name] |

## 4. Decision
Proceed / proceed with changes / do not proceed. Approved by [name], [date]. Review when the processing changes.
` },
  "control-assessment": { name: "Control self-assessment and statement of applicability", file: "control-assessment.csv", desc: "One row per framework control: applies, how it is met, evidence, gaps. Use it before an external assessment or certification audit.",
    body: `Framework + version,Control ID,Control (short),Applicable?,Justification if excluded,How we meet it (work item / tool),Implementation status,Evidence location,Owner,Gap / action,Target date,Last assessed
[ISO 27001:2022],[A.5.15],Access control,Yes,,Role access matrix + SSO,Implemented,[Link],[Name],,,[YYYY-MM-DD]
[Essential Eight],[Patch applications ML2],Patch applications,Yes,,Patch timeframes + MDM reporting,Partial,[Link],[Name],[Gap],[YYYY-MM-DD],[YYYY-MM-DD]
` },
  "pentest-scope": { name: "Penetration test scope and remediation tracker", file: "pentest-scope.md", desc: "Agree scope, rules and contacts with the tester, then track every finding to closure and retest.",
    body: `# Penetration test: [period]
Owner: [name] | Tester: [firm] | Dates: [start–end]

## Scope
- In scope: [apps, APIs, environments, IP ranges, mobile builds]
- Out of scope: [systems, techniques such as denial of service or social engineering]
- Test accounts and roles provided: [list]
- Third-party permissions obtained: [cloud/SaaS providers where required]

## Rules of engagement
Testing windows, emergency stop contact, handling of any data accessed, report confidentiality.

## Contacts
Technical: [name, phone] | Escalation: [name, phone]

## Findings
| ID | Title | Severity | Owner | Fix due | Fixed | Retested | Accepted risk? |
|----|-------|----------|-------|---------|-------|----------|----------------|
| [ID] | [Title] | [High] | [Name] | [YYYY-MM-DD] | | | |
` },
  "insurance-readiness": { name: "Cyber insurance and residual risk review", file: "cyber-insurance-review.md", desc: "What the proposal form will ask, what the policy actually covers, and which risks you are accepting instead.",
    body: `# Cyber insurance and residual risk
Owner: [name] | Broker: [name] | Renewal: [date]

## Proposal form answers (keep evidence)
| Question | Answer | Evidence |
|----------|--------|----------|
| MFA on email and remote access? | [Yes/No] | [Link] |
| Backups tested and offline/immutable? | [Yes/No] | Restore test log |
| EDR on all endpoints? | [Yes/No] | [Link] |
| Incident response plan? | [Yes/No] | Incident response plan |

Answer accurately: an incorrect proposal can void cover.

## Policy check
Limits, sub-limits, excess, waiting period, exclusions (war, unpatched systems, social engineering/payment fraud), required panel firms, notification time.

## Risks retained
| Risk | Why not insured / mitigated | Accepted by | Date |
|------|-----------------------------|-------------|------|
| [Risk] | [Reason] | [Name] | [YYYY-MM-DD] |
` },
  "decision-record": { name: "Security decision record", file: "security-decision-record.md", desc: "One page for choices like workspace models, licences or SSO scope: options, decision, cost and review date.",
    body: `# Decision: [title]
Status: proposed / approved | Owner: [name] | Approved by: [name] | Date: [date] | Review by: [date]

## Context
What problem, which information classifications and roles, which requirements or framework goals apply.

## Options considered
| Option | Covers | Cost (setup / yearly) | Effort | Drawbacks |
|--------|--------|-----------------------|--------|-----------|
| [Option A] | [Controls] | [$] | [Days] | [Notes] |
| [Option B] | | | | |

## Decision
What we chose and what we are deliberately not doing.

## Consequences
Rollout steps, exceptions, what we will measure, when we revisit.
` },
  "log-sources": { name: "Log source and retention register", file: "log-sources.csv", desc: "Which systems send logs where, how long they are kept, who can delete them and what alerts on them.",
    body: `Source system,Events collected,Destination,Retention,Who can delete or alter,Tamper protection,Alerts / detections,Owner,Last verified flowing
[Identity provider],Sign-ins + admin changes,[SIEM / log store],[Period],[Role],[Write-once / separate account],Impossible travel; new admin,[Name],[YYYY-MM-DD]
[Cloud provider],Control-plane audit logs,[Log store],[Period],[Role],[Separate account],Root/owner use; logging disabled,[Name],[YYYY-MM-DD]
` },
  "findings-tracker": { name: "Vulnerability and findings tracker", file: "findings-tracker.csv", desc: "One place for findings from scanners, CI, secret scanning, breach checks and cloud posture tools, with owner and due date.",
    body: `Date found,Source (scanner/CI/report),Asset / repo,Finding,Severity,Owner,Due date (from patch timeframes),Status,Fixed date,Exception ID,Notes
[YYYY-MM-DD],[Dependency scan],[Repo],[Package CVE],High,[Name],[YYYY-MM-DD],Open,,,
[YYYY-MM-DD],[Breach check],[Domain],[Leaked staff credential],High,[Name],[YYYY-MM-DD],Password reset,,,
` },
  "device-baseline": { name: "Device security baseline", file: "device-security-baseline.md", desc: "The settings every managed device must have, per platform, and how each is enforced and checked.",
    body: `# Device security baseline
Owner: [name] | Approved: [date] | Applies to: devices in the device and workspace inventory

| Setting | macOS | Windows | Mobile | Enforced by | Checked by |
|---------|-------|---------|--------|-------------|------------|
| Automatic OS and app updates | On | On | On | [MDM] | [Report] |
| Disk encryption, key escrowed | FileVault | BitLocker | Default | [MDM] | [Report] |
| Screen lock | ≤ [5] min | ≤ [5] min | ≤ [2] min | [MDM] | |
| Firewall | On | On | n/a | [MDM] | |
| Standard user day to day | Yes | Yes | n/a | [MDM] | Exceptions register |
| Malware protection / EDR | [Product] | [Product] | n/a | [MDM] | [Console] |
| Office macros from internet | n/a | Blocked | n/a | [Policy] | |
| Attack surface reduction rules | n/a | [Rules + mode] | n/a | [Policy] | |
| Managed browser + extension allowlist | [Browser] | [Browser] | | [Policy] | |

Exceptions: recorded in the exceptions register with an owner and expiry.
` },
  "training-plan": { name: "Security learning plan and record", file: "security-learning-plan.csv", desc: "Who gets which security learning, how often, and a record that it happened.",
    body: `Audience / role,Topic,Format,Frequency,Owner,Last delivered,Attendance / completion,Next due
Everyone,Phishing and reporting,[Session / course],Yearly + new starters,[Name],[YYYY-MM-DD],[x/y],[YYYY-MM-DD]
Engineers,Secure coding (ASVS topics),[Workshop],Yearly,[Name],[YYYY-MM-DD],[x/y],[YYYY-MM-DD]
Finance,Payment fraud,[Briefing],Yearly,[Name],[YYYY-MM-DD],[x/y],[YYYY-MM-DD]
Admins,Privileged access and incident first steps,[Session],Yearly,[Name],[YYYY-MM-DD],[x/y],[YYYY-MM-DD]
` },
};
