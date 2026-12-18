"use client";
import {useCallback,useEffect,useState} from "react";import Loader from "./Loader";
type S="operational"|"degraded"|"down";
type Check={id:string;name:string;status:S;latencyMs:number|null;detail:string};
type R={overall:"operational"|"degraded"|"outage";checkedAt:string;checks:Check[];meta:{plan:string;host:string;env:string|null;region:string|null}};
const DOT:Record<string,string>={operational:"bg-green-500",degraded:"bg-amber-400",down:"bg-red-500",outage:"bg-red-500"};
const HEAD:Record<string,string>={operational:"All systems operational",degraded:"Partial degradation",outage:"Service disruption"};
const LBL:Record<string,string>={operational:"Operational",degraded:"Degraded",down:"Down"};
const PILL:Record<string,string>={operational:"bg-green-50 text-green-700",degraded:"bg-amber-50 text-amber-700",down:"bg-red-50 text-red-700"};
export default function StatusBoard(){const [r,setR]=useState<R|null>(null),[err,setErr]=useState(""),[hist,setHist]=useState<string[]>([]),[busy,setBusy]=useState(false);
 const load=useCallback(async()=>{setBusy(true);try{const d:R=await(await fetch("/api/status",{cache:"no-store"})).json();setR(d);setErr("");setHist(h=>{const n=[...h,d.overall].slice(-40);try{localStorage.setItem("chainora.status",JSON.stringify(n))}catch{}return n})}catch{setErr("Could not reach the status service. Check your connection and refresh.")}setBusy(false)},[]);
 useEffect(()=>{try{setHist(JSON.parse(localStorage.getItem("chainora.status")||"[]"))}catch{}load();const t=setInterval(load,30000);return()=>clearInterval(t)},[load]);
 if(!r)return <div className="py-16 grid place-items-center">{err?<p className="text-sm text-neutral-500">{err}</p>:<Loader label="Running health checks…"/>}</div>;
 return <div className="max-w-3xl space-y-4">
  <div className="card p-4 sm:p-6 flex flex-wrap items-center gap-3"><span className="relative flex h-3 w-3"><span className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${DOT[r.overall]}`}/><span className={`relative inline-flex h-3 w-3 rounded-full ${DOT[r.overall]}`}/></span>
   <div className="flex-1 min-w-0"><div className="text-lg font-medium">{HEAD[r.overall]}</div><div className="text-xs text-neutral-500">Checked {new Date(r.checkedAt).toLocaleTimeString()} · refreshes every 30 s</div></div>
   <button onClick={load} disabled={busy} className="rounded-full border bg-white px-4 min-h-[44px] text-sm disabled:opacity-50">{busy?"Checking…":"Refresh"}</button></div>
  {err&&<p className="text-xs text-red-600 px-1">{err}</p>}
  <div className="card divide-y divide-black/5">{r.checks.map(c=><div key={c.id} className="p-4 sm:p-5 flex items-start gap-3"><span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${DOT[c.status]}`}/>
   <div className="min-w-0 flex-1"><div className="font-medium text-sm">{c.name}</div><div className="text-xs text-neutral-500 break-words">{c.detail}</div></div>
   <div className="text-right shrink-0"><span className={`inline-block rounded-full px-2 py-0.5 text-xs ${PILL[c.status]}`}>{LBL[c.status]}</span>{c.latencyMs!=null&&<div className="text-xs text-neutral-400 mt-1">{c.latencyMs} ms</div>}</div></div>)}</div>
  <div className="card p-4 sm:p-6"><div className="flex items-center justify-between mb-3"><div className="text-sm font-medium">Recent checks</div><div className="text-xs text-neutral-400">stored in this browser only</div></div>
   <div className="flex gap-1 h-8 items-end">{Array.from({length:40}).map((_,i)=>{const v=hist[hist.length-40+i];return <span key={i} title={v||"no data"} className={`flex-1 rounded-sm h-full ${v?DOT[v]:"bg-neutral-200"}`}/>})}</div></div>
  <p className="text-xs text-neutral-400 px-1">Plan {r.meta.plan} · {r.meta.host}{r.meta.env?` · ${r.meta.env}`:""}{r.meta.region?` · ${r.meta.region}`:""} · <a className="text-accent" href="/api/status">raw JSON</a></p></div>}
