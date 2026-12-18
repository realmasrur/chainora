import {ImageResponse} from "next/og";import {getInsights} from "@/lib/engine";import {detect} from "@/lib/insights";import {paths} from "@/lib/chartSvg";
export async function GET(_:Request,{params}:{params:{id:string}}){
 const i=(await getInsights()).items.find(x=>x.id===decodeURIComponent(params.id));const cs=i?.chartSpec as any,q=cs?.series?paths(cs.series,1040,260):null;
 return new ImageResponse(<div style={{display:"flex",flexDirection:"column",width:"100%",height:"100%",background:"#F6F6F6",padding:48}}>
  <div style={{display:"flex",flexDirection:"column",flex:1,background:"#fff",borderRadius:40,padding:48}}>
   <div style={{display:"flex",color:"#E8590C",fontSize:26}}>{i?.type??"Chainora"}</div>
   <div style={{display:"flex",fontSize:46,fontWeight:300,marginTop:12}}>{i?.headline??"Insight not found"}</div>
   {q&&<svg width="1040" height="260" viewBox="0 0 1040 260" style={{marginTop:"auto"}}><path d={q.area} fill="#E8590C" fillOpacity={0.15}/><path d={q.line} fill="none" stroke="#E8590C" strokeWidth={4}/></svg>}
  </div></div>,{width:1200,height:630})}
