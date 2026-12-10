import {getInsights} from "@/lib/engine";import {detect} from "@/lib/insights";import {labSpecs} from "@/lib/chartlab";import Chart from "@/components/charts/Chart";
export default async function Embed({params,searchParams}:{params:{id:string};searchParams:{theme?:string}}){
 const {pools,items}=await getInsights(),id=decodeURIComponent(params.id),i=items.find(x=>x.id===id),lab=labSpecs(pools).find(x=>x.id===id);
 const spec=i?.chartSpec??lab?.spec,title=i?.headline??lab?.spec.title;if(!spec)return <p className="p-4">Chart not found.</p>;
 const t=searchParams.theme,bg=t==="dark"?"#111":t==="transparent"?"transparent":"#fff";
 return <div style={{background:bg,color:t==="dark"?"#fff":"#111",padding:16,fontFamily:"var(--font-sans),sans-serif"}}><div style={{fontSize:14,marginBottom:8}}>{title}</div><Chart spec={spec}/></div>}
