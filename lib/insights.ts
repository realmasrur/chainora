import type {Pool} from "./demo";import type {Spec} from "./chartspec";import {detectMore} from "./detectors2";
export type ChartSpec={kind:"area";title:string;series:number[];note?:{i:number;label:string}};
export type Insight={id:string;type:string;severity:number;headline:string;whatHappened:string;context:string;whyItMatters:string;watchNext:string;caveat:string;method:string;metrics:Record<string,number>;poolIds:string[];chartSpec:ChartSpec|Spec};
const mean=(a:number[])=>a.reduce((s,x)=>s+x,0)/a.length;
const sd=(a:number[])=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))||1};
const med=(a:number[])=>{const s=[...a].sort((x,y)=>x-y),h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2};
const usd=(n:number)=>n>=1e6?`$${(n/1e6).toFixed(1)}M`:`$${(n/1e3).toFixed(0)}K`;
const CAVEAT="Demo or sampled data; patterns here are consistent with, not proof of, any cause.";
export function detect(pools:Pool[]):Insight[]{const out:Insight[]=[];
for(const p of pools){if((p.ageDays??999)<=7)continue;const hist=p.vol.slice(0,-1),last=p.vol.at(-1)!,m=med(hist),z=(last-mean(hist))/sd(hist);
 if(Math.abs(z)>=2)out.push({id:`vol-${p.id}`,type:"Volume anomaly",severity:Math.abs(z)*Math.log10(p.tvl),
  headline:`${p.name} volume ${z>0?"jumped":"collapsed"} to ${(last/(m||1)).toFixed(1)}x its 30-day median`,
  whatHappened:`${p.name} on ${p.dex} traded ${usd(last)} in the latest day.`,
  context:`The 30-day median is ${usd(m)}; this is a z-score of ${z.toFixed(1)}.`,
  whyItMatters:`Moves this far from normal are rare and often precede changes in liquidity depth and slippage.`,
  watchNext:`Whether volume stays above ${usd(m*1.5)} for a second day.`,caveat:CAVEAT,
  method:`z = (v_latest − mean(v_prev29)) / stdev(v_prev29). Window: 30 daily points, n=${hist.length}. Ranked by |z|·log10(TVL).`,
  metrics:{z,last,median:m},poolIds:[p.id],chartSpec:{kind:"area",title:`${p.name} daily volume`,series:p.vol,note:{i:p.vol.length-1,label:z>0?"Spike":"Drop"}}})}
const eff=pools.map(p=>({p,e:p.vol.at(-1)!/p.tvl})).sort((a,b)=>b.e-a.e),top=eff[0];
out.push({id:"fee-eff",type:"Fee efficiency",severity:2.2,headline:`${top.p.name} earns the most per dollar of liquidity`,
 whatHappened:`Volume/TVL is ${top.e.toFixed(2)}x for ${top.p.name}.`,context:`Lowest is ${eff.at(-1)!.p.name} at ${eff.at(-1)!.e.toFixed(2)}x.`,
 whyItMatters:`Capital sitting in low-ratio pools earns less in fees per dollar.`,watchNext:`Whether liquidity follows the leader.`,caveat:CAVEAT,
 method:`efficiency = volume_24h / TVL. n=${pools.length} pools.`,metrics:{top:top.e},poolIds:[top.p.id],chartSpec:{kind:"area",title:"Volume/TVL, leader",series:top.p.vol.map(v=>v/top.p.tvl)}});
const tot=(i:number)=>pools.reduce((s,p)=>s+p.vol[i],0),share=(i:number)=>[...pools].map(p=>p.vol[i]).sort((a,b)=>b-a).slice(0,5).reduce((s,x)=>s+x,0)/tot(i);
const s=pools[0].vol.map((_,i)=>share(i));
if(pools.length>=8)out.push({id:"conc",type:"Concentration",severity:1.8,headline:`Top 5 pools hold ${(s.at(-1)!*100).toFixed(0)}% of volume`,
 whatHappened:`Top-5 share is ${(s.at(-1)!*100).toFixed(1)}% today.`,context:`30-day average ${(mean(s)*100).toFixed(1)}%.`,
 whyItMatters:`High concentration means fewer venues set the price.`,watchNext:`A sustained rise above its 30-day average.`,caveat:CAVEAT,
 method:`share = Σ top5 volume / Σ all volume, per day, over the sampled pools only.`,metrics:{share:s.at(-1)!},poolIds:[],chartSpec:{kind:"area",title:"Top-5 volume share",series:s}});
out.push(...detectMore(pools));return out.sort((a,b)=>b.severity-a.severity)}
