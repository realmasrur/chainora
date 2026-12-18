"use client";
import {useEffect,useRef,useState} from "react";import Icon from "./Icon";import Chart from "./charts/Chart";import {Sparkline} from "./charts/Suite";
import Loader from "./Loader";import CoinLogo from "./CoinLogo";import type {Asset,Kind} from "@/lib/markets";
const px=(p:number)=>"$"+(p>=1?p.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}):p.toPrecision(3));
const big=(n:number)=>n>=1e12?`$${(n/1e12).toFixed(2)}T`:n>=1e9?`$${(n/1e9).toFixed(2)}B`:n>=1e6?`$${(n/1e6).toFixed(1)}M`:n>0?`$${(n/1e3).toFixed(0)}K`:"n/a";
function Delta({v}:{v:number}){const up=v>=0;return <span className={"inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs "+(up?"bg-green-50 text-green-700":"bg-red-50 text-red-700")}><Icon n={up?"up":"down"} s={12}/>{Math.abs(v).toFixed(1)}%</span>}
function Seg<T extends string|number>({v,o,on}:{v:T;o:[T,string][];on:(v:T)=>void}){return <div className="inline-flex rounded-full bg-neutral-100 p-1">{o.map(([k,l])=><button key={String(k)} onClick={()=>on(k)} className={"px-4 min-h-[44px] rounded-full text-sm "+(v===k?"bg-white shadow":"text-neutral-500")}>{l}</button>)}</div>}
export default function Markets({initial,live0,note0}:{initial:Asset[];live0:boolean;note0?:string}){
 const [kind,setKind]=useState<Kind>("popular"),[q,setQ]=useState(""),[assets,setAssets]=useState(initial),[live,setLive]=useState(live0),[note,setNote]=useState(note0||""),[busy,setBusy]=useState(false),[sel,setSel]=useState(initial[0]?.id||""),[range,setRange]=useState(7),[det,setDet]=useState<any>(null),[dl,setDl]=useState(false),top=useRef<HTMLDivElement>(null),first=useRef(true);
 useEffect(()=>{if(first.current){first.current=false;return}
  const t=setTimeout(async()=>{setBusy(true);try{const r=await(await fetch(`/api/markets?kind=${kind}&q=${encodeURIComponent(q)}`)).json();setAssets(r.assets);setLive(r.live);setNote(r.note||"");setSel(s=>r.assets.some((a:Asset)=>a.id===s)?s:r.assets[0]?.id||"")}catch{setNote("Could not load markets. Check your connection and try again.")}setBusy(false)},q?350:0);return()=>clearTimeout(t)},[kind,q]);
 useEffect(()=>{if(!sel){setDet(null);return}let off=false;setDl(true);fetch(`/api/markets/${sel}?days=${range}`).then(r=>r.json()).then(d=>{if(!off){setDet(d);setDl(false)}}).catch(()=>{if(!off){setDet(null);setDl(false)}});return()=>{off=true}},[sel,range]);
 const cur=assets.find(a=>a.id===sel),P:number[]|undefined=det?.prices;
 const pick=(id:string)=>{setSel(id);if(matchMedia("(max-width:767px)").matches)top.current?.scrollIntoView({behavior:"smooth",block:"start"})};
 const so=cur&&P&&P.length>1?(()=>{const b=P[P.length-1],hi=Math.max(...P),ch=(b/P[0]-1)*100;return `${cur.symbol} is ${ch>=0?"up":"down"} ${Math.abs(ch).toFixed(1)}% over ${range===1?"24 hours":range+" days"}. The latest price sits ${((1-b/hi)*100).toFixed(1)}% below the range high.`})():"";
 return <div>
  <div className="flex flex-col sm:flex-row gap-3 mb-4"><Seg v={kind} o={[["popular","Popular"],["crypto","Solana"],["stock","Stocks"]]} on={k=>{setKind(k);setQ("")}}/>
   <label className="flex items-center gap-2 rounded-full border bg-white px-4 min-h-[44px] flex-1"><Icon n="search" s={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search any asset" aria-label="Search assets" className="w-full bg-transparent outline-none text-sm"/></label></div>
  {!live&&<div className="mb-4 rounded-2xl bg-tint text-accent text-sm px-4 py-3">Demo prices (synthetic). {note?`Live call failed: ${note}.`:""}</div>}
  <div className="grid gap-4 md:grid-cols-5">
   <div ref={top} className="md:col-span-3 md:order-last scroll-mt-4">{cur?<div key={cur.id} className="card p-4 sm:p-6 min-w-0 fade-up">
    <div className="flex items-center gap-2 text-sm text-neutral-500"><CoinLogo id={cur.id} symbol={cur.symbol} src={cur.image} size={28}/>{cur.name} · {cur.symbol}</div><div className="flex items-end gap-3 flex-wrap"><div className="text-4xl sm:text-5xl font-light">{px(cur.price)}</div><Delta v={cur.ch24}/><span className="text-xs text-neutral-400 pb-2">24h</span></div>
    <div className="my-4"><Seg v={range} o={[[1,"24h"],[7,"7d"],[30,"30d"]]} on={setRange}/></div>
    {dl||!det?<div className="h-64 grid place-items-center"><Loader size="sm" label="Loading chart"/></div>:<><div key={sel+"-"+range} className="fade-up"><Chart spec={{kind:"candles",title:`${cur.symbol} price candles`,candles:det.candles}}/></div>{so&&<p className="text-sm text-neutral-600 mt-3">{so}</p>}{cur.kind==="stock"&&<p className="text-xs text-neutral-400 mt-2">Tokenized stocks track a share but trade 24/7 onchain; prices can differ from the listed share.</p>}</>}
    <div className="grid grid-cols-2 gap-3 mt-4 text-sm">{[["Market cap",big(cur.mcap)],["24h volume",big(cur.vol)],["24h change",`${cur.ch24.toFixed(1)}%`],["7d change",`${cur.ch7.toFixed(1)}%`]].map(([l,v])=><div key={l} className="rounded-2xl bg-neutral-50 p-3"><div className="text-xs text-neutral-500">{l}</div><div className="text-lg font-light">{v}</div></div>)}</div></div>
    :<div className="card p-6 text-sm text-neutral-500">Select an asset to see its chart.</div>}</div>
   <div className={"md:col-span-2 space-y-2 "+(busy?"opacity-60":"")}>{assets.length===0&&<div className="card p-6 text-sm text-neutral-500">No assets found. Try another name or switch tab.</div>}
    {assets.map((a,k)=><button key={a.id+kind} onClick={()=>pick(a.id)} style={{animationDelay:`${k*35}ms`}} className={"card fade-up hover:-translate-y-0.5 w-full text-left p-3 sm:p-4 flex items-center gap-3 min-h-[64px] "+(a.id===sel?"ring-2 ring-accent/40":"")}>
     <CoinLogo id={a.id} symbol={a.symbol} src={a.image} size={36}/><div className="min-w-0 flex-1"><div className="font-medium truncate">{a.symbol}</div><div className="text-xs text-neutral-500 truncate">{a.name}</div></div>
     {a.spark.length>2&&<div className="w-20 shrink-0"><Sparkline title={`${a.symbol} 7-day`} series={a.spark} color={a.ch7>=0?"#16A34A":"#DC2626"}/></div>}
     <div className="text-right shrink-0"><div className="text-sm">{px(a.price)}</div><Delta v={a.ch24}/></div></button>)}</div></div></div>}
