"use client";import {useId,useState} from "react";import {linear,monotone} from "@/lib/scale";
export type Line={name:string;color:string;values:number[]};export type Note={s:number;i:number;label:string};
export default function Overlay({lines,notes}:{lines:Line[];notes:Note[]}){
 const id=useId(),W=600,H=280,P=18,n=lines[0].values.length,all=lines.flatMap(l=>l.values),x=linear([0,n-1],[P,W-P]),y=linear([Math.min(...all)*.95,Math.max(...all)*1.05],[H-P,P+14]);
 const [h,setH]=useState<number|null>(null);
 return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id} className="w-full touch-none" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();setH(Math.max(0,Math.min(n-1,Math.round(((e.clientX-r.left)/r.width*W-P)/(W-2*P)*(n-1)))))}} onPointerLeave={()=>setH(null)}>
  <title id={id}>Volume indexed to 100 at the start of the window</title><desc>Overlay of {lines.map(l=>l.name).join(", ")} over {n} days.</desc>
  <line x1={P} x2={W-P} y1={y(100)} y2={y(100)} stroke="#ddd" strokeDasharray="4 4"/>
  {lines.map(l=><path key={l.name} d={monotone(l.values.map((v,i)=>[x(i),y(v)] as [number,number]))} fill="none" stroke={l.color} strokeWidth="2" pathLength={1} className="draw"/>)}
  {notes.map((a,k)=>{const px=x(a.i),py=y(lines[a.s].values[a.i]);return <g key={k}><circle cx={px} cy={py} r="4.5" fill={lines[a.s].color}/><text x={Math.min(px,W-P-4)} y={py-10} fontSize="11" textAnchor="end" fill="#555">{a.label}</text></g>})}
  {h!==null&&<g><line x1={x(h)} x2={x(h)} y1={P} y2={H-P} stroke="#bbb" strokeDasharray="3 3"/>{lines.map(l=><circle key={l.name} cx={x(h)} cy={y(l.values[h])} r="4" fill={l.color}/>)}<text x={P} y={12} fontSize="11" fill="#111">Day {h+1}: {lines.map(l=>`${l.name} ${l.values[h].toFixed(0)}`).join(" · ")}</text></g>}
 </svg>}
