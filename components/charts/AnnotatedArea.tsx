"use client";
import {useId,useState} from "react";
import {linear,monotone} from "@/lib/scale";
import type {ChartSpec} from "@/lib/insights";
export default function AnnotatedArea({spec,color="#E8590C"}:{spec:ChartSpec;color?:string}){
 const id=useId(),W=600,H=240,P=16,s=spec.series,mn=Math.min(...s)*0.9,mx=Math.max(...s)*1.1;
 const x=linear([0,s.length-1],[P,W-P]),y=linear([mn,mx],[H-P,P]);
 const pts=s.map((v,i)=>[x(i),y(v)] as [number,number]),d=monotone(pts);
 const [h,setH]=useState<number|null>(null);const n=spec.note;
 return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id} className="w-full touch-none"
  onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();setH(Math.max(0,Math.min(s.length-1,Math.round(((e.clientX-r.left)/r.width*W-P)/(W-2*P)*(s.length-1)))))}} onPointerLeave={()=>setH(null)}>
  <title id={id}>{spec.title}</title><desc>Area chart of {s.length} points, min {mn.toFixed(2)}, max {mx.toFixed(2)}.</desc>
  <defs><linearGradient id={id+"g"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
  <path d={`${d}L${x(s.length-1)},${H-P}L${x(0)},${H-P}Z`} fill={`url(#${id}g)`} className="fade"/>
  <path d={d} fill="none" stroke={color} strokeWidth="2" pathLength={1} className="draw"/>
  {n&&<g><line x1={pts[n.i][0]} y1={pts[n.i][1]} x2={pts[n.i][0]-40} y2={pts[n.i][1]+(pts[n.i][1]<H/2?40:-40)} stroke="#999" strokeDasharray="3 3"/><circle cx={pts[n.i][0]} cy={pts[n.i][1]} r="5" fill={color}/><text x={pts[n.i][0]-44} y={pts[n.i][1]+(pts[n.i][1]<H/2?54:-46)} fontSize="12" textAnchor="end" fill="#555">{n.label}</text></g>}
  {h!==null&&<g><line x1={pts[h][0]} x2={pts[h][0]} y1={P} y2={H-P} stroke="#bbb" strokeDasharray="3 3"/><circle cx={pts[h][0]} cy={pts[h][1]} r="4" fill={color}/><text x={pts[h][0]} y={P+4} fontSize="12" textAnchor="middle" fill="#111">{s[h]<1?s[h].toPrecision(3):s[h].toLocaleString(undefined,{maximumFractionDigits:2})}</text></g>}
 </svg>}
