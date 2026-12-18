"use client";
import {useEffect,useState} from "react";
export default function DataNotice({live,note}:{live:boolean;note?:string}){
 const [open,setOpen]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>{if(live)return;let seen=false;try{seen=sessionStorage.getItem("chainora.notice")==="1"}catch{}setReady(true);setOpen(!seen)},[live]);
 if(live||!ready)return null;
 const hist=/usable history|candles|pool list/i.test(note||"");
 const close=()=>{setOpen(false);try{sessionStorage.setItem("chainora.notice","1")}catch{}};
 return <>
  {!open&&<button onClick={()=>setOpen(true)} className="no-print mb-4 inline-flex items-center gap-2 rounded-full bg-tint text-accent text-xs px-3 min-h-[36px]">Demo data · why?</button>}
  {open&&<div role="dialog" aria-modal="true" aria-label="Chainora notice" className="no-print fixed inset-0 z-50 grid place-items-center p-4 bg-black/30 fade-in" onClick={close}><div className="card pop w-full max-w-md p-6" onClick={e=>e.stopPropagation()}>
   <div className="flex items-center justify-between mb-4"><img src="/logo.png" alt="Chainora" className="h-5"/><span className="rounded-full bg-tint text-accent text-[10px] font-medium uppercase tracking-wide px-2 py-0.5">Notice</span></div>
   <h2 className="text-xl font-medium mb-2">{hist?"Not enough history for a live brief":"Live data is unavailable right now"}</h2>
   <p className="text-sm text-neutral-600 leading-relaxed">{hist?"Chainora compares today with the days before it, so it needs at least a week (7+ days) of daily data for each pool to write a brief. CoinGecko's live pool list currently has too few established pools with that much history, because many top pools are only a day or two old. Until that changes, you are seeing sample demo data.":"Chainora could not load live data from CoinGecko, so you are seeing sample demo data. The status page shows which part is failing."}</p>
   {note&&<details className="mt-3 text-xs text-neutral-500"><summary className="cursor-pointer min-h-[44px] flex items-center">Technical detail</summary><span className="break-words">{note}</span></details>}
   <div className="flex flex-col sm:flex-row gap-2 mt-4"><a href="/status" className="rounded-full bg-accent text-white px-5 min-h-[44px] inline-flex items-center justify-center text-sm">Check status page</a><button onClick={close} className="rounded-full border px-5 min-h-[44px] text-sm">Continue with demo data</button></div></div></div>}</>}
