import {getInsights} from "@/lib/engine";import {detect} from "@/lib/insights";
const esc=(s:string)=>s.replace(/[<>&]/g,c=>(({"<":"&lt;",">":"&gt;","&":"&amp;"} as Record<string,string>)[c]));
export async function GET(){const items=(await getInsights()).items.map(i=>`<item><title>${esc(i.headline)}</title><description>${esc(i.whatHappened+" "+i.context)}</description><guid>${esc(i.id)}</guid></item>`).join("");
 return new Response(`<?xml version="1.0"?><rss version="2.0"><channel><title>Chainora</title><link>/</link><description>Solana insights </description>${items}</channel></rss>`,{headers:{"content-type":"application/rss+xml"}})}
