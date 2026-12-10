import {getAssets} from "@/lib/markets";export const dynamic="force-dynamic";
export async function GET(req:Request){const u=new URL(req.url),kk=u.searchParams.get("kind"),k=(kk==="stock"||kk==="popular"?kk:"crypto") as "stock"|"popular"|"crypto",q=(u.searchParams.get("q")||"").slice(0,40).trim();return Response.json(await getAssets(k,q||undefined))}
