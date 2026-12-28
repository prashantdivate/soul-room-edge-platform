const $ = id => document.getElementById(id);
const seed = [
  ["press-01","Yocto · i.MX8MP",94,73,52],
  ["cold-store","Debian · Raspberry Pi 4",0,44,28],
  ["packing-02","Yocto · ARM64",28,58,43],
  ["line-camera","Ubuntu · Jetson Orin",53,64,37],
  ["test-bench","Debian · x86-64",14,36,21],
  ["meter-04","Yocto · ARMv7",32,45,18]
];
let fleet, current, timer;
function status(d) {
  if (d.busy) return "Updating";
  if (!d.cpu) return "Offline";
  if (d.cpu>85) return "High CPU";
  return d.old ? "Update available" : "Healthy";
}
function log(text){
  const item=document.createElement("li");
  item.textContent=new Date().toLocaleTimeString()+" · "+text;
  $("events").prepend(item);
}
function reset(){
  clearTimeout(timer);
  fleet=seed.map(([name,os,cpu,mem,disk],i)=>({name,os,cpu,mem,disk,old:i===2,result:"",points:[]}));
  $("filter").selectedIndex=0;
  $("events").replaceChildren();
  log("Lab ready. Six simulated devices loaded.");
  current=fleet[0];
  render();
}
function select(d){
  current=d;
  render();
  if(matchMedia("(max-width:800px)").matches) $("detail").scrollIntoView();
}
function chart(){
  const d=current;
  if(!d.cpu){
    $("plot").innerHTML='<text x="10" y="60" fill="#617384">Waiting for a heartbeat</text>';
    return;
  }
  const points=d.points.map((v,i)=>i*500/30+","+(110-v)).join(" ");
  $("cpu").textContent=d.points.at(-1)+"%";
  $("plot").innerHTML='<path d="M0 10H500 M0 60H500 M0 110H500" stroke="#dde6ef"/>'+
    '<polygon points="0,110 '+points+' 500,110" fill="#edf0ff"/>'+
    '<polyline points="'+points+'" fill="none" stroke="'+(d.cpu>85?"#c46810":"#524ed5")+'" stroke-width="2.5"/>';
}
function sample(d){
  if(!d.cpu) return;
  do { d.points.push(d.cpu+Math.round(Math.random()*8-4)); } while(d.points.length<31);
  d.points=d.points.slice(-31);
}
function matches(d){
  return $("filter").selectedIndex===0 || $("filter").value===status(d) ||
    ($("filter").selectedIndex===1 && (!d.cpu||d.cpu>85));
}
function render(){
  const counts=[fleet.length,fleet.filter(d=>d.cpu).length,fleet.filter(d=>!d.cpu||d.cpu>85).length,fleet.filter(d=>d.old).length];
  $("stats").innerHTML=["Total devices","Connected","Needs attention","Updates pending"].map((k,i)=>
    '<div><small>'+k+'</small><b>'+counts[i]+'</b></div>').join("");
  const step=fleet[0].cpu>85?0:!fleet[1].cpu?1:fleet[2].old?2:3;
  $("task").textContent=["1 / 3   Diagnose press-01","2 / 3   Recover cold-store","3 / 3   Update packing-02","Walkthrough complete"][step];
  $("hint").textContent=["Run diagnostics, then restart the stalled collector.","Restore the gateway connection and check its heartbeat.","Preview the pilot and verify the new OS version.","Run the local lab to collect real Linux telemetry."][step];
  $("next").textContent=step===3?"Run locally ↗":"Inspect "+fleet[step].name+" →";
  $("next").onclick=()=>{
    if(step===3) location.href=document.querySelector("header a").href;
    else { $("filter").selectedIndex=0; select(fleet[step]); }
  };
  $("devices").replaceChildren();
  for(const d of fleet.filter(matches)){
    const btn=document.createElement("button");
    btn.setAttribute("aria-pressed",String(d===current));
    btn.innerHTML='<span>'+d.name+'<small>'+d.os+'</small></span><em class="'+
      (!d.cpu?"off":d.cpu>85?"warn":d.old?"":"ok")+'">'+status(d)+'</em>';
    btn.onclick=()=>select(d);
    $("devices").append(btn);
  }
  if(!$("devices").childElementCount) $("devices").textContent="No matching devices. Choose All devices to see the fleet.";
  const d=current;
  $("identity").innerHTML='<h2>'+d.name+'</h2><small>'+d.os+' · OS '+(d.old?"4.1":"4.2")+' · '+status(d)+'</small>';
  $("metrics").innerHTML=["CPU","Memory","Disk"].map((k,i)=>'<div><small>'+k+'</small><b id="'+(i?"metric"+i:"cpu")+'">'+(d.cpu?[d.cpu,d.mem,d.disk][i]+"%":"—")+'</b></div>').join("");
  if(!d.points.length) sample(d);
  chart();
  $("advice").textContent=d.busy?"Installing OS 4.2. Waiting for the pilot health check…":!d.cpu?"Heartbeat missing. Check power and network connectivity.":d.cpu>85?"CPU usage is above 85%. Inspect the busiest process.":d.old?"OS 4.2 is available. Start with this device as a pilot.":"Heartbeat received. Resources are within the expected range.";
  $("diagnose").textContent=!d.cpu?"Restore connection":d.cpu>85&&d.result?"Restart collector":"Run diagnostics";
  $("diagnose").disabled=!!d.busy;
  $("update").disabled=!d.cpu||!d.old||!!d.busy;
  $("result").textContent=d.result;
}
$("filter").onchange=()=>{current=fleet.find(matches)||current;render();};
$("diagnose").onclick=()=>{
  const d=current;
  if(!d.cpu){ d.cpu=19; d.result="Network restored. A fresh heartbeat arrived."; }
  else if(d.cpu>85&&d.result){ d.cpu=26; d.result="Collector restarted. CPU returned to normal."; }
  else d.result=d.cpu>85?"The sensor collector is stuck in a retry loop. Restart it to resume sampling.":"Diagnostics passed. Agent reachable, disk writable and clock synchronized.";
  log(d.name+" · "+d.result);
  sample(d);
  render();
};
$("update").onclick=()=>{
  $("plan").textContent=current.name+" · OS 4.1 → 4.2 · Signed image verified";
  $("confirm").showModal();
};
$("cancel").onclick=()=>$("confirm").close();
$("apply").onclick=()=>{
  $("confirm").close();
  const d=current;
  d.busy=true;
  d.result="";
  log(d.name+" · Pilot started");
  render();
  timer=setTimeout(()=>{
    d.busy=false;
    d.old=false;
    d.result="OS 4.2 installed. Post-update heartbeat and health checks passed.";
    log(d.name+" · "+d.result);
    render();
  },2500);
};
$("reset").onclick=reset;
reset();
setInterval(()=>{fleet.forEach(sample);chart();},2000);
