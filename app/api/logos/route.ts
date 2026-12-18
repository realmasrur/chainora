import {getLogos} from "@/lib/logos";
export async function GET(req:Request){const u=new URL(req.url),list=(k:string)=>(u.searchParams.get(k)||"").split(",").map(s=>s.trim()).filter(Boolean);
 const ids=list("ids").filter(s=>/^[a-z0-9._-]{1,80}$/.test(s)).slice(0,50),mints=list("mints").filter(s=>/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)).slice(0,30);
 const logos=ids.length||mints.length?await getLogos(ids,mints):{};
 return Response.json({logos},{headers:{"Cache-Control":"public, s-maxage=86400, stale-while-revalidate=604800"}})}
