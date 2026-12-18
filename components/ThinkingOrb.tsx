"use client";
import dynamic from "next/dynamic";import {useEffect,useState} from "react";
const Orb=dynamic(()=>import("./OrbInner"),{ssr:false,loading:()=><div style={{width:40,height:40}}/>});
const STEPS=["Chainora is thinking","Researching insights","Checking prices","Citing sources"];
export default function ThinkingOrb({duration=4500}:{duration?:number}){const [i,setI]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setI(x=>Math.min(x+1,STEPS.length-1)),Math.max(600,duration/STEPS.length));return()=>clearInterval(t)},[duration]);
 return <div role="status" aria-live="polite" className="flex items-center gap-3"><div className="shrink-0" style={{width:40,height:40}}><Orb size={40}/></div>
  <span key={i} className="fade-up text-xs sm:text-sm text-neutral-700">{STEPS[i]}…</span></div>}
