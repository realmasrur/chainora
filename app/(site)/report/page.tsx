import {weekly} from "@/lib/report";import CopyHtml from "@/components/CopyHtml";import PrintButton from "@/components/PrintButton";import Reveal from "@/components/Reveal";import Chart from "@/components/charts/Chart";
export const dynamic="force-dynamic";
export default async function Report(){const r=await weekly();return <div className="max-w-3xl mx-auto">
<style>{`@media print{header,footer,.no-print{display:none!important}body{background:#fff}.card{box-shadow:none;break-inside:avoid}}`}</style>
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2 no-print"><h1 className="text-3xl sm:text-4xl font-light">Weekly report</h1><div className="flex flex-wrap gap-2"><CopyHtml html={r.html}/><PrintButton label="Download PDF"/></div></div>
<p className="text-sm text-neutral-500 mb-6">Generated {new Date(r.generatedAt).toUTCString()} {r.live?"":" · Demo data"}</p>
<div className="space-y-4">{r.items.map(i=><Reveal key={i.id}><article className="card p-4 sm:p-6 min-w-0"><div className="text-xs text-accent mb-1">{i.type}</div><h2 className="text-lg sm:text-xl font-medium mb-3">{i.headline}</h2><Chart spec={i.chartSpec}/>
<p className="text-sm mt-3">{i.whatHappened} {i.context}</p><p className="text-sm text-neutral-600 mt-2"><b>Why it matters:</b> {i.whyItMatters}</p><p className="text-sm text-neutral-600"><b>Watch next:</b> {i.watchNext}</p><p className="text-xs text-neutral-400 mt-2">{i.caveat}</p></article></Reveal>)}</div></div>}
