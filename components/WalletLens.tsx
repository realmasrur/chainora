"use client";
import {useWallet} from "./WalletContext";
export type LensPool={id:string;name:string;mints:string[];chg:number};
export function Touch({mints}:{mints:string[]}){const {tokens}=useWallet();const h=new Set(tokens.map(t=>t.mint));
 return mints.some(m=>h.has(m))?<span className="inline-block rounded-full bg-tint text-accent text-xs px-3 py-1 mb-2">Touches your wallet</span>:null}
export default function WalletLens({pools}:{pools:LensPool[]}){
 const {addr,tokens,busy,connect}=useWallet();
 if(!addr)return null;
 const held=new Set(tokens.map(t=>t.mint)),sym:Record<string,string>={},ch:Record<string,number[]>={};
 pools.forEach(p=>p.name.split("/").forEach((s,i)=>{const m=p.mints[i];if(m&&held.has(m)){sym[m]=s;(ch[m]??=[]).push(p.chg)}}));
 const rows=Object.keys(ch).map(m=>({s:sym[m],c:ch[m].reduce((a,b)=>a+b,0)/ch[m].length})),drop=rows.filter(r=>r.c<-0.4);
 return <div className="no-print card p-4 sm:p-5 mb-6"><div className="text-xs text-neutral-500 mb-1">Your wallet lens</div>
  {rows.length===0?<p>None of your {tokens.length} tokens appear in the tracked pools this week.</p>:<p className="text-lg font-light">{drop.length} of your {rows.length} tokens in tracked pools saw volume drop over 40% this week.</p>}
  <div className="flex flex-wrap gap-2 mt-3">{rows.map(r=><span key={r.s} className={"rounded-full px-3 py-1 text-xs "+(r.c<0?"bg-red-50 text-red-700":"bg-green-50 text-green-700")}>{r.s} {r.c>=0?"+":""}{(r.c*100).toFixed(0)}%</span>)}</div>
  <p className="text-xs text-neutral-400 mt-3">Week-over-week change in pool volume, averaged across tracked pools containing the token. Not a price change.</p></div>}
