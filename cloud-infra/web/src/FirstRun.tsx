import React from "react";
import type { FleetData } from "./api";

type Destination = "onprem" | "enrollment" | "health" | "devices";

export function FirstRun({data, pages, navigate}: {
  data: FleetData;
  pages: string[];
  navigate: (page: Destination) => void;
}) {
  const key = "soul-room:start:" + data.membership.tenant_id + ":" + data.membership.user_id;
  const [step, setStep] = React.useState(() => localStorage.getItem(key) ? -1 : 0);
  const connected = data.devices.some(d => d.presence === "connected");
  const gateway = data.platform.device_gateway_endpoint;
  const local = /^https:\/\/(localhost|127\.0\.0\.1):/i.test(gateway);
  const destination = connected ? "health" : "enrollment";
  const finish = () => { localStorage.setItem(key,"done"); setStep(-1); };
  if (step < 0) return <button className="textButton" onClick={() => setStep(0)}>Getting started</button>;
  return <section className="startGuide" aria-label="Getting started">
    <div>
      <small>Getting started · {step+1} of 3</small>
      {step === 0 && <><h3>Welcome to {data.settings.organization_name}</h3>
        <p>Check that you’re in the right organization. Your role is {data.membership.role.replaceAll("_"," ")}.</p>
        {pages.includes("onprem") && <button className="textButton" onClick={() => navigate("onprem")}>Review organization settings</button>}</>}
      {step === 1 && <><h3>Check your gateway</h3><code>{gateway}</code>
        <p>{local ? "This gateway is local. For a physical board, use Lite or the full stack and set SOULROOM_DEVICE_PUBLIC_HOST to an address the board can reach." : "Check that your device can resolve this host and reach TCP port 8443. Use the matching CA from Add device."}</p></>}
      {step === 2 && <><h3>{connected ? "Inspect your first heartbeat" : "Connect your first device"}</h3>
        <p>{connected ? "Select a connected device and compare its CPU, memory and disk readings." : "Use Add device to download the CA and generate a single-use token. Allow a minute for the first heartbeat."}</p>
        {!connected && <a href="https://github.com/prashantdivate/soul-room-edge-platform/wiki/Troubleshooting">Troubleshoot enrollment</a>}</>}
    </div>
    <div className="startActions">
      <button className="textButton" onClick={finish}>Dismiss</button>
      {step > 0 && <button className="button infoButton" onClick={()=>setStep(step-1)}>Back</button>}
      {step < 2 ? <button className="button successButton" onClick={()=>setStep(step+1)}>Next</button> :
        <button className="button successButton" onClick={()=>{finish(); if(pages.includes(destination)) navigate(destination);}}>
          {pages.includes(destination) ? connected ? "View device health" : "Add device" : "Finish"}
        </button>}
    </div>
  </section>;
}
