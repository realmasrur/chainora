"use client";
import Icon from "./Icon";import {startTour} from "@/lib/tour";import {useEffect,useRef,useState} from "react";import {useWallet} from "./WalletContext";
const short=(a:string)=>a.slice(0,4)+"…"+a.slice(-4);
const HELP=[["Area chart","The line is the metric over time. Hover or drag to read any day. The dot and leader line mark the event worth noticing."],["z-score","How many standard deviations today sits from the 30-day average. Above 2 is unusual."],["Volume/TVL","Daily trading volume divided by liquidity. Higher means each dollar of liquidity is working harder."],["Top-5 share","Share of all volume held by the five biggest pools. Rising means more concentration."],["Indexed overlay","In Research, each line starts near 100 so different-sized pools can be compared by shape."]];
export default function ProfileMenu(){
 const {addr,wallet,connect,disconnect,busy}=useWallet();
 const [open,setOpen]=useState(false),[w,setW]=useState(false),[modal,setModal]=useState<""|"help"|"settings">(""),[range,setRange]=useState("7d");const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{try{setRange(localStorage.getItem("chainora.range")||"7d")}catch{}
  const f=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node)){setOpen(false);setW(false)}};document.addEventListener("pointerdown",f);return()=>document.removeEventListener("pointerdown",f)},[]);
 async function tour(){setOpen(false);setModal("");startTour()}
 const item="w-full text-left px-4 min-h-[44px] rounded-xl hover:bg-neutral-100 text-sm flex items-center gap-3";
 const go=(k:"phantom"|"solflare")=>{setOpen(false);setW(false);connect(k)};
 return <div data-tour="profile" ref={ref} className="relative flex items-center gap-2">
  {addr&&<><span className="hidden sm:inline rounded-full border bg-white px-3 py-2 text-xs">{short(addr)}</span><span className="hidden sm:flex items-center gap-1 rounded-full border bg-white px-3 py-2 text-xs capitalize"><Icon n="wallet" s={14}/>{wallet}</span></>}
  {!addr&&<><button onClick={()=>{setW(!w);setOpen(false)}} aria-expanded={w} className="inline-flex items-center justify-center gap-2 rounded-full bg-accent text-white min-h-[44px] min-w-[44px] px-3 sm:px-4 text-sm shadow-sm hover:opacity-90"><Icon n="wallet" s={18}/><span className="hidden sm:inline">{busy?"Connecting…":"Connect wallet"}</span></button>
  {w&&<div className="absolute right-0 top-14 z-30 w-[min(18rem,calc(100vw-2rem))] card p-3 pop"><div className="text-sm font-medium px-1">Connect a wallet</div><p className="text-xs text-neutral-500 px-1 mb-2">Read-only. Chainora never asks you to sign anything.</p>{(["phantom","solflare"] as const).map(k=><button key={k} onClick={()=>go(k)} className="w-full flex items-center gap-3 rounded-2xl px-3 min-h-[52px] hover:bg-neutral-100 text-sm capitalize"><span className="grid h-9 w-9 place-items-center rounded-full bg-tint text-accent"><Icon n="wallet" s={18}/></span>{k}</button>)}</div>}</>}
  <button aria-label="Profile menu" onClick={()=>setOpen(!open)} className="h-11 w-11 rounded-full p-[2px] bg-gradient-to-tr from-accent to-pink-300"><img src="/avatar.jpg" alt="" className={"h-full w-full rounded-full object-cover border-2 border-white "+(busy?"opacity-60":"")}/></button>
  {open&&<div className="absolute right-0 top-14 z-30 w-[min(16rem,calc(100vw-2rem))] card p-2 pop">
   {addr?<><button className={item} onClick={()=>{navigator.clipboard?.writeText(addr);setOpen(false)}}><Icon n="copy"/>Copy address</button><a className={item} target="_blank" rel="noreferrer" href={`https://solscan.io/account/${addr}`}><Icon n="ext"/>Solscan</a><button className={item} onClick={async()=>{const o=wallet==="phantom"?"solflare":"phantom";setOpen(false);await disconnect();connect(o)}}><Icon n="swap"/>Switch wallet</button></>
   :null}
   {addr&&<div className="my-1 border-t"/>}
   <button className={item} onClick={()=>{setModal("settings");setOpen(false)}}><Icon n="gear"/>Settings</button>
   <button className={item} onClick={()=>{setModal("help");setOpen(false)}}><Icon n="help"/>Help center</button>
   <button className={item} onClick={tour}><Icon n="tour"/>Take the tour</button>
   {addr&&<button className={item+" text-red-600"} onClick={()=>{setOpen(false);disconnect()}}><Icon n="out"/>Disconnect</button>}</div>}
  {modal&&<div className="fixed inset-0 z-40 bg-black/30 grid place-items-center p-4 fade-in" onClick={()=>setModal("")}><div className="card p-5 max-w-md w-full max-h-[80vh] overflow-auto pop" onClick={e=>e.stopPropagation()}>
   {modal==="help"?<><h2 className="text-lg font-medium mb-3">Help center</h2>{HELP.map(([t,d])=><div key={t} className="mb-3"><b className="text-sm">{t}</b><p className="text-sm text-neutral-600">{d}</p></div>)}<button className="rounded-full bg-tint text-accent px-4 min-h-[44px] text-sm" onClick={tour}>Take the tour</button></>
   :<><h2 className="text-lg font-medium mb-3">Settings</h2><p className="text-sm mb-2">Default time range</p><div className="inline-flex rounded-full bg-neutral-100 p-1">{["24h","7d","30d"].map(r=><button key={r} onClick={()=>{setRange(r);try{localStorage.setItem("chainora.range",r)}catch{}}} className={"px-4 min-h-[44px] rounded-full text-sm "+(range===r?"bg-white shadow":"")}>{r}</button>)}</div></>}
   <button className="block mt-4 text-sm text-neutral-500 min-h-[44px]" onClick={()=>setModal("")}>Close</button></div></div>}
 </div>}
