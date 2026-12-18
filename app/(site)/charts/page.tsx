import {getPools} from "@/lib/coingecko";import {labSpecs} from "@/lib/chartlab";import Reveal from "@/components/Reveal";import Chart from "@/components/charts/Chart";
import DataNotice from "@/components/DataNotice";
export const dynamic="force-dynamic";
export default async function Page(){const {pools,source}=await getPools();const labs=labSpecs(pools);
 return <div><DataNotice live={source.live} note={source.note}/><h1 className="text-3xl sm:text-4xl font-light mb-1">Chart lab</h1><p className="text-sm text-neutral-500 mb-6">All custom SVG, no chart library.{source.live?"":" Demo data."}</p>
 <div className="grid gap-4 sm:gap-6 md:grid-cols-2">{labs.map((l,k)=><Reveal key={l.id} delay={(k%2)*90} className="min-w-0"><article className={"card p-4 sm:p-6 min-w-0 "+(l.spec.kind==="sparkline"?"":"")}><div className="text-xs text-neutral-500 mb-1">{l.name}</div><h2 className="font-medium mb-3">{l.spec.title}</h2>
 <div className={l.spec.kind==="sparkline"?"max-w-xs":""}><Chart spec={l.spec}/></div><p className="text-sm text-neutral-600 mt-3">{l.so}</p><a className="inline-flex items-center min-h-[44px] text-sm text-accent" href={`/embed/${l.id}`}>Open embed</a></article></Reveal>)}</div></div>}
