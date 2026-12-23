# EFTS Missing Cats — technical design

**Status:** Real product proposed; local fictional UI demonstration implemented  
**Initial service area:** Drummondville, Quebec  
**Product:** Free public missing-cat notices, community sightings, and notice closure, with a private moderation board.

## 1. Goals and scope

- Help the public find and report missing cats within Drummondville.
- Support creating a notice, submitting a sighting, and resolving a notice.
- Keep reporter use anonymous: no registration, name, email, or payment is required.
- Limit state-changing access to 14 concurrent, time-limited public leases; each lease ends after 15 minutes, and the same browser identifier is blocked from another lease for 30 minutes.
- Restrict the moderation board and privileged actions to named staff accounts authenticated through SSO.
- Minimize operating cost while using managed services, monitored health, backups, and safe retry behavior.
- Provide an intuitive, accessible first-use explanation and prevent user-uploaded harmful imagery, abusive comments, and misleading claims from being presented as verified facts.

Not in the initial release: other municipalities, payments, public accounts, free-form public comments, photo uploads, geolocation tracking, and user-to-user messaging.

## 2. Important design decisions and boundaries

### Public anonymity and the 14-user limit

The public does not receive one of 14 shared login accounts. Shared credentials make attribution, revocation, and password control unsafe. Instead, the server grants up to 14 atomic, concurrent **interaction leases**. A lease expires exactly 15 minutes after issue and does not extend or release early; this preserves a predictable 30-minute cooldown after expiry even if the browser closes. A user cannot obtain another lease until 30 minutes after their lease expires.

On first write action, the server creates a cryptographically random, opaque browser identifier and sets it in a first-party `Secure`, `HttpOnly`, `SameSite=Lax` cookie. The 14 active slots are represented by one fixed lease-pool entity and updated with an ETag compare-and-swap, so concurrent app replicas cannot over-allocate a slot. Store only a keyed hash of the identifier for the active lease. Put the cooldown-until timestamp in a short-lived, integrity-protected cookie; do not retain a separate user history. Do not use IP address, browser fingerprint, or precise location as a persistent identity. A person can clear or change browsers and thereby evade an anonymous cooldown; do not claim this mechanism proves a human's real-world identity. Use CAPTCHA, short-lived IP-based rate limits, duplicate detection, and moderation as layered abuse controls. IP data is sensitive: avoid application logging, use only where necessary for abuse throttling, and set an approved short retention period.

Browsing published notices should remain available when all 14 write leases are occupied. A lease limits create/sighting/closure interactions, not public reading.

### Authentication and authorization

- **Public users:** anonymous, protected by server-issued lease, CAPTCHA, validation, and rate limits. No SSO or user-managed password.
- **Moderators and administrators:** named municipality-approved accounts using Microsoft Entra ID OIDC SSO, MFA, and role/group authorization. The board is never public.
- **Password lifecycle:** the application has no password field, password storage, or password-change/reset flow. Configure the identity provider so only administrators can reset staff passwords; users cannot change or reset them through this product.
- **14 staff accounts:** if the municipality means 14 named staff accounts as well as 14 public concurrent leases, provision the staff accounts individually in the identity provider. Do not share them. Enforce the public lease cap separately.

| Action | Public lease + CAPTCHA | Moderator | Administrator |
| --- | --- | --- | --- |
| Read public notices | No | Yes | Yes |
| Create a missing notice | Yes | Optional | Optional |
| Submit a sighting | Yes | Optional | Optional |
| Request notice closure | Yes, plus closure proof | Yes | Yes |
| Review, hide, or restore content | No | Yes | Yes |
| Manage roles and application settings | No | No | Yes |

Authorization is enforced by the server on every operation; hiding a button is not an access control.

### Safe closure and sightings

A public notice reference is an identifier, **not proof of authority**. Creation returns a high-entropy public reference and a separate one-time closure secret. Store only a hash of the closure secret, explain that the user must keep it, and never include it in public notice data or logs. Closure requires the reference, closure secret, a valid lease, and CAPTCHA. If a secret is lost, the user can submit a closure request for moderator review; knowledge of the public reference alone must never close a notice.

Display community sightings as **unverified reports**, with an approximate area and server-generated time. Do not present a report as confirmed fact. Rate-limit per lease and per network, detect duplicate submissions, allow users to report abuse, and provide a moderator review queue. Avoid free-form comments in the initial version; use structured sighting fields with strict length/format validation.

### Imagery and fraud

Do not accept or display user-uploaded images in the MVP. Use approved, locally hosted decorative assets only. If uploads are later approved, require server-side size/type checks, safe image decoding and re-encoding, malware scanning, quarantine, moderation before publication, and private storage with short-lived delivery URLs. Never trust file extensions or browser MIME types.

The service is free and must not request or process payment. State this plainly in the first-use story and on notices. Warn users not to send money or disclose financial details in response to a sighting. Provide a report-abuse path, moderation audit records, rate limits, and a way to flag duplicate or suspicious notices. CAPTCHA alone does not establish truth or prevent fraud.

### First-use storyboard

Use a short, skippable and accessible explanation before the first write action:

1. **Area:** explain that the initial service is for Drummondville only; request a neighborhood or nearby intersection, not device location or a home address.
2. **Privacy:** explain that no account or personal details are required; a random browser cookie is used for temporary access and abuse prevention. Offer a concise privacy notice.
3. **Fair use:** explain that the service is free, sightings are unverified, public comments and images are not accepted, and suspicious behavior can be reported.
4. **Temporary access:** explain the 15-minute interaction lease and 30-minute cooldown in plain language before issuing a lease.

Do not require the storyboard just to browse public notices. Make it keyboard operable, screen-reader announced, localized in French and English at minimum, and dismissible without losing user-entered data.

## 3. Proposed architecture

### Technology and trust boundaries

- **UI:** .NET 10 LTS Blazor Web App, hosted with the ASP.NET Core BFF on the same origin. Use Interactive WebAssembly where client interactivity is needed; keep all secrets and authoritative checks on the server.
- **BFF/application:** ASP.NET Core endpoints, explicit DTO validation, authorization policies, lease service, notice/sighting use cases, CAPTCHA verification, and moderation workflow.
- **Persistence:** Azure Table Storage with a single ETag-protected lease-pool entity for the 14 slots and conditional updates for notice state. Lease acquisition must re-read and re-evaluate after a bounded ETag conflict; never allocate a slot using an in-process counter. If transactional query needs outgrow Table Storage, revisit Azure SQL before adding cross-table consistency assumptions.
- **Hosting:** Azure Container Apps with HTTPS ingress, managed identity, and a small minimum replica count. Keep state out of the container filesystem and process memory.
- **Identity:** Microsoft Entra ID for staff SSO, with MFA and role/group claims. CAPTCHA is a server-to-server integration for public mutations.
- **Observability:** Application Insights and Log Analytics for health, latency, error rates, lease saturation, CAPTCHA failures, and moderation backlog. Do not log raw IPs, cookie identifiers, closure secrets, CAPTCHA tokens, or notice free text.

The Bicep sample is a starting point for a container app, a storage account, and monitoring. It does not create an identity tenant, CAPTCHA account, Key Vault/shared cookie-protection keys, custom-domain certificate/DNS, backup policy, private endpoints, image pipeline, or production network perimeter.

### C4 level 1 — system context

```mermaid
C4Context
  title System Context — EFTS Missing Cats (Drummondville)
  Person(publicUser, "Public visitor", "Browses notices and uses a temporary anonymous lease to submit a notice, sighting, or closure.")
  Person(moderator, "Municipal moderator", "Uses staff SSO to review, hide, and resolve reported content.")
  Person(admin, "Application administrator", "Manages staff roles and approved application settings.")
  System(product, "EFTS Missing Cats", "Free, anonymous public missing-cat notice service restricted to Drummondville.")
  System_Ext(identity, "Microsoft Entra ID", "Staff OIDC SSO, MFA, and role/group identity.")
  System_Ext(captcha, "CAPTCHA provider", "Server-side verification for public write actions.")
  System_Ext(monitoring, "Azure Monitor", "Application telemetry, alerting, and platform diagnostics.")
  Rel(publicUser, product, "Browses and submits allowed actions", "HTTPS")
  Rel(moderator, product, "Reviews content and reports", "HTTPS + OIDC")
  Rel(admin, product, "Manages roles and settings", "HTTPS + OIDC")
  Rel(product, identity, "Authenticates staff and reads assigned roles", "OIDC")
  Rel(product, captcha, "Verifies short-lived challenge tokens", "TLS server-to-server")
  Rel(product, monitoring, "Sends minimized telemetry", "Azure Monitor")
```

### C4 level 2 — containers

```mermaid
C4Container
  title Container Diagram — EFTS Missing Cats
  Person(publicUser, "Public visitor", "Anonymous visitor using a temporary lease.")
  Person(staff, "Moderator / administrator", "Named staff member.")
  System_Ext(identity, "Microsoft Entra ID", "Staff OIDC SSO and MFA.")
  System_Ext(captcha, "CAPTCHA provider", "Public mutation challenge.")
  System_Ext(monitoring, "Azure Monitor", "Logs, metrics, traces, and alerts.")
  System_Boundary(system, "EFTS Missing Cats") {
    Container(browser, "Blazor UI", "Blazor WebAssembly", "Accessible public notice board, create/sighting/closure flows, and staff moderation UI.")
    Container(api, "ASP.NET Core BFF", ".NET 10", "Same-origin API, OIDC callbacks, authorization, CAPTCHA verification, lease enforcement, validation, and use cases.")
    ContainerDb(store, "Product data", "Azure Table Storage", "Notices, a fixed lease-pool entity, active lease hashes, moderation state, and minimized audit metadata.")
  }
  Rel(publicUser, browser, "Uses", "HTTPS")
  Rel(staff, browser, "Uses board", "HTTPS")
  Rel(browser, api, "Calls same-origin operations", "HTTPS + secure cookies")
  Rel(api, store, "Reads/writes with managed identity and conditional ETags", "Azure Storage")
  Rel(api, identity, "OIDC authentication and role claims", "TLS")
  Rel(api, captcha, "Verifies challenge tokens", "TLS server-to-server")
  Rel(api, monitoring, "Emits minimized telemetry", "Azure Monitor")
```

### C4 level 3 — BFF components

```mermaid
C4Component
  title Component Diagram — ASP.NET Core BFF
  Container_Boundary(api, "ASP.NET Core BFF") {
    Component(publicApi, "Public API endpoints", "ASP.NET Core minimal APIs", "Accept validated notice, sighting, closure request, browse, and lease operations.")
    Component(staffApi, "Staff API endpoints", "ASP.NET Core endpoints", "Expose moderation and administration operations behind server authorization policies.")
    Component(auth, "Staff authentication and policies", "OIDC + ASP.NET Core authorization", "Validates Entra ID sign-in, MFA/role claims, and per-action permissions.")
    Component(lease, "Lease and cooldown service", "Application service", "Atomically allocates one of 14 slots, expires at 15 minutes, and validates the signed 30-minute cooldown cookie.")
    Component(notices, "Notice and sighting use cases", "Application services", "Validates Drummondville scope, references, state transitions, duplicate controls, and unverified sighting semantics.")
    Component(moderation, "Moderation service", "Application service", "Queues reports, hides/restores content, and records minimal staff audit events.")
    Component(captchaVerifier, "CAPTCHA verifier", "Provider adapter", "Verifies one-time challenge tokens server-side and maps provider failures safely.")
    Component(repository, "Product data repository", "Azure Tables adapter", "Persists notices and leases with ETag conditional writes and bounded retry.")
    Component(telemetry, "Telemetry and health", "OpenTelemetry / Azure Monitor", "Exports privacy-minimized metrics, traces, structured events, and readiness/liveness.")
  }
  ContainerDb(store, "Product data", "Azure Table Storage", "Notice, lease, and moderation entities.")
  System_Ext(identity, "Microsoft Entra ID", "Staff OIDC provider.")
  System_Ext(captcha, "CAPTCHA provider", "Challenge verification endpoint.")
  System_Ext(monitoring, "Azure Monitor", "Telemetry backend.")
  Rel(publicApi, lease, "Acquires/validates lease")
  Rel(publicApi, notices, "Executes public use cases")
  Rel(publicApi, captchaVerifier, "Verifies public mutations")
  Rel(staffApi, auth, "Requires role policy")
  Rel(staffApi, moderation, "Executes staff actions")
  Rel(auth, identity, "OIDC")
  Rel(lease, repository, "Reads and CAS-updates the lease pool")
  Rel(notices, repository, "Persists and reads state")
  Rel(moderation, repository, "Persists moderation state")
  Rel(captchaVerifier, captcha, "TLS verification")
  Rel(repository, store, "Managed identity + ETag")
  Rel(telemetry, monitoring, "Privacy-minimized telemetry")
```

## 4. Key flows and API

All endpoints are same-origin, HTTPS-only, JSON where applicable, and return `ProblemDetails` errors without internal details. Enforce payload size, strict validation, anti-forgery protections for staff cookie-authenticated mutations, idempotency for retriable writes, and server-side rate limits.

| Operation | Suggested route | Authorization |
| --- | --- | --- |
| Browse active notices | `GET /api/v1/notices?area=...` | Public read |
| Start a write session | `POST /api/v1/leases` | CAPTCHA / rate limit; returns lease and cooldown cookies |
| Create notice | `POST /api/v1/notices` | Valid lease + CAPTCHA |
| Submit sighting | `POST /api/v1/notices/{reference}/sightings` | Valid lease + CAPTCHA |
| Request closure | `POST /api/v1/notices/{reference}/closure` | Valid lease + CAPTCHA + closure secret |
| Report suspicious content | `POST /api/v1/notices/{reference}/reports` | Valid lease + CAPTCHA |
| List moderation queue | `GET /api/v1/staff/moderation` | Moderator or administrator |
| Moderate a report | `POST /api/v1/staff/moderation/{id}/decision` | Moderator or administrator |
| Manage application settings | `PUT /api/v1/staff/settings` | Administrator |

Never return a closure secret from a later read endpoint. A CAPTCHA outage should fail closed for write actions with a clear retry message; browsing remains available. On storage contention, retry only bounded ETag conflicts; report exhaustion as a temporary service error, not success.

## 5. Data minimization and retention

| Data | Purpose | Proposed handling |
| --- | --- | --- |
| Notice text and approximate neighborhood | Help locate a missing cat | Validate length; no home addresses; public only after required checks/moderation policy |
| Random browser ID | Short-lived lease and cooldown | Secure first-party cookie; server stores keyed hash only while a lease is active |
| Lease slot and timestamps | Enforce 14 concurrent 15-minute leases | One aggregate entity updated by ETag; expired slots are reclaimed on the next acquisition |
| Cooldown timestamp | Enforce 30 minutes after lease expiry | Integrity-protected cookie; no separate user history retained |
| Closure-secret hash | Prove authority to close a notice | One-time secret displayed once; store hash only; expire with notice |
| CAPTCHA verification outcome | Abuse defense | Store outcome/reason code only where necessary; never store token |
| Staff identity and moderation action | Accountability | Identity comes from Entra; keep minimal audit event with approved retention |
| Network data | Supplemental abuse throttling | Do not use as identity; keep out of app logs; short, documented retention only |

Before launch, obtain municipal privacy/legal review for Quebec privacy obligations, notice visibility, retention/deletion, data residency, privacy notice and consent, CAPTCHA provider transfers, and incident handling. The table above is a proposed minimization policy, not a legal determination.

## 6. Reliability, monitoring, and cost

- Run one small minimum replica to avoid scale-to-zero cold starts; permit a small maximum for bursts. The starter Bicep uses one minimum and two maximum replicas. One replica and one region do **not** guarantee availability during a region or platform outage.
- Use managed identity; no storage account keys or service principal secrets in app settings. Keep CAPTCHA secrets in a managed secret store (for example Key Vault) and grant the app identity only read access.
- Persist and share ASP.NET Core Data Protection keys through an approved managed store such as Key Vault so replicas can validate the same cooldown cookie; do not use per-container ephemeral signing keys.
- Use one Azure Table Storage lease-pool entity with conditional writes for seat allocation. Expired leases are reclaimed by server time; clients cannot choose, release early, or extend expiry. A signed cooldown cookie carries the 30-minute post-expiry restriction without a persistent user table; cookie deletion remains an explicit anonymity limitation.
- Keep user-facing operations short and idempotent. Use bounded retries and explicit transient errors. Add an outbox/queue only when asynchronous moderation or notification is approved.
- Monitor availability, p50/p95 latency, 4xx/5xx rates, CAPTCHA rejection/provider availability, number of occupied slots, lease contention, storage throttling, and moderation queue age. Alert on sustained failures and full lease saturation.
- Use readiness/liveness health endpoints and a deployment smoke check. Retain platform diagnostics and application telemetry only as long as operationally needed.
- Enable storage recovery/soft-delete and verify restore procedures. Define recovery point/time objectives and a second-region recovery plan before describing the service as disaster tolerant.
- Control costs with consumption hosting, low initial replica limits, retention limits, and budget alerts. Confirm regional pricing, Entra licensing, CAPTCHA terms, logging ingestion, and storage redundancy before choosing a budget.

## 7. Security and accessibility acceptance checklist

- HTTPS only, secure cookies, same-origin API, CSRF protection for staff mutations, restrictive security headers/CSP, and no secrets in frontend assets.
- CAPTCHA is verified on the server and combined with rate limiting, size limits, duplicate prevention, and human moderation.
- Public notice references are not authorization credentials; closure requires a separate secret or staff review.
- Staff routes enforce Entra role policies server-side; MFA is required for staff; no app-managed passwords or shared accounts.
- No user image upload or free-form public comment in the initial release.
- Notice and sighting content is encoded on output and treated as untrusted; users can flag content; moderators can hide it quickly.
- Meet WCAG 2.2 AA: keyboard operation, visible focus, accessible labels/errors, screen-reader status announcements, non-color status cues, reduced motion, sufficient contrast, and accessible CAPTCHA alternative.
- First-use content describes anonymity limits, cookie purpose, geography, lease/cooldown, unverified sightings, and free service without claiming that an anonymous identifier uniquely identifies a person.

## 8. Delivery and unresolved approvals

The pipeline at `.github/workflows/missing-cats.yml` builds and tests the local demonstration; it deliberately does not deploy. The future real service needs a separately reviewed release pipeline using GitHub OIDC, a protected production environment, an Azure federated credential with least privilege, immutable images, and rollback and smoke checks.

Before implementation or public launch, product and municipal owners must approve:

1. Whether the 14 limit is strictly 14 concurrent public write sessions, 14 staff identities, or both. This design treats them as separate controls.
2. Whether staff SSO is Microsoft Entra ID and which staff groups map to moderator/administrator roles.
3. Confirm the lease starts at the first write-session request, is not released early (proposal), and enforces cooldown from expiry; agree on how lost cookies are explained.
4. Closure proof UX, notice expiry, moderation-before-publication policy, and false-sighting handling.
5. French/English wording, privacy notice, data-retention periods, accepted municipality boundaries, and incident contacts.
6. CAPTCHA provider, accessibility fallback, hosting region/data residency, RPO/RTO, and operational budget.

The sample infrastructure and workflow are intentionally not production approval. Validate the Bicep against the selected Azure region and actual image/project, review the security posture, and test restore and deployment rollback before launch.
