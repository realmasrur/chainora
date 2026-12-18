import type {Pool} from "./demo";import type {Spec} from "./chartspec";
export type Lab={id:string;name:string;spec:Spec;so:string};
const sum=(a:number[])=>a.reduce((s,x)=>s+x,0),pc=(x:number)=>`${x>=0?"+":""}${(x*100).toFixed(0)}%`;
export function labSpecs(P:Pool[]):Lab[]{const L=P[0].vol.length,top=[...P].sort((a,b)=>b.vol[L-1]-a.vol[L-1]),T=top.slice(0,6);
 const chg=(p:Pool)=>{const a=p.vol.slice(-7),b=p.vol.slice(-14,-7);return b.length?sum(a)/(sum(b)||1)-1:0};
 const ch=[...P].sort((a,b)=>chg(b)-chg(a)),dexes=[...new Set(P.map(p=>p.dex))],tp=top[0];
 const sh=dexes.map(d=>({name:d,values:Array.from({length:L},(_,i)=>sum(P.filter(p=>p.dex===d).map(p=>p.vol[i])))})).sort((a,b)=>b.values[L-1]-a.values[L-1]);
 const s0=sh[0],s0a=s0.values[0]/sum(sh.map(s=>s.values[0])),s0b=s0.values[L-1]/sum(sh.map(s=>s.values[L-1]));
 const out:Lab[]=[
 {id:"lab-sparkline",name:"Sparkline",spec:{kind:"sparkline",title:`${tp.name} volume`,series:tp.vol},so:`${tp.name} is the busiest pool in the sample; the line shows its daily volume.`},
 {id:"lab-diverging",name:"Diverging bars",spec:{kind:"diverging",title:"Week-over-week volume change",items:P.map(p=>({label:p.name,value:chg(p)}))},so:`${ch[0].name} gained most (${pc(chg(ch[0]))}); ${ch.at(-1)!.name} fell most (${pc(chg(ch.at(-1)!))}).`},
 {id:"lab-slope",name:"Slope chart",spec:{kind:"slope",title:"Average daily volume, prior week vs this week",aLabel:"Prior 7d",bLabel:"Last 7d",items:T.map(p=>({label:p.name,a:sum(p.vol.slice(-14,-7))/7||p.vol[0],b:sum(p.vol.slice(-7))/7}))},so:"Lines that rise are pools gaining activity; steeper means a bigger shift."},
 {id:"lab-dumbbell",name:"Dumbbell",spec:{kind:"dumbbell",title:"Latest volume inside its window range",items:T.map(p=>({label:p.name,lo:Math.min(...p.vol),hi:Math.max(...p.vol),cur:p.vol[L-1]}))},so:"A dot near the right edge means volume is close to its highest point in the window."},
 {id:"lab-share",name:"Share stack",spec:{kind:"share",title:"Volume share by DEX",series:sh},so:`${s0.name} held ${(s0b*100).toFixed(0)}% of sampled volume, versus ${(s0a*100).toFixed(0)}% at the start. Sample covers only the pools shown.`},
 {id:"lab-heat",name:"Heatstrip",spec:{kind:"heat",title:"Daily activity by pool",items:T.map(p=>({label:p.name,values:p.vol}))},so:"Dark cells are days busy relative to that pool's own norm, so clusters of dark show bursts."},
 {id:"lab-treemap",name:"Treemap",spec:{kind:"treemap",title:"Latest-day volume by pool",items:P.map(p=>({label:p.name,value:p.vol[L-1]}))},so:`${tp.name} takes ${(tp.vol[L-1]/sum(P.map(p=>p.vol[L-1]))*100).toFixed(0)}% of the sample's latest-day volume.`}];
 if(tp.px?.length)out.splice(1,0,{id:"lab-candles",name:"Candles",spec:{kind:"candles",title:`${tp.name} price candles`,candles:tp.px},so:`Daily open/high/low/close for ${tp.name}. Green closes above its open.`});
 return out}
