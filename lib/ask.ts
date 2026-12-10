import type {Spec} from "./chartspec";import type {Insight,ChartSpec} from "./insights";import {getInsights} from "./engine";import {getByIds,getDetail,ALIAS} from "./markets";
export type Cite={n:number;label:string;detail:string;id?:string};
export type Answer={ok:boolean;answer:string;cites:Cite[];chart?:Spec|ChartSpec;scope:string};
const TOPICS:[RegExp,string[]][]=[[/volume|spike|surge|anomal|unusual|jump/,["Volume anomaly"]],[/liquidity|migrat|\bdex|market share|meteora/,["Liquidity migration"]],[/\bfee|efficien|earn/,["Fee efficiency"]],[/volatil|calm|swing|risk/,["Volatility regime"]],[/\bbuy|\bsell|pressure|flow/,["Buy/sell pressure"]],[/concentrat|dominan|top 5|top five/,["Concentration"]],[/new pool|graveyard|dead|died|lost most|survivor/,["New-pool surge","Graveyard"]],[/correl|decouple|follow sol|break/,["Correlation break"]],[/mover|gainer|loser|outperform|underperform|this week/,["Price movers","Relative strength vs BTC"]]];
export async function ask(raw:string):Promise<Answer>{
 const q=raw.toLowerCase().slice(0,200),{items,pools,source}=await getInsights(),cites:Cite[]=[],lines:string[]=[];let chart:Spec|ChartSpec|undefined;
 const cite=(label:string,detail:string,id?:string)=>{cites.push({n:cites.length+1,label,detail,id});return `[${cites.length}]`};
 const ic=(i:Insight)=>cite(i.headline,`${i.method} Values: ${Object.entries(i.metrics).map(([k,v])=>`${k}=${+v.toFixed(3)}`).join(", ")}.`,i.id);
 const fp=(p:number)=>"$"+(p>=1?p.toLocaleString(undefined,{maximumFractionDigits:2}):p.toPrecision(3)),sg=(x:number)=>(x>=0?"+":"")+x.toFixed(1)+"%";
 const ids=[...new Set(Object.entries(ALIAS).filter(([k])=>new RegExp(`\\b${k}\\b`).test(q)).map(([,v])=>v))].slice(0,4);
 if(ids.length){const r=await getByIds(ids);
  r.assets.forEach(a=>lines.push(`${a.symbol} trades at ${fp(a.price)}, ${sg(a.ch24)} over 24h and ${sg(a.ch7)} over 7 days ${cite(`${a.name} price`,`CoinGecko /coins/markets, USD${r.live?"":" (demo data, synthetic)"}.`)}.`));
  if(r.assets.length>=2){const [a,b]=r.assets,d=a.ch7-b.ch7;lines.push(`Over 7 days ${a.symbol} moved ${Math.abs(d).toFixed(1)} points ${d>=0?"more":"less"} than ${b.symbol} ${cite("Relative 7-day change",`${a.symbol} 7d % minus ${b.symbol} 7d %, from the prices above.`)}.`)}
  if(r.assets[0]){const d=await getDetail(r.assets[0].id,7);chart={kind:"candles",title:`${r.assets[0].symbol} 7-day candles`,candles:d.candles}}
  items.filter(i=>r.assets.some(a=>new RegExp(`\\b${a.symbol}\\b`,"i").test(i.headline+i.whatHappened))).slice(0,2).forEach(i=>lines.push(`Related onchain signal: ${i.whatHappened} ${ic(i)}`))}
 const types=TOPICS.filter(([re])=>re.test(q)).flatMap(([,t])=>t);
 for(const t of types){const f=items.filter(i=>i.type===t);
  if(f.length){f.slice(0,2).forEach(i=>lines.push(`${i.whatHappened} ${i.context} ${ic(i)} Watch next: ${i.watchNext}`));chart??=f[0].chartSpec}
  else lines.push(`No "${t}" signal crossed its threshold in the current data window, so there is nothing to report on it.`)}
 const pm=pools.filter(p=>q.includes(p.name.toLowerCase())||(/pool|pair/.test(q)&&p.name.toLowerCase().split("/").some(s=>new RegExp(`\\b${s}\\b`).test(q)))).slice(0,3);
 pm.forEach(p=>{const h=p.vol.slice(0,-1),m=[...h].sort((a,b)=>a-b)[h.length>>1]||1,l=p.vol[p.vol.length-1];lines.push(`${p.name} on ${p.dex} traded ${(l/1e6).toFixed(2)}M in the latest day, ${(l/m).toFixed(1)}x its median, with ${(p.tvl/1e6).toFixed(1)}M of liquidity ${cite(`${p.name} pool`,`Daily candle volume: latest day versus median of the previous ${h.length} days; TVL = reserve_in_usd. CoinGecko onchain.`)}.`)});
 if(!lines.length&&/happen|summary|brief|today|know|overview|top|biggest|main|news|insight/.test(q)){items.slice(0,3).forEach(i=>lines.push(`${i.headline}. ${i.whatHappened} ${ic(i)}`));chart=items[0]?.chartSpec}
 if(!lines.length)return{ok:false,answer:"I can only answer from Chainora's computed insights and CoinGecko prices, and I couldn't match that question. Try asking about volume anomalies, liquidity migration, volatility, buy/sell pressure, new or dead pools, or the price of a coin such as BTC, SOL or JUP.",cites:[],scope:"No data used."};
 if(/\bwhy\b|because|cause|reason/.test(q))lines.push("Chainora describes what changed and what coincided with it; it does not assert causes or predict what happens next.");
 return{ok:true,answer:lines.join("\n\n"),cites,chart,scope:`Answered only from ${items.length} computed insights, CoinGecko prices and the formulas cited${source.live?"":". Data is demo data"}.`}}
