import {getDetail} from "@/lib/markets";export const dynamic="force-dynamic";
export async function GET(req:Request,{params}:{params:{id:string}}){const d=Number(new URL(req.url).searchParams.get("days")),days=[1,7,30].includes(d)?d:7;
 if(!/^[a-z0-9._-]{1,80}$/.test(params.id))return Response.json({error:"bad id"},{status:400});return Response.json(await getDetail(params.id,days))}
