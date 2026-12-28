#!/bin/sh
# Run on the board from a trusted local copy of the portable bundle.
set -eu
cd "$(dirname "$0")"
case "$(uname -m)" in
  x86_64) arch=amd64 ;;
  aarch64|arm64) arch=arm64 ;;
  armv7l|armv7) arch=armv7 ;;
  *) echo "Unsupported CPU: $(uname -m)" >&2; exit 1 ;;
esac
bundle="embedded-linux-$arch"
test -f "$bundle/install.sh" || { echo "Missing $bundle/install.sh" >&2; exit 1; }
test -f soul-room-dev-ca.pem || { echo "Copy the downloaded CA beside pair.sh." >&2; exit 1; }
test -d /run/systemd/system || { echo "This helper requires systemd. See the Yocto integration guide." >&2; exit 1; }
test ! -s /var/lib/edge-agent/identity/device.crt || { echo "Already enrolled. Check edge-agentctl status before changing identity." >&2; exit 1; }
test -t 0 || { echo "Run from an interactive terminal." >&2; exit 1; }
printf 'Paste one-time enrollment token: '
saved=$(stty -g)
trap 'stty "$saved"' EXIT
trap 'exit 1' INT TERM HUP
stty -echo
IFS= read -r token
stty "$saved"
trap - EXIT INT TERM HUP
printf '\n'
test -n "$token" || { echo "Token required." >&2; exit 1; }
exec sh "$bundle/install.sh" --endpoint "${1:?Pass the HTTPS gateway address}" --ca "$PWD/soul-room-dev-ca.pem" --token "$token" --name "$(hostname)"
