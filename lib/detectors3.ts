import type {Insight} from "./insights";import type {Asset} from "./markets";
const pc=(x:number)=>`${x>=0?"+":""}${x.toFixed(1)}%`;
const CAV="Prices come from CoinGecko at fetch time; moves described here coincided with, and are not proof of, any cause.";
export function detectPrices(A:Asset[]):Insight[]{const out:Insight[]=[];if(A.length<4)return out;
 const s=[...A].sort((a,b)=>b.ch7-a.ch7),up=s[0],dn=s[s.length-1];
 out.push({id:"px-movers",type:"Price movers",severity:Math.max(Math.abs(up.ch7),Math.abs(dn.ch7))/2+4,headline:`${up.symbol} led the popular watchlist this week (${pc(up.ch7)}); ${dn.symbol} lagged (${pc(dn.ch7)})`,
  whatHappened:`Across ${A.length} popular assets, 7-day changes ran from ${pc(dn.ch7)} (${dn.symbol}) to ${pc(up.ch7)} (${up.symbol}).`,context:`The watchlist is Bitcoin, Ethereum, SOL and the most-traded Solana tokens.`,
  whyItMatters:`Showing leaders and laggards together keeps a single strong coin from standing in for the whole market.`,watchNext:`Whether the leader keeps its lead over the next 7 days.`,caveat:CAV,
  method:`change_7d = price_now / price_7d_ago − 1, from CoinGecko /coins/markets (price_change_percentage=7d). Sorted descending.`,metrics:{best:up.ch7,worst:dn.ch7},poolIds:[],
  chartSpec:{kind:"diverging",title:"7-day price change",items:A.map(a=>({label:a.symbol,value:a.ch7/100}))}});
 const btc=A.find(a=>a.id==="bitcoin"),sol=A.find(a=>a.id==="solana");
 if(btc&&sol){const d=sol.ch7-btc.ch7,rows=A.filter(a=>["bitcoin","ethereum","solana"].includes(a.id));
  out.push({id:"px-rel",type:"Relative strength vs BTC",severity:Math.abs(d)/2+4,headline:`SOL ${d>=0?"outperformed":"underperformed"} Bitcoin by ${Math.abs(d).toFixed(1)} points over 7 days`,
   whatHappened:`SOL moved ${pc(sol.ch7)} against Bitcoin's ${pc(btc.ch7)} over 7 days.`,context:`Over the last 24 hours SOL moved ${pc(sol.ch24)} and Bitcoin ${pc(btc.ch24)}.`,
   whyItMatters:`Relative strength shows whether Solana is moving with the broader market or on its own.`,watchNext:`Whether the gap widens or closes over the next few days.`,caveat:CAV,
   method:`gap = change_7d(SOL) − change_7d(BTC), in percentage points. Source: CoinGecko /coins/markets.`,metrics:{gap:d,sol7d:sol.ch7,btc7d:btc.ch7},poolIds:[],
   chartSpec:{kind:"slope",title:"24h vs 7d change (%)",aLabel:"24h",bLabel:"7d",items:rows.map(a=>({label:a.symbol,a:a.ch24,b:a.ch7}))}})}
 const m=[...A].sort((a,b)=>Math.abs(b.ch24)-Math.abs(a.ch24))[0];
 if(m&&m.spark.length>3)out.push({id:"px-mover",type:"Biggest 24h mover",severity:Math.abs(m.ch24)+3,headline:`${m.symbol} had the biggest 24h move on the watchlist (${pc(m.ch24)})`,
  whatHappened:`${m.name} trades at $${m.price>=1?m.price.toLocaleString(undefined,{maximumFractionDigits:2}):m.price.toPrecision(3)}, ${pc(m.ch24)} in 24h and ${pc(m.ch7)} over 7 days.`,context:`It was the largest absolute 24h move among ${A.length} assets.`,
  whyItMatters:`Large single-day moves are where liquidity, slippage and attention usually shift first.`,watchNext:`Whether the move holds or reverses within a day.`,caveat:CAV,
  method:`Largest |change_24h| among watchlist assets. Chart: 7-day price sparkline from CoinGecko.`,metrics:{ch24:m.ch24,ch7:m.ch7},poolIds:[],chartSpec:{kind:"area",title:`${m.symbol} 7-day price`,series:m.spark,note:{i:m.spark.length-1,label:pc(m.ch24)+" 24h"}}});
 return out}
