import {cg} from "./coingecko";
/** Resolves logo URLs server-side with the CoinGecko key. Keys: coin id or Solana mint. Missing logos are null. */
export async function getLogos(ids:string[],mints:string[]){const out:Record<string,string|null>={};
 if(ids.length){try{const d=await cg(`/coins/markets?vs_currency=usd&per_page=250&ids=${ids.join(",")}`,86400) as any[];d.forEach(c=>{out[c.id]=c.image||null})}catch{}}
 for(let i=0;i<mints.length;i+=30){const chunk=mints.slice(i,i+30);try{const d=await cg(`/onchain/networks/solana/tokens/multi/${chunk.join(",")}`,86400);(d.data as any[]).forEach(t=>{const u=t.attributes?.image_url;out[t.attributes?.address]=u&&!/missing/i.test(u)?u:null})}catch{}}
 return out}
