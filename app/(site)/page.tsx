import {getInsights} from "@/lib/engine";import Pulse from "@/components/Pulse";import PrintButton from "@/components/PrintButton";import Reveal from "@/components/Reveal";import ShareBar from "@/components/ShareBar";import Chart from "@/components/charts/Chart";import WalletLens,{Touch} from "@/components/WalletLens";
export default async function Home(){const {pools,source,items,watch}=await getInsights();
 const sum=(a:number[])=>a.reduce((s,x)=>s+x,0),lens=pools.map(p=>{const a=p.vol.slice(-7),b=p.vol.slice(-14,-7);return{id:p.id,name:p.name,mints:p.mints,chg:b.length?sum(a)/(sum(b)||1)-1:0}});
 return <div>
{!source.live&&<div className="no-print mb-4 rounded-2xl bg-tint text-accent text-sm px-4 py-3">Demo data. {source.note?`Live call failed: ${source.note}.`:"No API key found."}</div>}
<div className="print-chrome flex flex-wrap items-center justify-between gap-3 mb-6"><h1 className="text-3xl sm:text-4xl font-light">Today's briefing</h1><PrintButton label="Download PDF"/></div><WalletLens pools={lens}/><Pulse assets={watch}/>
<div className="grid gap-4 sm:gap-6 md:grid-cols-2">{items.map((i,k)=><Reveal key={i.id} delay={(k%2)*90} className="min-w-0"><article className="card p-4 sm:p-6 min-w-0">
<Touch mints={i.poolIds.flatMap(id=>pools.find(p=>p.id===id)?.mints??[])}/><div className="text-xs text-neutral-500 mb-1">{i.type}</div><h2 className="text-lg sm:text-xl font-medium mb-3">{i.headline}</h2>
<Chart spec={i.chartSpec}/>
<p className="text-sm mt-3">{i.whatHappened} {i.context}</p><p className="text-sm text-neutral-600 mt-2"><b>Why it matters:</b> {i.whyItMatters}</p>
<p className="text-sm text-neutral-600"><b>Watch next:</b> {i.watchNext}</p><p className="text-xs text-neutral-400 mt-2">{i.caveat}</p>
<ShareBar id={i.id} title={i.headline}/><details className="mt-3 text-xs"><summary className="cursor-pointer min-h-[44px] flex items-center">How we calculated this</summary>{i.method}</details></article></Reveal>)}</div></div>}
