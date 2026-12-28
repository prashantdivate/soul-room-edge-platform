"""Smoke-test the quickstart via its public, loopback-only web proxy."""
import json
import time
from urllib.request import build_opener, HTTPCookieProcessor, ProxyHandler, Request

client = build_opener(ProxyHandler({}), HTTPCookieProcessor())
base = "http://127.0.0.1:3080/api/v1/"
login = Request(base + "auth/login", json.dumps({
    "email": "admin@soulroom.local", "password": "change-me-local",
}).encode(), {"Content-Type": "application/json"})
with client.open(login, timeout=5) as response:
    tenant = json.load(response)["memberships"][0]["tenant_id"]

devices = Request(base + "devices", headers={"X-Tenant-ID": tenant})
for attempt in range(30):
    with client.open(devices, timeout=5) as response:
        fleet = json.load(response)["devices"] or []
    lab = [d for d in fleet if d["display_name"] == "lab-gateway"]
    if len(lab) == 1 and lab[0]["presence"] == "connected" and lab[0].get("last_seen_at"):
        print("Connected lab-gateway:", lab[0]["id"], lab[0]["last_seen_at"])
        break
    time.sleep(2)
else:
    raise SystemExit("Expected one connected lab-gateway with a heartbeat")
