"use client";
import {useEffect,useState} from "react";
const cache=new Map<string,string|null>(),waiting=new Map<string,Set<()=>void>>(),pend={ids:new Set<string>(),mints:new Set<string>()};let timer:ReturnType<typeof setTimeout>|null=null;
function flush(){timer=null;const ids=[...pend.ids],mints=[...pend.mints],all=[...ids,...mints];pend.ids.clear();pend.mints.clear();
 const qs=new URLSearchParams();if(ids.length)qs.set("ids",ids.join(","));if(mints.length)qs.set("mints",mints.join(","));
 fetch(`/api/logos?${qs}`).then(r=>r.json()).then(d=>{all.forEach(k=>cache.set(k,d.logos?.[k]||null))}).catch(()=>{all.forEach(k=>cache.set(k,null))}).finally(()=>{all.forEach(k=>{waiting.get(k)?.forEach(f=>f());waiting.delete(k)})})}
function want(k:string,kind:"id"|"mint",cb:()=>void){if(cache.has(k)){cb();return}let s=waiting.get(k);if(!s){s=new Set();waiting.set(k,s)}s.add(cb);(kind==="id"?pend.ids:pend.mints).add(k);if(!timer)timer=setTimeout(flush,40)}
/** Renders a coin logo. Uses `src` when given, otherwise resolves by CoinGecko id or Solana mint through /api/logos (batched). Falls back to initials. */
export default function CoinLogo({id,mint,symbol,src,size=32}:{id?:string;mint?:string;symbol:string;src?:string;size?:number}){
 const key=id||mint||"",[url,setUrl]=useState<string|null|undefined>(src||(key&&cache.has(key)?cache.get(key):undefined)),[bad,setBad]=useState(false);
 useEffect(()=>{if(src||!key)return;want(key,id?"id":"mint",()=>setUrl(cache.get(key)??null))},[key,id,src]);
 if(!url||bad)return <span role="img" aria-label={symbol} className="grid shrink-0 place-items-center rounded-full bg-tint font-medium text-accent" style={{width:size,height:size,fontSize:size*.38}}>{symbol.slice(0,2).toUpperCase()}</span>;
 return <img src={url} alt={symbol} width={size} height={size} loading="lazy" onError={()=>setBad(true)} className="fade shrink-0 rounded-full bg-white object-cover" style={{width:size,height:size}}/>}
