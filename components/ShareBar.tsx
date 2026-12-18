"use client";import Icon from "./Icon";import {useState} from "react";import {downloadChart} from "@/lib/download";
export default function ShareBar({id,title}:{id:string;title:string}){
 const [panel,setPanel]=useState(false),[theme,setTheme]=useState("light"),[ok,setOk]=useState("");
 const origin=typeof location!=="undefined"?location.origin:"";const src=`${origin}/embed/${encodeURIComponent(id)}?theme=${theme}`;
 const snip=`<iframe src="${src}" width="600" height="320" style="border:0" title="${title.replace(/"/g,"&quot;")}"></iframe>`;
 const svg=(e:React.MouseEvent)=>(e.currentTarget as HTMLElement).closest("article")!.querySelector("svg") as SVGSVGElement;
 const b="rounded-full border bg-white px-4 min-h-[44px] text-sm inline-flex items-center justify-center gap-2";
 const cp=async(t:string,l:string)=>{await navigator.clipboard.writeText(t);setOk(l);setTimeout(()=>setOk(""),1200)};
 const pdf=(e:React.MouseEvent)=>{const a=(e.currentTarget as HTMLElement).closest("article");a?.classList.add("print-this");document.body.classList.add("print-one");const done=()=>{document.body.classList.remove("print-one");a?.classList.remove("print-this");window.removeEventListener("afterprint",done)};window.addEventListener("afterprint",done);window.print()};
 return <div className="mt-4 no-print"><div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
  <button className={b} onClick={()=>cp(`${origin}/embed/${encodeURIComponent(id)}`,"link")}><Icon n="link" s={16}/>{ok==="link"?"Copied":"Copy link"}</button>
  <button className={b} onClick={()=>setPanel(!panel)}><Icon n="code" s={16}/>Embed</button>
  <button className={b} onClick={e=>downloadChart(svg(e),title,1200,630,id)}><Icon n="dl" s={16}/>1200×630</button>
  <button className={b} onClick={e=>downloadChart(svg(e),title,1080,1080,id)}><Icon n="dl" s={16}/>1080×1080</button>
  <button className={b} onClick={pdf}><Icon n="pdf" s={16}/>PDF</button></div>
  {panel&&<div className="mt-3 rounded-2xl bg-neutral-50 p-3"><div className="inline-flex rounded-full bg-neutral-100 p-1 mb-2">{["light","dark","transparent"].map(t=><button key={t} onClick={()=>setTheme(t)} className={"px-3 min-h-[44px] rounded-full text-xs "+(theme===t?"bg-white shadow":"")}>{t}</button>)}</div>
   <textarea readOnly value={snip} className="w-full text-xs p-2 rounded-xl border h-20"/><button className={b} onClick={()=>cp(snip,"snip")}>{ok==="snip"?"Copied":"Copy snippet"}</button>
   <iframe src={src} title="Live preview" className="w-full h-72 mt-2 rounded-xl border"/></div>}</div>}
