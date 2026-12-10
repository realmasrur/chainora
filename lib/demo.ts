export type Pool={id:string;name:string;dex:string;tvl:number;vol:number[];px:number[][];mints:string[];buys?:number;sells?:number;ageDays?:number};
function rng(s:number){return()=>((s=(s*1664525+1013904223)>>>0)/2**32)}
export const M={SOL:"So11111111111111111111111111111111111111112",USDC:"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",USDT:"Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",JUP:"JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",BONK:"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",WIF:"EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",POPCAT:"7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr"};
const defs:[string,string,number,number][]=[["SOL/USDC","Orca",90e6,60e6],["SOL/USDT","Raydium",40e6,25e6],["JUP/SOL","Meteora",12e6,9e6],["BONK/SOL","Raydium",8e6,14e6],["WIF/SOL","Orca",6e6,5e6],["POPCAT/SOL","Meteora",3e6,2e6]];
export function demoPools():Pool[]{return defs.map(([name,dex,tvl,base],i)=>{const r=rng(42+i*7);const vol=Array.from({length:30},()=>base*(0.7+r()*0.6));if(i===3)vol[29]=base*3.4;if(i===5)vol[29]=base*0.2;
 let c=100;const px=vol.map(()=>{const o=c,d=(r()-.5)*8;c=o+d;return [o,Math.max(o,c)+r()*3,Math.min(o,c)-r()*3,c]});
 return{id:name,name,dex,tvl,vol,px,buys:i===3?6200:5000+i*40,sells:i===3?3800:5000-i*30,ageDays:i===5?3:200,mints:name.split("/").map(s=>(M as any)[s])}})}
