import {getPools} from "@/lib/coingecko";
export const dynamic="force-dynamic";
type S="operational"|"degraded"|"down";
type Check={id:string;name:string;status:S;latencyMs:number|null;detail:string};
/** Public health check. Tests every upstream Chainora depends on. Never returns the key. */
export async function GET(){
 const key=(process.env.COINGECKO_API_KEY||process.env.COINGECKO_PRO_API_KEY||"").trim(),plan=(process.env.COINGECKO_PLAN||"demo").toLowerCase(),pro=plan!=="demo",host=pro?"pro-api.coingecko.com":"api.coingecko.com";
 const hit=async(path:string)=>{const t=Date.now();try{const r=await fetch(`https://${host}/api/v3${path}`,{headers:{[pro?"x-cg-pro-api-key":"x-cg-demo-api-key"]:key,accept:"application/json"},cache:"no-store"});const x=await r.text();let j:any=null;try{j=JSON.parse(x)}catch{}return{ok:r.ok,status:r.status,ms:Date.now()-t,j,body:r.ok?"":x.slice(0,120)}}catch(e){return{ok:false,status:0,ms:Date.now()-t,j:null as any,body:(e as Error).message}}};
 const rpc=async()=>{const t=Date.now(),url=process.env.NEXT_PUBLIC_SOLANA_RPC||"https://api.mainnet-beta.solana.com";try{const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"getHealth"}),cache:"no-store"});return{ok:r.ok,ms:Date.now()-t,status:r.status}}catch{return{ok:false,ms:Date.now()-t,status:0}}};
 const checks:Check[]=[{id:"config",name:"Configuration",status:key?"operational":"down",latencyMs:null,detail:key?`API key set · plan ${plan} · ${host}`:"COINGECKO_API_KEY is not set"}];
 if(key){
  const t0=Date.now();
  const [ping,mk,pl,rp,pipe]=await Promise.all([hit("/ping"),hit("/coins/markets?vs_currency=usd&ids=bitcoin"),hit("/onchain/networks/solana/pools?page=1"),rpc(),getPools(16)]);
  checks.push({id:"api",name:"CoinGecko API",status:ping.ok?"operational":"down",latencyMs:ping.ms,detail:ping.ok?"Reachable and key accepted":`HTTP ${ping.status}${ping.body?` · ${ping.body}`:""}`});
  checks.push({id:"prices",name:"Prices (coins/markets)",status:mk.ok&&mk.j?.length?"operational":"down",latencyMs:mk.ms,detail:mk.ok?"Returning live prices":`HTTP ${mk.status}`});
  const pools:any[]=pl.j?.data||[];
  checks.push({id:"pools",name:"Onchain pools",status:!pl.ok?"down":pools.length<10?"degraded":"operational",latencyMs:pl.ms,detail:pl.ok?`${pools.length} Solana pools listed`:`HTTP ${pl.status}`});
  const est=pools.filter(p=>+p.attributes.reserve_in_usd>=100000).slice(0,6),cs=await Promise.all(est.map(p=>hit(`/onchain/networks/solana/pools/${p.attributes.address}/ohlcv/day?aggregate=1&limit=30`))),good=cs.filter(c=>(c.j?.data?.attributes?.ohlcv_list?.length||0)>=6).length;
  checks.push({id:"history",name:"Pool history (daily candles)",status:pipe.source.live?"operational":!est.length?"down":good>=Math.ceil(est.length*.6)?"operational":good>=2?"degraded":"down",latencyMs:cs.length?Math.round(cs.reduce((s,c)=>s+c.ms,0)/cs.length):null,detail:pipe.source.live?`${pipe.pools.length} pools in the live sample have 6+ days of candles`:`${good} of ${est.length} sampled pools have 6+ days of candles`});
  checks.push({id:"pipeline",name:"Briefing data pipeline",status:pipe.source.live?"operational":"degraded",latencyMs:Date.now()-t0,detail:pipe.source.live?`Live data · ${pipe.pools.length} pools in the sample`:`Serving demo data · ${pipe.source.note||"live call failed"}`});
  checks.push({id:"rpc",name:"Solana RPC (wallet balances)",status:rp.ok?"operational":"degraded",latencyMs:rp.ms,detail:rp.ok?"Healthy":`HTTP ${rp.status||"error"}. Set NEXT_PUBLIC_SOLANA_RPC for a dedicated endpoint`})}
 const overall=checks.some(c=>c.status==="down")?"outage":checks.some(c=>c.status==="degraded")?"degraded":"operational";
 return Response.json({overall,checkedAt:new Date().toISOString(),checks,meta:{plan,host,env:process.env.VERCEL_ENV||null,region:process.env.VERCEL_REGION||null}})}
