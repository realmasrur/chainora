import {TITLE,DEK,SECTIONS} from "@/lib/article";import CopyLink from "@/components/CopyLink";import PrintButton from "@/components/PrintButton";
const DESC="How a Solana insight engine was built for the CoinGecko hackathon, what broke, and advice for builders.";
export const metadata={title:`${TITLE} · Chainora`,description:DESC,openGraph:{title:TITLE,description:DESC,type:"article" as const,images:["/og/fee-eff"]},twitter:{card:"summary_large_image" as const,title:TITLE,description:DESC,images:["/og/fee-eff"]}};
const rich=(s:string)=>s.split("**").map((t,i)=>i%2?<b key={i} className="font-medium text-neutral-900">{t}</b>:t);
export default function Page(){const tweet=`https://twitter.com/intent/tweet?text=${encodeURIComponent("Why I built Chainora, a Solana insight engine:")}&url=${encodeURIComponent("https://chainora.corb.space/why-chainora")}`;
 return <article className="max-w-2xl mx-auto">
  <div className="text-xs text-accent mb-2">The story behind Chainora</div>
  <h1 className="text-3xl sm:text-5xl font-light leading-tight mb-4">{TITLE}</h1>
  <p className="text-neutral-500 italic mb-6">{DEK}</p>
  <div className="no-print flex flex-wrap gap-2 mb-10"><a href={tweet} target="_blank" rel="noreferrer" className="rounded-full bg-accent text-white px-5 min-h-[44px] inline-flex items-center text-sm">Share on X</a><CopyLink/><PrintButton label="Save as PDF"/></div>
  {SECTIONS.map(s=><section key={s.h} className="mb-10"><h2 className="text-2xl font-light mb-4">{s.h}</h2>
   {s.p?.map((t,i)=><p key={i} className="text-[17px] leading-relaxed text-neutral-700 mb-4">{rich(t)}</p>)}
   {s.ol&&<ol className="list-decimal pl-6 space-y-3 text-[17px] leading-relaxed text-neutral-700">{s.ol.map((t,i)=><li key={i}>{rich(t)}</li>)}</ol>}</section>)}
  <div className="no-print border-t pt-6 mb-10 flex flex-wrap gap-3 text-sm"><a href="/" className="text-accent min-h-[44px] flex items-center">Open today's briefing</a><a href="/status" className="text-accent min-h-[44px] flex items-center">System status</a></div></article>}
