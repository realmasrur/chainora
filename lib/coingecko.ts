import {demoPools,type Pool} from "./demo";
export type Source={live:boolean;plan:string;note?:string};
const plan=()=>(process.env.COINGECKO_PLAN||"demo").toLowerCase();
export async function cg(path:string,rev=300){const key=(process.env.COINGECKO_API_KEY||process.env.COINGECKO_PRO_API_KEY||"").trim();if(!key)throw new Error("COINGECKO_API_KEY is not set");
 const pro=plan()!=="demo";const r=await fetch((pro?"https://pro-api.coingecko.com/api/v3":"https://api.coingecko.com/api/v3")+path,{headers:{[pro?"x-cg-pro-api-key":"x-cg-demo-api-key"]:key,accept:"application/json"},next:{revalidate:rev}});
 if(!r.ok)throw new Error(`CoinGecko responded ${r.status}${r.status===401||r.status===403?" (key rejected: check COINGECKO_PLAN matches your key type)":r.status===429?" (rate limited)":""}`);return r.json()}
const cap=(s:string)=>s.split("-").map(x=>x[0].toUpperCase()+x.slice(1)).join(" ");
async function settleIn<T,R>(xs:T[],n:number,f:(x:T)=>Promise<R>){const out:PromiseSettledResult<R>[]=[];for(let i=0;i<xs.length;i+=n){out.push(...await Promise.allSettled(xs.slice(i,i+n).map(f)));if(i+n<xs.length)await new Promise(r=>setTimeout(r,250))}return out}
export async function getPools(limit=16,trim=true):Promise<{pools:Pool[];source:Source}>{
 try{const srcs=["/onchain/networks/solana/pools?page=1&sort=h24_volume_usd_liquidity_desc","/onchain/networks/solana/pools?page=2&sort=h24_volume_usd_liquidity_desc","/onchain/networks/solana/pools?page=1","/onchain/networks/solana/pools?page=1&sort=h24_volume_usd_desc","/onchain/networks/solana/trending_pools?page=1","/onchain/networks/solana/dexes/raydium/pools?page=1","/onchain/networks/solana/dexes/orca/pools?page=1","/onchain/networks/solana/dexes/meteora/pools?page=1"];
  const got=await Promise.allSettled(srcs.map(s=>cg(s)));let list:any[]=got.flatMap(g=>g.status==="fulfilled"?(g.value.data||[]):[]);
  if(!list.length)throw new Error("pool list unavailable");
  const seen=new Set<string>();list=list.filter(p=>!seen.has(p.attributes.address)&&seen.add(p.attributes.address)&&+p.attributes.reserve_in_usd>=100000).sort((a,b)=>+b.attributes.reserve_in_usd-+a.attributes.reserve_in_usd).slice(0,limit);
  const res=await settleIn(list,limit>20?8:4,async(p:any)=>{const a=p.attributes;
   const o=await cg(`/onchain/networks/solana/pools/${a.address}/ohlcv/day?aggregate=1&limit=30`);
   const L0=(o.data.attributes.ohlcv_list as number[][]).slice().reverse(),vol=L0.map(r=>+r[5]),px=L0.map(r=>[+r[1],+r[2],+r[3],+r[4]]);const rel=p.relationships||{};
   const mint=(k:string)=>String(rel[k]?.data?.id||"").replace(/^solana_/,"");
   return{id:a.address as string,name:String(a.name).replace(/\s[\d.]+%$/,"").replace(" / ","/"),dex:cap(rel.dex?.data?.id||"unknown"),tvl:+a.reserve_in_usd||1,vol,px,buys:a.transactions?.h24?.buys,sells:a.transactions?.h24?.sells,ageDays:a.pool_created_at?(Date.now()-Date.parse(a.pool_created_at))/864e5:undefined,mints:[mint("base_token"),mint("quote_token")]}});
  const ok=res.flatMap(r=>r.status==="fulfilled"&&r.value.vol.length>=1?[r.value]:[]),raw=ok.filter(p=>p.vol.length>=6),young=ok.filter(p=>p.vol.length<6&&(p.ageDays??99)<=7).slice(0,3);
  if(raw.length<2){const bad=res.find(r=>r.status==="rejected") as PromiseRejectedResult|undefined;throw new Error(`only ${raw.length} of ${list.length} pools returned usable history (candles per pool: ${res.map(r=>r.status==="fulfilled"?r.value.vol.length:"err").join(",")})${bad?` (${bad.reason?.message})`:""}`)}
  const lens=raw.map(p=>p.vol.length).sort((a,b)=>b-a),n=lens[Math.min(4,lens.length-1)];
  const padded=young.map(p=>({...p,vol:[...Array(Math.max(0,n-p.vol.length)).fill(0),...p.vol],px:[...Array(Math.max(0,n-p.px.length)).fill(p.px[0]),...p.px]}));
  return{pools:!trim?[...raw,...young]:[...raw.filter(p=>p.vol.length>=n).map(p=>({...p,vol:p.vol.slice(-n),px:p.px.slice(-n)})),...padded],source:{live:true,plan:plan()}}}
 catch(e){return{pools:demoPools(),source:{live:false,plan:plan(),note:(e as Error).message}}}}
