import {cg} from "./coingecko";
export type Asset={id:string;symbol:string;name:string;kind:"crypto"|"stock";price:number;ch24:number;ch7:number;mcap:number;vol:number;spark:number[];image?:string};
export type Kind="crypto"|"stock"|"popular";
const rng=(s:number)=>()=>((s=(s*1664525+1013904223)>>>0)/2**32);
const hash=(s:string)=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const walk=(seed:number,n:number,p0:number,v:number)=>{const r=rng(seed);let p=p0;return Array.from({length:n},()=>(p*=1+(r()-.5)*v))};
export const WATCH=["bitcoin","ethereum","solana","jupiter-exchange-solana","bonk","dogwifcoin","jito-governance-token","pyth-network","raydium","render-token","helium","popcat"];
export const ALIAS:Record<string,string>={btc:"bitcoin",bitcoin:"bitcoin",eth:"ethereum",ethereum:"ethereum",sol:"solana",solana:"solana",jup:"jupiter-exchange-solana",jupiter:"jupiter-exchange-solana",bonk:"bonk",wif:"dogwifcoin",dogwifhat:"dogwifcoin",jto:"jito-governance-token",jito:"jito-governance-token",pyth:"pyth-network",ray:"raydium",raydium:"raydium",render:"render-token",hnt:"helium",helium:"helium",popcat:"popcat",tesla:"tesla-xstock",tsla:"tesla-xstock",apple:"apple-xstock",aapl:"apple-xstock",nvidia:"nvidia-xstock",nvda:"nvidia-xstock",spy:"spdr-s-p-500-etf-xstock",coinbase:"coinbase-xstock",mstr:"microstrategy-xstock",microstrategy:"microstrategy-xstock"};
const DEMO:[string,string,string,number,"crypto"|"stock"][]=[["bitcoin","BTC","Bitcoin",95000,"crypto"],["ethereum","ETH","Ethereum",3400,"crypto"],["solana","SOL","Solana",140,"crypto"],["jupiter-exchange-solana","JUP","Jupiter",0.9,"crypto"],["bonk","BONK","Bonk",0.000022,"crypto"],["dogwifcoin","WIF","dogwifhat",1.8,"crypto"],["jito-governance-token","JTO","Jito",2.4,"crypto"],["pyth-network","PYTH","Pyth Network",0.35,"crypto"],["raydium","RAY","Raydium",2.6,"crypto"],["render-token","RENDER","Render",6.2,"crypto"],["helium","HNT","Helium",5.1,"crypto"],["popcat","POPCAT","Popcat",0.8,"crypto"],["orca","ORCA","Orca",3.1,"crypto"],["tesla-xstock","TSLAx","Tesla xStock",320,"stock"],["apple-xstock","AAPLx","Apple xStock",235,"stock"],["nvidia-xstock","NVDAx","NVIDIA xStock",180,"stock"],["spdr-s-p-500-etf-xstock","SPYx","S&P 500 xStock",600,"stock"],["coinbase-xstock","COINx","Coinbase xStock",290,"stock"],["microstrategy-xstock","MSTRx","Strategy xStock",330,"stock"]];
const toDemo=([id,symbol,name,p0,k]:typeof DEMO[0]):Asset=>{const s=walk(hash(id),42,p0,k==="stock"?.012:id==="bitcoin"||id==="ethereum"?.02:.04),last=s[41],m=last*(hash(id)%9e8+1e8);return{id,symbol,name,kind:k,price:last,ch24:(last/s[35]-1)*100,ch7:(last/s[0]-1)*100,mcap:m,vol:m*.06,spark:s}};
const toAsset=(c:any,kind:"crypto"|"stock"):Asset=>({id:c.id,image:c.image||undefined,symbol:String(c.symbol).toUpperCase(),name:c.name,kind,price:c.current_price??0,ch24:c.price_change_percentage_24h_in_currency??c.price_change_percentage_24h??0,ch7:c.price_change_percentage_7d_in_currency??0,mcap:c.market_cap??0,vol:c.total_volume??0,spark:((c.sparkline_in_7d?.price||[]) as number[]).filter((_,i)=>i%4===0)});
const MK="/coins/markets?vs_currency=usd&sparkline=true&price_change_percentage=24h,7d";
export async function getByIds(ids:string[]):Promise<{assets:Asset[];live:boolean;note?:string}>{
 try{const d=await cg(`${MK}&order=market_cap_desc&ids=${ids.join(",")}`,60) as any[];if(!d.length)throw new Error("no assets returned");return{assets:d.map(c=>toAsset(c,ids.some(i=>i.endsWith("xstock"))?"stock":"crypto")),live:true}}
 catch(e){return{assets:DEMO.filter(d=>ids.includes(d[0])).map(toDemo),live:false,note:(e as Error).message}}}
export async function getAssets(kind:Kind,q?:string):Promise<{assets:Asset[];live:boolean;note?:string}>{
 if(kind==="popular"&&!q)return getByIds(WATCH);
 const k:"crypto"|"stock"=kind==="stock"?"stock":"crypto";
 try{let path:string;
  if(q){const s=await cg(`/search?query=${encodeURIComponent(q)}`,60),ids=(s.coins as any[]).slice(0,10).map(c=>c.id).join(",");if(!ids)return{assets:[],live:true};path=`${MK}&ids=${ids}`}
  else path=`${MK}&category=${k==="stock"?(process.env.COINGECKO_STOCKS_CATEGORY||"xstocks-ecosystem"):"solana-ecosystem"}&order=market_cap_desc&per_page=24&page=1`;
  const d=await cg(path,60) as any[],assets=d.map(c=>toAsset(c,k));
  if(!assets.length&&!q)throw new Error("category returned no assets");
  return{assets,live:true}}
 catch(e){return{assets:DEMO.filter(d=>d[4]===k&&!(k==="crypto"&&["bitcoin","ethereum"].includes(d[0]))).map(toDemo).filter(a=>!q||(a.name+a.symbol).toLowerCase().includes(q.toLowerCase())),live:false,note:(e as Error).message}}}
export async function getDetail(id:string,days:number){
 try{const [o,m]=await Promise.all([cg(`/coins/${id}/ohlc?vs_currency=usd&days=${days}`,60),cg(`/coins/${id}/market_chart?vs_currency=usd&days=${days}`,60)]);
  const p=(m.prices as number[][]).map(r=>r[1]),st=Math.ceil(p.length/120);
  return{live:true,candles:(o as number[][]).map(r=>[r[1],r[2],r[3],r[4]]),prices:p.filter((_,i)=>i%st===0)}}
 catch(e){const a=DEMO.find(d=>d[0]===id),n=days===1?48:days===7?42:90,s=walk(hash(id+days),n*3,a?a[3]:1,a&&a[4]==="stock"?.006:.02);
  return{live:false,note:(e as Error).message,prices:s.filter((_,i)=>i%3===0),candles:Array.from({length:n},(_,i)=>{const c=s.slice(i*3,i*3+3);return[c[0],Math.max(...c),Math.min(...c),c[2]]})}}}
