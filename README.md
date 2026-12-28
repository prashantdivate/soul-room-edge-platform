# Soul Room — self-hosted fleet management for embedded Linux

Monitor Linux gateways, inspect software inventory and roll out over-the-air
(OTA) updates from one web console. Soul Room runs on your infrastructure.
The Linux agent supports Ubuntu, Debian and Yocto-based devices on x86-64,
ARM64 and ARMv7.

[**Try the interactive demo**](https://prashantdivate.github.io/soul-room-edge-platform/) · [Try the local lab](#quick-start) · [Connect a board](#connect-your-first-device) · [Yocto integration](./agent/docs/YOCTO_INTEGRATION.md) · [Documentation](./docs/README.md)

![Soul Room device health showing CPU, memory and disk telemetry from the Linux lab agent](./docs/assets/lab-health.png)

## Explore in a browser

Diagnose a busy collector, reconnect an offline gateway and preview a one-device
OTA rollout in the [interactive demo](https://prashantdivate.github.io/soul-room-edge-platform/).
All six devices and their measurements are simulated in your tab. No sign-in
or Docker required. You can also open `demo/index.html` directly after cloning.

## Quick Start

**No board required.** The lab starts the console and a Linux container named
`lab-gateway`. It runs the real agent, enrolls it with a one-time token and
reports live measurements. You need Git and Docker with Linux containers and
Compose **2.24.4 or newer**. The first run downloads images and builds from source.

```sh
git clone https://github.com/prashantdivate/soul-room-edge-platform.git
cd soul-room-edge-platform
```

| Your terminal | Start the lab | Stop and keep data |
| --- | --- | --- |
| Linux, macOS or WSL | `sh platform.sh quickstart` | `sh platform.sh lab-stop` |
| Windows PowerShell | `.\platform.cmd quickstart` | `.\platform.cmd lab-stop` |

1. Open [the local console](http://localhost:3080) and sign in with
   `admin@soulroom.local` and `change-me-local`. These credentials are for the isolated lab only.
2. Look for **1 / 1** under **Connected now**. Allow a minute for the first report.
3. Choose **Open device health**, select **lab-gateway** and watch the charts
   change. A container may have no temperature sensor.

![Soul Room fleet overview with one connected Linux gateway after automatic enrollment](./docs/assets/lab-overview.png)

The lab publishes only the web console on loopback. It uses separate volumes,
skips ShellHub and does not expose a gateway for physical boards. Stop it before
starting the full stack on the same port. Keep the default lab account for
evaluation only. Do not expose this lab through a reverse proxy.

<details>
<summary>What if the lab does not start or the device is missing?</summary>

Check `docker compose version`, confirm Docker is running and free port 3080.
From the repository root, run `python cloud-infra/check_lab.py` with Python 3
to verify sign-in and the heartbeat. For startup errors, inspect the lab logs.

```sh
docker compose -p soul-room-quickstart -f cloud-infra/compose.yaml -f cloud-infra/compose.quickstart.yaml logs --tail 50 platform lab-device web-ui
```

</details>

## Connect Your First Device

Choose Lite or the full stack for a physical board. Each mode has separate
accounts, devices and storage. Run the following steps on your workstation.

### Configure your workstation

Copy the template once on a fresh checkout. If you already have a configuration, edit it in place.

```bash
# Linux, macOS, or WSL
cp cloud-infra/.env.example cloud-infra/.env
```

```powershell
# Windows PowerShell
Copy-Item -Path .\cloud-infra\.env.example -Destination .\cloud-infra\.env
```

<code>Copy-Item</code> is the PowerShell copy command. The value after
<code>-Path</code> is the supplied template; <code>-Destination</code> is the
new private configuration file. Open <code>cloud-infra/.env</code> and choose
the organization and first owner account:

```dotenv
SOULROOM_ORGANIZATION_NAME=Your Company
SOULROOM_ORGANIZATION_SLUG=your-company
SOULROOM_ADMIN_EMAIL=owner@your-company.com
SOULROOM_ADMIN_PASSWORD=choose-a-unique-password-with-12-or-more-characters
```

For a physical device, also set `SOULROOM_DEVICE_PUBLIC_HOST` to the DNS name
or LAN address that the device can reach. See
[physical-device networking](./cloud-infra/docs/RUNNING_LOCALLY.md#connect-a-physical-device).

### Lite for physical devices

After setting the owner email, a unique password and a reachable gateway hostname
in `cloud-infra/.env`, run `sh platform.sh lite` or `.\platform.cmd lite` in PowerShell.
Use Compose 2.24.4 or newer. Lite runs the console and platform without the
bundled ShellHub stack. It binds the console to loopback and publishes TCP 8443
for devices. Restrict gateway access to trusted networks. Use `lite-stop` with
the same launcher to stop it. Keep the configuration for restarts. The lab,
Lite and full stack have separate storage and share port 3080, so run one at a time.

### Start from the checked-out source

Run `sh platform.sh build` on Linux, macOS or WSL, or `.\platform.cmd build` in
PowerShell. Open [the console](http://localhost:3080) and sign in with the owner
account you configured. Existing volumes retain their original accounts.
Restrict network access to trusted clients and review the
[deployment guide](./cloud-infra/docs/ONPREM_ADMIN.md) before exposing services.

### Enroll the board

Open **Fleet → Add device**. Check that the gateway address is reachable
from the board. Download the CA, select the board architecture and follow the
build instructions. Generate the one-time token when the board is ready.

![Add device showing the gateway check and architecture-specific Linux agent build command](./docs/assets/lab-enrollment.png)

The screenshot shows the local lab warning. A physical board must use the
workstation's reachable address instead of localhost.

### Portable agent bundle

For mixed hardware, run this once at the repository root on your workstation.

```sh
docker build --target portable --output type=local,dest=agent/dist/portable agent
```

Place the CA from **Fleet → Add device** beside `pair.sh`. Transfer that folder
including all three subdirectories to the board over a trusted channel.
From that folder, run the command shown in Add device, replacing the example
gateway with the address of your own server.

```sh
sudo sh pair.sh https://gateway.example.org:8443
```

Paste the one-time token at the hidden prompt. The helper selects the x86-64,
ARM64 or ARMv7 bundle and starts the systemd service. Confirm the heartbeat
under **Fleet → Devices**. Use the Yocto guide for non-systemd images.

<details>
<summary>Manual agent build, installation and verification</summary>

### Build the matching agent bundle

Check the target architecture with `uname -m`, then build from the repository
root:

| `uname -m` result | Bundle |
| --- | --- |
| `x86_64` | `embedded-linux-amd64` |
| `aarch64` or `arm64` | `embedded-linux-arm64` |
| `armv7l` or `armv7` | `embedded-linux-armv7` |

If a [release](https://github.com/prashantdivate/soul-room-edge-platform/releases) includes your bundle, verify it against `SHA256SUMS` and skip the build.

```bash
# x86-64
docker build --target embedded-linux-amd64 --output type=local,dest=agent/dist/embedded-linux-amd64 agent

# 64-bit ARM, including Raspberry Pi 64-bit and i.MX8MP
docker build --target embedded-linux-arm64 --output type=local,dest=agent/dist/embedded-linux-arm64 agent

# 32-bit ARMv7
docker build --target embedded-linux-armv7 --output type=local,dest=agent/dist/embedded-linux-armv7 agent
```

Each output directory contains `edge-agent`, `edge-agentctl`, the default
configuration, a systemd unit, and `install.sh`.

Docker is not required to build the agent. With Go 1.27.5 or newer installed on
Linux, you can compile both binaries natively. From another operating system,
cross-compile with <code>GOOS=linux</code> and assemble the same installer
bundle. See
[Build the agent without Docker](./agent/README.md#option-1-build-directly-with-go)
for the exact commands.

### Install and enroll on the device

Copy the matching bundle and downloaded CA to a temporary directory on the
device, such as `/opt/soul-room-agent`, then run:

```bash
sudo sh install.sh \
  --endpoint https://SOUL_ROOM_HOST:8443 \
  --ca ./soul-room-dev-ca.pem \
  --token ONE_TIME_TOKEN \
  --name DEVICE_NAME
```

`SOUL_ROOM_HOST` must be the same reachable DNS name or IP address configured
for the platform. The installer does not create a dedicated Linux user. It
installs the binaries, preserves an existing device identity, enrolls the
device, and starts the systemd service.

### Verify the connection

```bash
sudo edge-agentctl -config /etc/edge-agent/config.yaml status
sudo systemctl status edge-agent
sudo journalctl -u edge-agent -f
```

A connected device appears under **Fleet > Devices** after its first
heartbeat. Inventory and telemetry come from the agent on the device.

Location reporting is intentionally disabled by default. Use the terminal UI
to select `static`, `gpsd`, or explicitly enabled IP-based location, then
restart the service:

```bash
sudo edge-agentctl -config /etc/edge-agent/config.yaml tui
sudo systemctl restart edge-agent
```

The complete workflow, including native builds and non-systemd image
integration, is in the [embedded Linux installation guide](./agent/docs/EMBEDDED_LINUX_INSTALLATION.md).
For an image-integrated device, continue with the [Yocto guide](./agent/docs/YOCTO_INTEGRATION.md)
or the [i.MX8MP example](./agent/docs/RUNNING_ON_YOCTO_IMX8MP.md).

</details>

## Frequently asked questions

**Can I use Soul Room on a Raspberry Pi?** Yes, on a supported Linux image.
Run `uname -m` on the Pi to choose the agent for the installed OS.

**Does every device need Docker?** No. The agent runs directly on Linux.
Docker builds and hosts the lab. See the [agent guide](./agent/README.md)
for native installation options.

**Can I use an existing Yocto OTA system?** Soul Room can coordinate updates
through supported adapters. The device needs a compatible updater, signing
trust and a tested recovery path. See [OTA adapters](./agent/docs/OTA_ADAPTERS.md).

**Where can I get help?** [Report an issue](https://github.com/prashantdivate/soul-room-edge-platform/issues)
with your OS, architecture and redacted logs, or [discuss a board integration](https://prashantdivate.github.io/services/).

## What Is Included

| Area | Current capability |
| --- | --- |
| Fleet | Enrollment, presence, hardware and OS inventory, gateways, telemetry, and device locations |
| Operations | Typed jobs, offline delivery, diagnostics, bounded log collection, deployments, and alerts |
| Updates | Capability-gated Mender, RAUC, OSTree, SWUpdate, Flatpak, and custom adapters with pilot-first rollout |
| Remote access | Bundled self-hosted ShellHub with outbound device tunnels and audited launch from Soul Room |
| Software posture | Debian/RPM package inventory and optional Trivy-backed vulnerability advisory scans |
| AI assistant | Optional OpenAI, Anthropic, or OpenAI-compatible operations copilot with compact fleet context and approval-gated typed actions |
| Administration | Tenant isolation, users and roles, platform settings, audit history, backup, and restore |
| Interface | Responsive React console, fleet search, charts, exports, and MapLibre/OpenStreetMap fleet mapping |

The cloud and agent deliberately reject capabilities a device does not report.
For OTA, installing an updater binary is not enough: the device image must also
provide the updater's signing trust, storage layout, boot integration, health
check, and rollback behavior. Read the [OTA adapter guide](./agent/docs/OTA_ADAPTERS.md)
before creating a production update campaign.

## Remote Access

ShellHub Community Edition is included in Compose; no external ShellHub account
or URL is required. On first use, open **Operations > Remote access**, create the
ShellHub administrator and namespace in the embedded setup screen, then install
the separate ShellHub agent only on devices that permit interactive access.

The Soul Room agent handles fleet inventory, telemetry, jobs, and OTA. The
ShellHub agent handles the remote SSH tunnel. See the [ShellHub guide](./cloud-infra/docs/SHELLHUB_INTEGRATION.md)
for device enrollment, ports, persistence, and production TLS requirements.

## AI Assistant

The top-level **AI Assistant** workspace can use OpenAI, Anthropic, or an
OpenAI-compatible local/private model. An organization owner connects the
provider from that page; no API key is required in `.env`.

Soul Room sends a compact tenant-scoped snapshot only when a user asks a
question. It does not send raw logs, credentials, certificates, precise
locations, remote-access identities, user records, or full package lists. The
model cannot directly change the platform: supported device jobs appear as a
separate operator approval and are revalidated by RBAC before they are queued.
See the [AI Assistant guide](./cloud-infra/docs/AI_ASSISTANT.md) for local-model
URLs, token controls, data boundaries, action safety, and backup requirements.

## Full stack commands


| Command | Purpose |
| --- | --- |
| `sh platform.sh install` / `.\platform.cmd install` | Pull published GHCR images and start the platform |
| `sh platform.sh up` / `.\platform.cmd up` | Start existing images |
| `sh platform.sh build` / `.\platform.cmd build` | Build images and start the platform |
| `sh platform.sh refresh` / `.\platform.cmd refresh` | Rebuild and recreate containers after source changes |
| `sh platform.sh down` / `.\platform.cmd down` | Stop containers and preserve data |
| `sh platform.sh status` / `.\platform.cmd status` | Show container and health status |
| `sh platform.sh logs` / `.\platform.cmd logs` | Follow platform logs |
| `sh platform.sh doctor` / `.\platform.cmd doctor` | Check Docker and validate Compose |

The normal stack starts the Soul Room console and control plane together with a
self-hosted ShellHub deployment. Fleet state is kept in Docker volumes and is
preserved by `down`, `restart`, and `refresh`.

## Data And Clean Installs

Local `.env` files, certificates, private keys, backups, generated device
identity, and file-backed platform state are ignored by Git. Docker volumes hold
registered devices, telemetry, jobs, events, certificates, and ShellHub state.
The full stack starts with an empty fleet on a new volume. The lab enrolls one container automatically.

### Reset a local installation

Use this only when all local platform and ShellHub data may be deleted:

```bash
docker compose -f cloud-infra/compose.yaml down -v
docker compose -f cloud-infra/compose.yaml up --build -d
```

The first command permanently removes local accounts, devices, telemetry,
jobs, events, certificates, and ShellHub records. Create a
[backup](./cloud-infra/docs/BACKUP_RESTORE.md) first when the data matters.

## Repository Layout

```text
agent/          Go edge agent, CLI, Linux packaging, Yocto recipes, and device docs
cloud-infra/    Go control plane, React console, Compose, Helm, Terraform, and cloud docs
docs/           Repository-level documentation index and screenshots
platform.sh     Cross-platform launcher for Linux, macOS, and WSL
platform.cmd    Windows launcher
```

Keeping agent and cloud code together makes protocol changes reviewable in one
place. Each component still has its own build, tests, README, and release
surface, so it can be split later if independent release cycles become useful.

## Documentation

Start with the [documentation index](./docs/README.md), or go directly to a
common task:

| Task | Guide |
| --- | --- |
| Run the platform locally | [Local platform guide](./cloud-infra/docs/RUNNING_LOCALLY.md) |
| Configure an on-premises installation | [On-premises administration](./cloud-infra/docs/ONPREM_ADMIN.md) |
| Understand the control plane | [System architecture](./cloud-infra/docs/SYSTEM_ARCHITECTURE.md) |
| Build, deploy, and configure the agent | [Agent guide](./agent/README.md) |
| Review detailed Linux installation | [Embedded Linux installation](./agent/docs/EMBEDDED_LINUX_INSTALLATION.md) |
| Integrate with Yocto | [Yocto integration](./agent/docs/YOCTO_INTEGRATION.md) |
| Configure update mechanisms | [OTA adapters](./agent/docs/OTA_ADAPTERS.md) |
| Configure remote access | [ShellHub integration](./cloud-infra/docs/SHELLHUB_INTEGRATION.md) |
| Configure the AI operations assistant | [AI Assistant](./cloud-infra/docs/AI_ASSISTANT.md) |
| Diagnose an offline agent | [Agent troubleshooting](./agent/docs/TROUBLESHOOTING.md) |
| Back up or restore data | [Backup and restore](./cloud-infra/docs/BACKUP_RESTORE.md) |
| Review security assumptions | [Cloud threat model](./cloud-infra/docs/THREAT_MODEL.md) and [agent threat model](./agent/docs/THREAT_MODEL.md) |

## Development Checks

```bash
docker build --target test agent
docker build -f cloud-infra/deploy/compose/service.Dockerfile --target test cloud-infra
docker compose -f cloud-infra/compose.yaml config
```

The React production build runs as part of the web image build.

## Automated Builds And Security

Repository-level GitHub Actions run Go and React tests, formatting checks,
cross-compilation, Compose validation, CodeQL analysis, `govulncheck`, npm
audit, and Trivy dependency, secret, configuration, and container-image scans.
Dependabot checks Go, npm, Docker, and GitHub Actions dependencies each week.

Successful changes on `master` publish `linux/amd64` and `linux/arm64` images
with SBOM and provenance attestations to:

- `ghcr.io/prashantdivate/soul-room-platform`
- `ghcr.io/prashantdivate/soul-room-web-ui`
- `ghcr.io/prashantdivate/soul-room-shellhub-keygen`

Tags matching `v*` also create a GitHub Release containing amd64, arm64, and
ARMv7 agent installation bundles with SHA-256 checksums. Release publishing is
blocked when tests or high/critical vulnerability checks fail.

## License

The agent and cloud components contain their own license files. Review both
before redistribution or commercial deployment.
