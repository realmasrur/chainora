import {demoPools,type Pool} from "./demo";
export type Source={live:boolean;plan:string;note?:string};
const plan=()=>(process.env.COINGECKO_PLAN||"demo").toLowerCase();
export async function cg(path:string,rev=300){const key=process.env.COINGECKO_API_KEY||process.env.COINGECKO_PRO_API_KEY;if(!key)throw new Error("COINGECKO_API_KEY is not set");
 const pro=plan()!=="demo";const r=await fetch((pro?"https://pro-api.coingecko.com/api/v3":"https://api.coingecko.com/api/v3")+path,{headers:{[pro?"x-cg-pro-api-key":"x-cg-demo-api-key"]:key,accept:"application/json"},next:{revalidate:rev}});
 if(!r.ok)throw new Error(`CoinGecko responded ${r.status}`);return r.json()}
const cap=(s:string)=>s.split("-").map(x=>x[0].toUpperCase()+x.slice(1)).join(" ");
export async function getPools(limit=16,trim=true):Promise<{pools:Pool[];source:Source}>{
 try{let list:any[]=[];
  for(let pg=1;pg<=Math.ceil(limit/20);pg++){try{list=[...list,...(await cg(`/onchain/networks/solana/pools?page=${pg}&sort=h24_volume_usd_desc`)).data]}catch{}}
  if(list.length<5)list=[...list,...(await cg("/onchain/networks/solana/trending_pools?page=1")).data];
  const seen=new Set<string>();list=list.filter(p=>!seen.has(p.attributes.address)&&seen.add(p.attributes.address)).slice(0,limit);
  const res=await Promise.allSettled(list.map(async p=>{const a=p.attributes;
   const o=await cg(`/onchain/networks/solana/pools/${a.address}/ohlcv/day?aggregate=1&limit=30`);
   const L0=(o.data.attributes.ohlcv_list as number[][]).slice().reverse(),vol=L0.map(r=>+r[5]),px=L0.map(r=>[+r[1],+r[2],+r[3],+r[4]]);const rel=p.relationships||{};
   const mint=(k:string)=>String(rel[k]?.data?.id||"").replace(/^solana_/,"");
   return{id:a.address as string,name:String(a.name).replace(/\s[\d.]+%$/,"").replace(" / ","/"),dex:cap(rel.dex?.data?.id||"unknown"),tvl:+a.reserve_in_usd||1,vol,px,buys:a.transactions?.h24?.buys,sells:a.transactions?.h24?.sells,ageDays:a.pool_created_at?(Date.now()-Date.parse(a.pool_created_at))/864e5:undefined,mints:[mint("base_token"),mint("quote_token")]}}));
  const raw=res.flatMap(r=>r.status==="fulfilled"&&r.value.vol.length>=8?[r.value]:[]);
  if(raw.length<3){const bad=res.find(r=>r.status==="rejected") as PromiseRejectedResult|undefined;throw new Error(`only ${raw.length} of ${list.length} pools returned usable history${bad?` (${bad.reason?.message})`:""}`)}
  const lens=raw.map(p=>p.vol.length).sort((a,b)=>b-a),n=lens[Math.min(4,lens.length-1)];
  return{pools:!trim?raw:raw.filter(p=>p.vol.length>=n).map(p=>({...p,vol:p.vol.slice(-n),px:p.px.slice(-n)})),source:{live:true,plan:plan()}}}
 catch(e){return{pools:demoPools(),source:{live:false,plan:plan(),note:(e as Error).message}}}}
