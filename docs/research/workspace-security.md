# Workspace security and framework requirements

Verified 16 December 2026. This note supports content decisions, rather than certifying any deployment.

## Device ownership is separate from security

The reviewed requirements do not establish a universal rule that every employee must receive a company-owned physical laptop. Buying hardware also does not establish that it is configured, patched or restricted correctly. The map should describe the controls and access needed for each role, then explain deployment choices.

## Cyber Essentials

NCSC's **Requirements for IT Infrastructure v3.3, April 2026**, defines devices to include physical and virtual equipment, including thin clients. User-owned devices accessing organisational data or services are in scope. Devices used solely for native voice, native text or MFA applications have a limited exclusion. The default includes corporate and BYOD remote-working devices. A scope excluding end-user devices is unacceptable. Cloud services cannot be excluded, and the applicant remains responsible for ensuring controls are implemented. Central management simplifies consistent implementation, but BYOD is permitted. The certification body must agree scope before assessment. Third-party device rules differ from employee BYOD, but excluded devices still require appropriate configuration. See pages 4 and 6–12 of the [v3.3 requirements](https://www.ncsc.gov.uk/files/cyber-essentials-requirements-for-it-infrastructure-v3-3.pdf).

**Content implication:** do not promise that VDI, browser access or remote browser isolation removes the employee's client from Cyber Essentials scope. An assessor should confirm the actual architecture and boundary against the current scheme requirements.

## Essential Eight and privileged administration

ASD's **Essential Eight maturity model, November 2023**, requires separate privileged and unprivileged operating environments at Maturity Levels One, Two and Three. At Two and Three, a privileged environment must not be virtualised inside an unprivileged environment; administrative activities use jump servers. Three adds Secure Admin Workstations. Authorised online administration is possible, with privileged access limited to the services required for the task. See the comparative table on pages 28–29 and level-specific requirements in the [model](https://www.cyber.gov.au/sites/default/files/2025-03/PROTECT%20-%20Essential%20Eight%20maturity%20model%20%28November%202023%29.pdf).

ASD's **FAQ, reviewed 28 October 2024**, explicitly says dedicated physical workstations are not strictly required for Secure Admin Workstations. The aim is to minimise the privileged environment's attack surface. Compensating controls require demonstrated equivalent protection. The Essential Eight was designed for internet-connected IT networks, and other environments can need different mitigations. See [the FAQ's implementation and administrative privilege sections](https://www.cyber.gov.au/publication/essential-eight-maturity-model-faq).

**Content implication:** a separate admin laptop is a straightforward implementation choice, not the universal definition of a secure admin environment. A local admin VM on an ordinary workstation fails the specific Two/Three virtualisation rule. A remotely hosted admin workspace needs architectural assessment; the rule does not establish blanket approval for accessing it from a compromised or untrusted client.

ASD now also publishes **ASD Essentials for enterprise IT**, which evolves the Essential Eight and scopes and assesses outcomes differently. Keep its requirements distinct from Essential Eight maturity claims. See [ASD's transition guidance](https://www.cyber.gov.au/essentials/publication/transitioning-from-the-essential-eight).

## Browser-only access and remote workspaces

NCSC's [BYOD deployment guidance](https://www.ncsc.gov.uk/collection/device-security-guidance/bring-your-own-device/action-4-deployment-approaches) explains that ordinary browser access can expose cached data, credentials and session tokens on the client. Rendering production data in a browser therefore still creates an endpoint dependency.

VDI, remote desktops and remote apps can reduce local storage and bulk data exposure. They retain client risks: malware can capture screens, record keys or inject input into the remote session. Strong authentication establishes identity, without establishing that the device is uncompromised. Remote access infrastructure also needs secure configuration. These are risk reductions, not complete isolation from the client.

## Recommended map language

Use **"Choose and secure the workspace for each role"** rather than **"Buy company devices"**. Explain who needs ordinary SaaS access, local development, sensitive data access, production administration or specialist hardware. For each, record:

- The physical client and the local or remotely hosted work environment.
- Required configuration, update and malware controls, access restrictions and evidence.
- Where data, credentials and sessions can be exposed.
- Download, clipboard, drive and other transfer permissions, where available.
- Who maintains the environment and what happens when access is revoked.

Offer managed company devices, appropriately managed BYOD and controlled remote workspaces as options with different operating commitments. Treat privileged production access as a stronger trust requirement, even when the administrative interface runs in a browser. Product selection alone does not establish framework compliance.
