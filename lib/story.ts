import type {Pool} from "./demo";import type {ChartSpec} from "./insights";
export type Chapter={title:string;text:string;spec:ChartSpec};
const sum=(a:number[])=>a.reduce((s,x)=>s+x,0);
const usd=(n:number)=>n>=1e9?`$${(n/1e9).toFixed(1)}B`:n>=1e6?`$${(n/1e6).toFixed(1)}M`:`$${(n/1e3).toFixed(0)}K`;
export function chapters(P:Pool[]):Chapter[]{const n=P[0].vol.length,L=n-1,idx=Array.from({length:n},(_,i)=>i);
 const total=idx.map(i=>sum(P.map(p=>p.vol[i]))),avg=sum(total.slice(0,-1))/L;
 const top=[...P].sort((a,b)=>b.vol[L]-a.vol[L])[0];
 const share=idx.map(i=>[...P].map(p=>p.vol[i]).sort((a,b)=>b-a).slice(0,5).reduce((s,x)=>s+x,0)/total[i]);
 const eff=[...P].sort((a,b)=>b.vol[L]/b.tvl-a.vol[L]/a.tvl)[0];
 const chg=(p:Pool)=>p.vol[L]/((sum(p.vol.slice(-8,-1))/7)||1)-1;
 const mv=[...P].sort((a,b)=>Math.abs(chg(b))-Math.abs(chg(a)))[0],fl=[...P].sort((a,b)=>chg(a)-chg(b))[0];
 const pc=(x:number)=>`${x>=0?"+":""}${(x*100).toFixed(0)}%`;
 return[
 {title:"The week in one line",text:`Across the ${P.length} sampled pools, the latest day traded ${usd(total[L])}, ${pc(total[L]/avg-1)} versus the ${L}-day average of ${usd(avg)}.`,spec:{kind:"area",title:"Total sampled volume",series:total,note:{i:L,label:"Latest"}}},
 {title:"Where the volume sits",text:`${top.name} on ${top.dex} led with ${usd(top.vol[L])}, ${((top.vol[L]/total[L])*100).toFixed(0)}% of the sample.`,spec:{kind:"area",title:`${top.name} volume`,series:top.vol,note:{i:L,label:"Leader"}}},
 {title:"How concentrated is it",text:`The top five pools hold ${(share[L]*100).toFixed(0)}% of volume, against a period average of ${((sum(share)/n)*100).toFixed(0)}%. Few venues setting price is consistent with thinner competition.`,spec:{kind:"area",title:"Top-5 volume share",series:share}},
 {title:"Who works liquidity hardest",text:`${eff.name} turned over ${(eff.vol[L]/eff.tvl).toFixed(2)}x its liquidity in a day, the highest in the sample.`,spec:{kind:"area",title:`${eff.name} volume/TVL`,series:eff.vol.map(v=>v/eff.tvl)}},
 {title:"The biggest surprise",text:`${mv.name} moved ${pc(chg(mv))} against its prior 7-day average. This coincided with the largest swing in the sample; we do not assert a cause.`,spec:{kind:"area",title:`${mv.name} volume`,series:mv.vol,note:{i:L,label:pc(chg(mv))}}},
 {title:"What faded",text:`${fl.name} fell ${pc(chg(fl))} versus its prior week. Looking at decliners too avoids survivorship bias. Sample size is small, so treat it as a prompt to look closer.`,spec:{kind:"area",title:`${fl.name} volume`,series:fl.vol,note:{i:L,label:pc(chg(fl))}}}]}
