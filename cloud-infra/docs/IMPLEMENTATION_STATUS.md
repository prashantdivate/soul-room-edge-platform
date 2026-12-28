# Implementation Status

## Implemented

* Modular Go control-plane foundation with API, gateway, worker, admin, seed
  command entry points.
* Tenant-aware in-process repository and PostgreSQL migration schema.
* Local password authentication with salted PBKDF2-HMAC-SHA256 fallback,
  server-side sessions, API-token model, lockout fields, and audit hooks.
* Centralized RBAC permissions and role bindings.
* Enrollment tokens, development CA, unique device IDs and certificates.
* Device registry, gateway/downstream representation, heartbeat, presence,
  telemetry ingestion, inventory snapshots.
* Typed job creation, expiry, idempotency fields, offline queue status, results.
* Artifacts, applications, deployments, OTA campaigns, alerts, notifications,
  quotas, and audit records in the data model.
* REST/OpenAPI sketch, protobuf contract, Docker Compose, Helm, Terraform,
  backup/restore scripts, and a responsive operations console with distinct
  workflows for every primary navigation area.
* Compose service image can start `control-api`, `device-gateway`, or `worker`
  through per-service commands.
* Pinned self-hosted ShellHub Community Edition stack, persistent signing keys
  and database, tenant-device SSHID mapping, RBAC-gated embedded portal, and
  audit event.
* Lightweight local Compose topology: the combined platform binary and durable
  JSON store avoid unused application PostgreSQL, MinIO, and Mailpit services;
  ShellHub retains its required database and coordination services.
* Permission-aware navigation and data loading, remembered expandable sidebar,
  focus-scoped Ctrl/Cmd+K page search, and lazy-loaded fleet mapping rendered
  by MapLibre GL with modern OpenStreetMap vector data.
* Package inventory with official project artwork where available and a clear
  system-package fallback for packages without published artwork. Advisory
  scanning includes in-product setup, verification, and air-gap instructions.
  Device resource charts preserve precision and use independent scales.
* Capability-gated OTA campaigns for Mender, RAUC, OSTree, SWUpdate, Flatpak,
  and device-provided adapter plugins, with pilot-first delivery, explicit
  promotion, signed release metadata, and rebooting job state. OSTree campaigns
  distinguish signed static deltas from pinned-commit repository pulls and pass
  the remote, ref, commit, and optional deployment OS through the job contract.
* Tenant-scoped platform settings with owner-only RBAC, validation, persistent
  UI overrides, deployment-default reset, audit events, and safe read-only
  infrastructure visibility. Settings drive presence, telemetry, OTA,
  enrollment, and job behavior rather than acting as UI-only preferences.
* A first-class AI operations assistant with tenant-specific OpenAI, Anthropic,
  and OpenAI-compatible connections; AES-256-GCM credential storage; compact,
  on-demand fleet context; session-only conversations; permission-aware page
  guidance; and explicit, signed approval for a narrow allowlist of typed
  device jobs. The assistant makes no background provider requests and never
  receives raw logs, credentials, certificates, precise locations, users, or
  the full package inventory.
* AI device operations are gated by both current RBAC and agent-reported
  capabilities at proposal and approval time. Supported collection, advisory,
  and delayed reboot jobs have matching Linux-agent handlers; approval replay
  remains idempotent and all accepted actions are audit recorded.
* Repository-level CI, CodeQL, dependency and container vulnerability gates,
  weekly dependency updates, and multi-architecture GHCR image publication
  with SBOM and provenance metadata.

## Simulated or Interface-Only

* S3/MinIO object storage access is represented by artifact metadata and
  deployment manifests; production SDK integration is deferred.
* PostgreSQL migrations are complete for the MVP schema, while local tests use
  the in-process repository.
* OIDC, SAML, external PKI, malware scanning, and notification providers are
  interfaces/docs rather than wired production integrations.
* ShellHub account/namespace creation, device acceptance, and SSHID mapping are
  explicit administrator steps; shared identity and automatic mapping are not
  yet implemented.

## Deferred

* Generated protobuf clients.
* Full database driver wiring and migration runner.
* Production Argon2id hasher via `x/crypto` once dependencies are vendored.
* Production end-to-end browser coverage. The current web console uses the real
  development APIs and chart integration and is verified against the Compose
  environment.

## Local evaluation

The root quickstart launcher builds a separate Compose project with a real
containerized Linux agent, loopback networking and persistent device identity.
ShellHub and hardware OTA are outside this demo. Fleet > Add device shows
architecture-specific build instructions and flags localhost gateways.

## Guided setup

The standalone browser demo uses simulated devices. Lite runs the real device
gateway without bundled ShellHub. Fleet overview guides the first login and
Add device links to the portable systemd installer with CPU detection.
