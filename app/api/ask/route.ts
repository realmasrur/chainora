import {ask} from "@/lib/ask";export const dynamic="force-dynamic";
export async function GET(req:Request){const q=(new URL(req.url).searchParams.get("q")||"").trim();if(!q)return Response.json({ok:false,answer:"Ask a question about the data.",cites:[],scope:""});return Response.json(await ask(q))}
