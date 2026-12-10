"use client";
import {useId,useState} from "react";import {linear,monotone,niceTicks} from "@/lib/scale";
const OR="#E8590C",BL="#3B82F6",GR="#16A34A",RD="#DC2626",PAL=[OR,BL,"#111111","#F59E0B","#8B5CF6","#10B981"];
const f=(n:number)=>{const a=Math.abs(n);return a>=1e9?(n/1e9).toFixed(1)+"B":a>=1e6?(n/1e6).toFixed(1)+"M":a>=1e3?(n/1e3).toFixed(1)+"K":a>=1?String(+n.toFixed(2)):String(+n.toPrecision(3))};
function Svg({title,desc,W=600,H=260,onMove,onLeave,children}:{title:string;desc:string;W?:number;H?:number;onMove?:(x:number,y:number)=>void;onLeave?:()=>void;children:React.ReactNode}){const id=useId();
 return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={id} className="w-full touch-none" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();onMove?.((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H)}} onPointerLeave={onLeave}><title id={id}>{title}</title><desc>{desc}</desc>{children}</svg>}
function Tip({x,y,t,W=600}:{x:number;y:number;t:string;W?:number}){const w=t.length*6.4+16,px=Math.min(Math.max(x-w/2,4),W-w-4),py=Math.max(y-30,2);return <g pointerEvents="none"><rect x={px} y={py} width={w} height={22} rx={8} fill="#111"/><text x={px+8} y={py+15} fontSize="11" fill="#fff">{t}</text></g>}
const clamp=(i:number,n:number)=>Math.max(0,Math.min(n-1,i));

export function Sparkline({title,series,color=OR}:{title:string;series:number[];color?:string}){const W=160,H=48,[h,setH]=useState<number|null>(null),mn=Math.min(...series),mx=Math.max(...series),x=linear([0,series.length-1],[4,W-4]),y=linear([mn,mx],[H-6,12]);
 return <Svg title={title} desc={`Sparkline of ${series.length} points from ${f(mn)} to ${f(mx)}`} W={W} H={H} onMove={px=>setH(clamp(Math.round((px-4)/(W-8)*(series.length-1)),series.length))} onLeave={()=>setH(null)}>
  <path d={monotone(series.map((v,i)=>[x(i),y(v)] as [number,number]))} className="draw" pathLength={1} fill="none" stroke={color} strokeWidth="1.75"/>
  {h!==null&&<g><circle cx={x(h)} cy={y(series[h])} r="3" fill={color}/><text x={W-4} y={10} fontSize="10" textAnchor="end" fill="#111">{f(series[h])}</text></g>}</Svg>}

export function Candles({title,candles}:{title:string;candles:number[][]}){const W=600,H=280,P=40,n=candles.length,lo=Math.min(...candles.map(c=>c[2])),hi=Math.max(...candles.map(c=>c[1])),y=linear([lo,hi],[H-20,16]),bw=(W-P-8)/n,x=(i:number)=>P+bw*(i+.5),[h,setH]=useState<number|null>(null);
 return <Svg title={title} desc={`${n} daily candles, low ${f(lo)}, high ${f(hi)}`} H={H} onMove={px=>setH(clamp(Math.floor((px-P)/bw),n))} onLeave={()=>setH(null)}>
  {niceTicks(lo,hi,3).map(t=><g key={t}><line x1={P} x2={W} y1={y(t)} y2={y(t)} stroke="#eee"/><text x={P-6} y={y(t)+4} fontSize="10" textAnchor="end" fill="#999">{f(t)}</text></g>)}
  {candles.map((c,i)=>{const col=c[3]>=c[0]?GR:RD;return <g key={i} className="fade" style={{animationDelay:`${i*14}ms`}}><line x1={x(i)} x2={x(i)} y1={y(c[1])} y2={y(c[2])} stroke={col}/><rect x={x(i)-bw*.3} width={bw*.6} y={y(Math.max(c[0],c[3]))} height={Math.max(1.5,Math.abs(y(c[0])-y(c[3])))} rx="2" fill={col}/></g>})}
  {h!==null&&<g><line x1={x(h)} x2={x(h)} y1={16} y2={H-20} stroke="#bbb" strokeDasharray="3 3"/><Tip x={x(h)} y={34} t={`O ${f(candles[h][0])} H ${f(candles[h][1])} L ${f(candles[h][2])} C ${f(candles[h][3])}`}/></g>}</Svg>}

export function DivergingBars({title,items}:{title:string;items:{label:string;value:number}[]}){const d=[...items].sort((a,b)=>b.value-a.value),W=600,RH=30,H=d.length*RH+10,m=Math.max(...d.map(i=>Math.abs(i.value)))||1,s=linear([-m,m],[150,W-70]),z=s(0),[h,setH]=useState<number|null>(null);
 return <Svg title={title} desc={`Diverging bars for ${d.length} items, from ${f(d.at(-1)!.value)} to ${f(d[0].value)}`} H={H} onMove={(_,py)=>setH(clamp(Math.floor((py-5)/RH),d.length))} onLeave={()=>setH(null)}>
  <line x1={z} x2={z} y1={0} y2={H} stroke="#ccc"/>
  {d.map((o,i)=>{const y=5+i*RH,up=o.value>=0;return <g key={o.label} className="fade" opacity={h===null||h===i?1:.45} style={{animationDelay:`${i*40}ms`}}><text x={0} y={y+19} fontSize="12" fill="#444">{o.label.slice(0,18)}</text><rect x={Math.min(z,s(o.value))} y={y+4} width={Math.abs(s(o.value)-z)} height={RH-10} rx="6" fill={up?GR:RD}/><text x={up?s(o.value)+6:s(o.value)-6} y={y+19} fontSize="11" textAnchor={up?"start":"end"} fill="#555">{(o.value>=0?"+":"")+(o.value*100).toFixed(0)}%</text></g>})}
  {h!==null&&<Tip x={z} y={5+h*RH+4} t={`${d[h].label}: ${(d[h].value*100).toFixed(1)}%`}/>}</Svg>}

export function SlopeChart({title,aLabel,bLabel,items}:{title:string;aLabel:string;bLabel:string;items:{label:string;a:number;b:number}[]}){const W=600,H=300,aX=170,bX=W-150,all=items.flatMap(i=>[i.a,i.b]),y=linear([Math.min(...all),Math.max(...all)],[H-24,40]),[h,setH]=useState<number|null>(null);
 return <Svg title={title} desc={`Slope chart of ${items.length} items, ${aLabel} versus ${bLabel}`} H={H} onMove={(px,py)=>{const k=px<W/2?"a":"b";let best=0,bd=1e9;items.forEach((o,i)=>{const d=Math.abs(y(o[k])-py);if(d<bd){bd=d;best=i}});setH(best)}} onLeave={()=>setH(null)}>
  <text x={aX} y={16} fontSize="11" textAnchor="middle" fill="#999">{aLabel}</text><text x={bX} y={16} fontSize="11" textAnchor="middle" fill="#999">{bLabel}</text>
  {items.map((o,i)=>{const c=o.b>=o.a?GR:RD,on=h===null||h===i;return <g key={o.label} opacity={on?1:.2}><line x1={aX} y1={y(o.a)} x2={bX} y2={y(o.b)} stroke={c} strokeWidth="2" pathLength={1} className="draw"/><circle cx={aX} cy={y(o.a)} r="4" fill={c}/><circle cx={bX} cy={y(o.b)} r="4" fill={c}/><text x={aX-10} y={y(o.a)+4} fontSize="11" textAnchor="end" fill="#444">{o.label} {f(o.a)}</text><text x={bX+10} y={y(o.b)+4} fontSize="11" fill="#444">{f(o.b)}</text></g>})}
  {h!==null&&<Tip x={W/2} y={H-6} t={`${items[h].label}: ${f(items[h].a)} to ${f(items[h].b)}`}/>}</Svg>}

export function Dumbbell({title,items}:{title:string;items:{label:string;lo:number;hi:number;cur:number}[]}){const W=600,RH=36,H=items.length*RH+14,x0=150,x1=W-80,[h,setH]=useState<number|null>(null);
 return <Svg title={title} desc={`Current value inside its range for ${items.length} items`} H={H} onMove={(_,py)=>setH(clamp(Math.floor((py-7)/RH),items.length))} onLeave={()=>setH(null)}>
  {items.map((o,i)=>{const y=7+i*RH+RH/2,p=(o.cur-o.lo)/((o.hi-o.lo)||1);return <g key={o.label} opacity={h===null||h===i?1:.45}><text x={0} y={y+4} fontSize="12" fill="#444">{o.label.slice(0,18)}</text><line x1={x0} x2={x1} y1={y} y2={y} stroke="#E5E7EB" strokeWidth="6" strokeLinecap="round" pathLength={1} className="draw"/><circle cx={x0} cy={y} r="4" fill="#9CA3AF"/><circle cx={x1} cy={y} r="4" fill="#9CA3AF"/><circle cx={x0+p*(x1-x0)} cy={y} r="8" fill={OR} stroke="#fff" strokeWidth="2"/><text x={W} y={y+4} fontSize="11" textAnchor="end" fill="#555">{(p*100).toFixed(0)}%</text></g>})}
  {h!==null&&<Tip x={W/2} y={7+h*RH+4} t={`${items[h].label}: low ${f(items[h].lo)} · now ${f(items[h].cur)} · high ${f(items[h].hi)}`}/>}</Svg>}

export function ShareStack({title,series}:{title:string;series:{name:string;values:number[]}[]}){const W=600,H=300,P=8,n=series[0].values.length,tot=Array.from({length:n},(_,i)=>series.reduce((s,r)=>s+r.values[i],0)),x=linear([0,n-1],[P,W-P]),y=linear([0,1],[H-44,12]),[h,setH]=useState<number|null>(null);
 let cum=Array<number>(n).fill(0);const layers=series.map(r=>{const lo=cum.slice();cum=cum.map((c,i)=>c+r.values[i]/(tot[i]||1));const U=monotone(cum.map((v,i)=>[x(i),y(v)] as [number,number])),L=monotone(lo.map((v,i)=>[x(i),y(v)] as [number,number]).reverse());return U+L.replace(/^M/,"L")+"Z"});
 return <Svg title={title} desc={`Share of volume over ${n} days for ${series.map(s=>s.name).join(", ")}`} H={H} onMove={px=>setH(clamp(Math.round((px-P)/(W-2*P)*(n-1)),n))} onLeave={()=>setH(null)}>
  {layers.map((d,k)=><path key={k} d={d} fill={PAL[k%PAL.length]} fillOpacity=".8" stroke="#fff" className="fade"/>)}
  {series.map((r,k)=><g key={r.name}><circle cx={P+k*120+4} cy={H-16} r="5" fill={PAL[k%PAL.length]}/><text x={P+k*120+14} y={H-12} fontSize="11" fill="#444">{r.name}</text></g>)}
  {h!==null&&<g><line x1={x(h)} x2={x(h)} y1={12} y2={H-44} stroke="#fff" strokeWidth="2"/><Tip x={x(h)} y={34} t={series.map(r=>`${r.name} ${(r.values[h]/(tot[h]||1)*100).toFixed(0)}%`).join(" · ")}/></g>}</Svg>}

export function Heatstrip({title,items}:{title:string;items:{label:string;values:number[]}[]}){const W=600,RH=28,LX=110,n=items[0].values.length,cw=(W-LX)/n,H=items.length*RH+34,[h,setH]=useState<[number,number]|null>(null);
 return <Svg title={title} desc={`Activity heatstrip, ${items.length} rows by ${n} days`} H={H} onMove={(px,py)=>setH([clamp(Math.floor((py-4)/RH),items.length),clamp(Math.floor((px-LX)/cw),n)])} onLeave={()=>setH(null)}>
  {items.map((r,i)=>{const m=Math.max(...r.values)||1;return <g key={r.label}><text x={0} y={4+i*RH+RH/2+4} fontSize="12" fill="#444">{r.label.slice(0,14)}</text>{r.values.map((v,j)=><rect key={j} className="fade" style={{animationDelay:`${j*12}ms`}} x={LX+j*cw+1} y={4+i*RH+2} width={cw-2} height={RH-5} rx="4" fill={OR} fillOpacity={.07+.93*v/m}/>)}</g>})}
  <text x={LX} y={H-8} fontSize="10" fill="#999">older to latest · darker = busier than that row's own norm</text>
  {h&&<Tip x={LX+(h[1]+.5)*cw} y={4+h[0]*RH} t={`${items[h[0]].label} · day ${h[1]+1} · ${f(items[h[0]].values[h[1]])}`}/>}</Svg>}

function squarify(v:{label:string;value:number}[],X:number,Y:number,W:number,H:number){const tot=v.reduce((s,d)=>s+d.value,0)||1,sc=W*H/tot,d=[...v].sort((a,b)=>b.value-a.value).map(o=>({...o,a:o.value*sc})),out:{label:string;value:number;x:number;y:number;w:number;h:number}[]=[];let x=X,y=Y,w=W,h=H,row:typeof d=[];
 const worst=(r:typeof d,s:number)=>{const t=r.reduce((q,o)=>q+o.a,0),mx=Math.max(...r.map(o=>o.a)),mn=Math.min(...r.map(o=>o.a));return Math.max(s*s*mx/(t*t),t*t/(s*s*mn))};
 const flush=()=>{const t=row.reduce((q,o)=>q+o.a,0);if(w>=h){const rw=t/h;let yy=y;row.forEach(o=>{const oh=o.a/rw;out.push({label:o.label,value:o.value,x,y:yy,w:rw,h:oh});yy+=oh});x+=rw;w-=rw}else{const rh=t/w;let xx=x;row.forEach(o=>{const ow=o.a/rh;out.push({label:o.label,value:o.value,x:xx,y,w:ow,h:rh});xx+=ow});y+=rh;h-=rh}row=[]};
 for(const o of d){const s=Math.min(w,h);if(row.length&&worst([...row,o],s)>worst(row,s))flush();row.push(o)}if(row.length)flush();return out}
export function Treemap({title,items}:{title:string;items:{label:string;value:number}[]}){const W=600,H=320,r=squarify(items.filter(i=>i.value>0),0,0,W,H),mx=Math.max(...r.map(o=>o.value)),tot=r.reduce((s,o)=>s+o.value,0),[h,setH]=useState<number|null>(null);
 return <Svg title={title} desc={`Treemap of ${r.length} items sized by value`} H={H} onMove={(px,py)=>{const k=r.findIndex(o=>px>=o.x&&px<=o.x+o.w&&py>=o.y&&py<=o.y+o.h);setH(k<0?null:k)}} onLeave={()=>setH(null)}>
  {r.map((o,i)=><g key={o.label} className="fade" style={{animationDelay:`${i*40}ms`}}><rect x={o.x+2} y={o.y+2} width={Math.max(0,o.w-4)} height={Math.max(0,o.h-4)} rx="12" fill={OR} fillOpacity={(.1+.55*o.value/mx)*(h===null||h===i?1:.6)}/>{o.w>70&&o.h>40&&<><text x={o.x+14} y={o.y+26} fontSize="13" fill="#111">{o.label.slice(0,16)}</text><text x={o.x+14} y={o.y+44} fontSize="11" fill="#555">{(o.value/tot*100).toFixed(1)}%</text></>}</g>)}
  {h!==null&&<Tip x={r[h].x+r[h].w/2} y={r[h].y+r[h].h/2} t={`${r[h].label}: ${f(r[h].value)} (${(r[h].value/tot*100).toFixed(1)}%)`}/>}</Svg>}
