"use client";
import {useEffect,useRef,useState} from "react";import Icon from "./Icon";import Beta from "./Beta";import Chart from "./charts/Chart";import ThinkingOrb from "./ThinkingOrb";import type {Answer} from "@/lib/ask";
const SC:[string,string,string][]=[["chart","text-violet-500","What happened in Solana liquidity today?"],["compare","text-emerald-500","How is BTC doing vs SOL?"],["grid","text-pink-500","Which pools saw unusual volume?"],["coins","text-sky-500","What is the price of JUP?"],["doc","text-amber-500","Did any pools lose most of their volume?"],["up","text-orange-500","Is volatility high right now?"]];
const Mark=({s=32}:{s?:number})=><span className="grid shrink-0 place-items-center rounded-full bg-white border shadow-sm" style={{width:s,height:s}}><img src="/mark.png" alt="Chainora" style={{width:s*.62,height:s*.62}}/></span>;
const Bubble=({t}:{t:string})=><div className="ml-auto w-fit max-w-[85%] rounded-2xl bg-neutral-100 px-4 py-2 text-sm mb-4 break-words">{t}</div>;
export default function Ask(){const [q,setQ]=useState(""),[busy,setBusy]=useState(false),[pending,setPending]=useState(""),[dur,setDur]=useState(4500),[log,setLog]=useState<{q:string;a:Answer}[]>([]),end=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(log.length||busy)end.current?.scrollIntoView({behavior:"smooth",block:"end"})},[log.length,busy]);
 async function go(text:string){const t=text.trim();if(!t||busy)return;setBusy(true);setPending(t);setQ("");const d=Math.random()<.3?900+Math.random()*900:2000+Math.random()*4000,t0=Date.now();setDur(d);const pause=()=>new Promise(r=>setTimeout(r,Math.max(0,d-(Date.now()-t0))));
  try{const a=await(await fetch(`/api/ask?q=${encodeURIComponent(t)}`)).json();if(a.ok)await pause();setLog(l=>[...l,{q:t,a}])}catch{setLog(l=>[...l,{q:t,a:{ok:false,answer:"Could not reach the data service. Check your connection and try again.",cites:[],scope:""}}])}setPending("");setBusy(false)}
 const started=log.length>0||busy;
 return <div className="max-w-2xl mx-auto">
  <div className="space-y-8 mb-6">{log.map((e,k)=><div key={k} className="fade-up min-w-0"><Bubble t={e.q}/>
   <div className="flex items-start gap-3"><Mark/><div className="min-w-0 flex-1 break-words">
    {e.a.answer.split("\n\n").map((p,i)=><p key={i} className={"leading-relaxed mb-3 "+(e.a.ok?"":"text-neutral-500")}>{p.split(/(\[\d+\])/).map((s,j)=>/^\[\d+\]$/.test(s)?<sup key={j} className="text-accent text-xs mx-0.5">{s}</sup>:s)}</p>)}
    {e.a.chart&&<div className="card p-3 sm:p-4 my-3"><Chart spec={e.a.chart}/></div>}
    {e.a.cites.length>0&&<details className="text-xs text-neutral-500" open><summary className="cursor-pointer min-h-[44px] flex items-center">Sources and formulas</summary><ol className="space-y-2 mt-1">{e.a.cites.map(c=><li key={c.n}><b className="text-neutral-700">[{c.n}] {c.label}.</b> {c.detail}{c.id&&<> <a className="text-accent" href={`/embed/${encodeURIComponent(c.id)}`}>Open chart</a></>}</li>)}</ol></details>}
    {e.a.scope&&<p className="text-xs text-neutral-400 mt-3">{e.a.scope}</p>}</div></div></div>)}
   {busy&&<div className="fade-up"><Bubble t={pending}/><div className="flex items-start gap-3"><Mark/><ThinkingOrb duration={dur}/></div></div>}
   <div ref={end} className="scroll-mb-56"/></div>
  {!started&&<div className="card p-2 mb-3"><div className="text-xs text-neutral-400 px-3 pt-2 pb-1">Shortcuts</div>
   {SC.map(([i,c,t])=><button key={t} onClick={()=>go(t)} className="w-full flex items-center gap-3 rounded-xl px-3 min-h-[44px] text-left text-sm text-neutral-700 hover:bg-neutral-100"><span className={c}><Icon n={i} s={18}/></span>{t}</button>)}</div>}
  <div className="sticky bottom-3 z-10">
   {log.length>0&&<div className="flex justify-end mb-1"><button onClick={()=>{setLog([]);setQ("")}} className="text-xs text-neutral-500 min-h-[44px] px-2">Clear chat</button></div>}
   <div className="card overflow-hidden"><div className="p-3 sm:p-4">
    <textarea value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();go(q)}}} rows={started?2:3} placeholder="What do you want to know?" aria-label="Ask the data" className="w-full resize-none bg-transparent outline-none text-[15px] placeholder:text-neutral-400"/>
    <div className="flex items-center gap-2 mt-2"><span className="inline-flex items-center gap-2 min-h-[44px] text-sm text-neutral-700"><Mark s={24}/>Chainora Data<Beta/></span>
     <button aria-label="Send" disabled={busy||!q.trim()} onClick={()=>go(q)} className="ml-auto h-11 w-11 rounded-xl bg-accent text-white grid place-items-center disabled:bg-accent/30"><Icon n="up" s={18}/></button></div></div>
    <div className="bg-neutral-50 border-t px-4 min-h-[44px] flex items-center text-xs text-neutral-500"><span>Grounded in computed insights and</span><img src="/coingecko-api.png" alt="CoinGecko API" className="h-3.5 w-auto mx-1.5"/><span>prices</span></div></div></div>
  <p className="text-xs text-neutral-400 mt-3 px-1">Answers come only from computed insights and prices, with sources. Chainora does not invent causes or predict prices.</p></div>}
