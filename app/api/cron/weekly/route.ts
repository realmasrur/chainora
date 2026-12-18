import {revalidatePath} from "next/cache";import {weekly} from "@/lib/report";
export const dynamic="force-dynamic";
export async function GET(req:Request){const s=process.env.CRON_SECRET;if(s&&req.headers.get("authorization")!==`Bearer ${s}`)return new Response("unauthorized",{status:401});
 revalidatePath("/report");revalidatePath("/feed.xml");const r=await weekly();return Response.json({ok:true,insights:r.items.length,generatedAt:r.generatedAt})}
