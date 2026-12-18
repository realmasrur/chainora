import type {Pool} from "./demo";import type {Insight} from "./insights";
const sum=(a:number[])=>a.reduce((s,x)=>s+x,0),mean=(a:number[])=>sum(a)/(a.length||1),sd=(a:number[])=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
const usd=(n:number)=>n>=1e6?`$${(n/1e6).toFixed(1)}M`:`$${(n/1e3).toFixed(0)}K`,pc=(x:number)=>`${x>=0?"+":""}${(x*100).toFixed(0)}%`;
const CAV="Sampled pools only; patterns here are consistent with, not proof of, any cause.";
function corr(a:number[],b:number[]){const n=Math.min(a.length,b.length),x=a.slice(-n),y=b.slice(-n),mx=mean(x),my=mean(y);let c=0,vx=0,vy=0;for(let i=0;i<n;i++){c+=(x[i]-mx)*(y[i]-my);vx+=(x[i]-mx)**2;vy+=(y[i]-my)**2}return c/Math.sqrt(vx*vy||1)}
const lr=(px:number[][])=>px.slice(1).map((c,i)=>Math.log((c[3]||1)/(px[i][3]||1)));
export function detectMore(P:Pool[]):Insight[]{const out:Insight[]=[],L=P[0].vol.length,top=[...P].sort((a,b)=>b.tvl-a.tvl);
 // 1 Liquidity migration
 const dex=[...new Set(P.map(p=>p.dex))];
 if(dex.length>=2){const k=Math.min(7,L>>1),vs=(d:string,f:number,t:number)=>sum(P.filter(p=>p.dex===d).flatMap(p=>p.vol.slice(f,t)));
  const a=dex.map(d=>vs(d,0,k)),b=dex.map(d=>vs(d,L-k,L)),ta=sum(a)||1,tb=sum(b)||1,d=dex.map((n,i)=>({n,a:a[i]/ta,b:b[i]/tb})),mv=[...d].sort((x,y)=>Math.abs(y.b-y.a)-Math.abs(x.b-x.a))[0],pts=(mv.b-mv.a)*100,tvl=sum(P.filter(p=>p.dex===mv.n).map(p=>p.tvl))/sum(P.map(p=>p.tvl));
  if(Math.abs(pts)>=2)out.push({id:"migration",type:"Liquidity migration",severity:Math.abs(pts)*1.2,headline:`${mv.n} ${pts>0?"gained":"lost"} ${Math.abs(pts).toFixed(1)} points of volume share`,
   whatHappened:`${mv.n} went from ${(mv.a*100).toFixed(0)}% to ${(mv.b*100).toFixed(0)}% of sampled volume.`,context:`Compared across the first and last ${k} days of the window. It holds ${(tvl*100).toFixed(0)}% of sampled TVL today.`,
   whyItMatters:`Volume moving between venues changes where traders get the best fills and where fees are earned.`,watchNext:`Whether TVL share follows volume share over the next week.`,caveat:CAV+" TVL share is a snapshot, not a history.",
   method:`share_d = Σ volume(pools on DEX d) / Σ volume(all pools), averaged over the first k and last k days (k=${k}). Shift = share_last − share_first, in percentage points. Flagged when |shift| ≥ 2.`,
   metrics:{pts,tvlShare:tvl},poolIds:[],chartSpec:{kind:"share",title:"Volume share by DEX",series:dex.map(n=>({name:n,values:Array.from({length:L},(_,i)=>sum(P.filter(p=>p.dex===n).map(p=>p.vol[i])))}))}})}
 // 2 Volatility regime
 const ref=top.find(p=>p.px?.length>=14&&(p.ageDays??999)>7);
 if(ref){const r=lr(ref.px),w=7,s:number[]=[];for(let i=w;i<=r.length;i++)s.push(sd(r.slice(i-w,i))*100);
  if(s.length>=8){const cur=s.at(-1)!,pct=s.filter(v=>v<=cur).length/s.length;
   if(pct>=.85||pct<=.15)out.push({id:"vol-regime",type:"Volatility regime",severity:Math.abs(pct-.5)*16,headline:`${ref.name} realised volatility is near the ${pct>=.85?"top":"bottom"} of its range`,
    whatHappened:`7-day realised volatility is ${cur.toFixed(1)}% per day, the ${(pct*100).toFixed(0)}th percentile of its own window.`,context:`Over the ${r.length}-day sample it ranged from ${Math.min(...s).toFixed(1)}% to ${Math.max(...s).toFixed(1)}%.`,
    whyItMatters:`A change of regime alters slippage, liquidation risk and how far liquidity providers are exposed to price moves.`,watchNext:`Whether volatility stays outside its usual band for a second week.`,caveat:CAV+` Range uses the ${r.length} days available, not 90.`,
    method:`vol_t = stdev(daily log returns of close, 7-day window). Percentile = share of rolling windows with vol ≤ latest. Flagged at ≥ 85th or ≤ 15th percentile. Pool: ${ref.name} (largest TVL with price history).`,
    metrics:{vol:cur,pct},poolIds:[ref.id],chartSpec:{kind:"area",title:`${ref.name} 7-day realised volatility (%)`,series:s,note:{i:s.length-1,label:`${cur.toFixed(1)}%`}}})}}
 // 3 Buy/sell pressure
 const bs=P.filter(p=>p.buys!=null&&p.sells!=null&&p.buys!+p.sells!>=200).map(p=>{const n=p.buys!+p.sells!,b=p.buys!/n;return{p,n,b,z:(b-.5)/Math.sqrt(.25/n)}});
 if(bs.length){const m=[...bs].sort((x,y)=>Math.abs(y.z)-Math.abs(x.z))[0];
  if(Math.abs(m.z)>=3)out.push({id:"pressure",type:"Buy/sell pressure",severity:Math.abs(m.z)/2,headline:`${m.p.name} trades skew ${m.b>.5?"to buys":"to sells"}`,
   whatHappened:`${(m.b*100).toFixed(0)}% of ${m.n.toLocaleString()} trades in the last 24h were buys.`,context:`A balanced pool would sit near 50%; this is a z-score of ${m.z.toFixed(1)}.`,
   whyItMatters:`Persistent one-sided flow is consistent with directional positioning, though trade count says nothing about size.`,watchNext:`Whether the skew persists over a second day.`,caveat:CAV+" Counts transactions, not dollar volume.",
   method:`b = buys / (buys + sells), 24h. z = (b − 0.5) / √(0.25 / n). Flagged at |z| ≥ 3 with n ≥ 200.`,metrics:{b:m.b,z:m.z},poolIds:[m.p.id],chartSpec:{kind:"diverging",title:"Buy share minus 50%",items:bs.map(x=>({label:x.p.name,value:x.b-.5}))}})}
 // 4 New-pool surge and graveyard
 const tot=sum(P.map(p=>p.vol[L-1]))||1,nw=P.filter(p=>p.ageDays!=null&&p.ageDays<=7).map(p=>({p,s:p.vol[L-1]/tot})).sort((a,b)=>b.s-a.s)[0];
 if(nw&&nw.s>=.02)out.push({id:"new-pool",type:"New-pool surge",severity:nw.s*40,headline:`${nw.p.name}, only ${Math.max(1,Math.round(nw.p.ageDays!))} days old, already takes ${(nw.s*100).toFixed(0)}% of volume`,
  whatHappened:`${nw.p.name} on ${nw.p.dex} traded ${usd(nw.p.vol[L-1])} in the latest day.`,context:`That is ${(nw.s*100).toFixed(1)}% of the sample's volume.`,whyItMatters:`Fast-rising new pools show where attention is going, and are also where thin liquidity and manipulation risk concentrate.`,watchNext:`Whether volume holds after the first week.`,caveat:CAV+" New pools are only visible while they rank.",
  method:`Pools with age ≤ 7 days (from pool_created_at). share = latest-day volume / Σ latest-day volume. Flagged at ≥ 2%.`,metrics:{share:nw.s},poolIds:[nw.p.id],chartSpec:{kind:"treemap",title:"Latest-day volume by pool",items:P.map(p=>({label:p.name,value:p.vol[L-1]}))}});
 const wk=(p:Pool)=>{const a=sum(p.vol.slice(-7)),b=sum(p.vol.slice(-14,-7));return b?a/b-1:0},dead=P.filter(p=>L>=14&&wk(p)<=-.9);
 if(dead.length)out.push({id:"graveyard",type:"Graveyard",severity:6+dead.length,headline:`${dead.length} tracked pool${dead.length>1?"s":""} lost over 90% of weekly volume`,
  whatHappened:`${dead.map(p=>p.name).join(", ")} ${dead.length>1?"each":""} fell by more than 90% week over week.`,context:`Other pools in the sample moved between ${pc(Math.min(...P.map(wk)))} and ${pc(Math.max(...P.map(wk)))}.`,whyItMatters:`Looking only at winners overstates how healthy the market is; the decliners are part of the picture.`,watchNext:`Whether liquidity is withdrawn or only volume has moved on.`,caveat:CAV+" Pools that die usually leave rankings, so the true graveyard is larger than what this sample shows.",
  method:`change = Σ volume(last 7d) / Σ volume(previous 7d) − 1. Flagged at ≤ −90%.`,metrics:{count:dead.length},poolIds:dead.map(p=>p.id),chartSpec:{kind:"diverging",title:"Week-over-week volume change",items:P.map(p=>({label:p.name,value:wk(p)}))}});
 // 5 Correlation break
 const sol=top.find(p=>p.name.startsWith("SOL/")&&p.px?.length>=15&&(p.ageDays??999)>7);
 if(sol){const rs=lr(sol.px),c=P.filter(p=>p!==sol&&p.px?.length>=15&&(p.ageDays??999)>7).map(p=>{const r=lr(p.px);return{p,full:corr(rs,r),rec:corr(rs.slice(-7),r.slice(-7))}}).sort((a,b)=>(a.rec-a.full)-(b.rec-b.full)),w=c[0];
  if(w&&w.rec-w.full<=-.5)out.push({id:"corr-break",type:"Correlation break",severity:(w.full-w.rec)*6,headline:`${w.p.name} has decoupled from SOL`,
   whatHappened:`Correlation of daily returns with ${sol.name} fell from ${w.full.toFixed(2)} to ${w.rec.toFixed(2)} over the last 7 days.`,context:`The comparison set is the other tracked pools; Chainora cannot tell which are memecoins.`,whyItMatters:`When a token stops following SOL, SOL-based hedges and market-wide narratives explain less of its moves.`,watchNext:`Whether correlation recovers or the gap widens.`,caveat:CAV+" Seven daily returns is a short window.",
   method:`ρ = Pearson correlation of daily log returns (close) vs ${sol.name}, over the full window and the last 7 days. Flagged when ρ_7d − ρ_full ≤ −0.5.`,metrics:{full:w.full,rec:w.rec},poolIds:[w.p.id],chartSpec:{kind:"slope",title:"Correlation with SOL",aLabel:"Full window",bLabel:"Last 7d",items:c.map(x=>({label:x.p.name,a:x.full,b:x.rec}))}})}
 return out}
