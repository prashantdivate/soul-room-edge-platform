"""Run a real agent in the disposable, loopback-only quickstart network."""
import json
import os
from pathlib import Path
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.request import build_opener, HTTPCookieProcessor, Request, ProxyHandler

api = build_opener(ProxyHandler({}), HTTPCookieProcessor())
headers = {"Content-Type": "application/json"}


def request(path, body=None):
    payload = json.dumps(body).encode() if body is not None else None
    with api.open(Request("http://127.0.0.1:8080/api/v1/" + path, payload, headers),
                  timeout=5) as response:
        return response.read()


config = Path("/etc/edge-agent/config.yaml")
ca = Path("/var/lib/edge-agent/ca.pem")
config.write_text(config.read_text().replace("device-gateway.example.com", "localhost")
                  .replace("/etc/edge-agent/ca.pem", str(ca)))
if ca.exists() and Path("/var/lib/edge-agent/identity/device.crt").exists():
    os.execlp("edge-agent", "edge-agent", "-config", str(config))
for attempt in range(30):
    try:
        session = json.loads(request("auth/login", {"email": "admin@soulroom.local",
                                                    "password": "change-me-local"}))
        break
    except HTTPError:
        raise
    except URLError:
        if attempt == 29:
            raise
        time.sleep(1)

headers["X-Tenant-ID"] = session["memberships"][0]["tenant_id"]
ca.write_bytes(request("dev-ca"))
if not Path("/var/lib/edge-agent/identity/device.crt").exists():
    token = json.loads(request("enrollment-tokens", {"profile_id": "", "ttl": "1h"}))
    subprocess.run(["edge-agentctl", "-config", str(config), "enroll",
                    "-token", token["token"], "-name", "lab-gateway"], check=True, stdout=subprocess.DEVNULL)
os.execlp("edge-agent", "edge-agent", "-config", str(config))
