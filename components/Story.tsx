"use client";import {useEffect,useRef,useState} from "react";import Chart from "./charts/Chart";import type {Chapter} from "@/lib/story";
export default function Story({chapters}:{chapters:Chapter[]}){
 const [a,setA]=useState(0),[vals,setVals]=useState(chapters[0].spec.series),cur=useRef(vals),refs=useRef<(HTMLElement|null)[]>([]);
 useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)setA(+(e.target as HTMLElement).dataset.i!)}),{rootMargin:"-45% 0px -45% 0px"});refs.current.forEach(r=>r&&io.observe(r));return()=>io.disconnect()},[]);
 useEffect(()=>{const to=chapters[a].spec.series,from=cur.current,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce||from.length!==to.length){cur.current=to;setVals(to);return}
  let raf=0;const t0=performance.now(),step=(t:number)=>{const k=Math.min(1,(t-t0)/700),e=1-(1-k)**3,v=to.map((x,i)=>from[i]+(x-from[i])*e);cur.current=v;setVals(v);if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);return()=>cancelAnimationFrame(raf)},[a,chapters]);
 const c=chapters[a];
 return <><div className="no-print md:grid md:grid-cols-2 gap-8">
  <div className="contents md:block"><div className="sticky top-2 md:top-6 z-10 h-fit"><div className="card p-4 sm:p-5"><div className="text-xs text-neutral-500 mb-1">Chapter {a+1} of {chapters.length}</div><div className="text-lg font-medium mb-2">{c.spec.title}</div>
   <Chart spec={{...c.spec,series:vals}}/><div className="flex gap-1 mt-3">{chapters.map((_,i)=><span key={i} className={"h-1 flex-1 rounded-full "+(i===a?"bg-accent":"bg-neutral-200")}/>)}</div></div></div></div>
  <div>{chapters.map((ch,i)=><section key={i} data-i={i} ref={el=>{refs.current[i]=el}} className={"min-h-[60vh] md:min-h-[70vh] flex flex-col justify-center transition-opacity duration-500 "+(i===a?"opacity-100":"opacity-30")}><div className="text-xs text-accent mb-2">0{i+1}</div><h2 className="text-3xl font-light mb-3">{ch.title}</h2><p className="text-neutral-600 leading-relaxed">{ch.text}</p></section>)}</div></div><div className="print-only">{chapters.map((ch,i)=><div key={i} style={{breakInside:"avoid",marginBottom:24}}><div className="text-xs text-accent">0{i+1}</div><h2 className="text-2xl font-light mb-1">{ch.title}</h2><p className="text-neutral-600 mb-2">{ch.text}</p><Chart spec={ch.spec}/></div>)}</div></>}
