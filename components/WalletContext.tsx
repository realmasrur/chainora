"use client";
import {createContext,useContext,useState} from "react";
export type Tok={mint:string;amount:number};
type W={addr:string|null;wallet:string;tokens:Tok[];busy:boolean;msg:string;connect:(k:"phantom"|"solflare")=>Promise<void>;disconnect:()=>Promise<void>};
const C=createContext<W>({addr:null,wallet:"",tokens:[],busy:false,msg:"",connect:async()=>{},disconnect:async()=>{}});
export const useWallet=()=>useContext(C);
const SOL="So11111111111111111111111111111111111111112";
const find=(k:string)=>{const w=window as any;return k==="phantom"?(w.phantom?.solana??(w.solana?.isPhantom?w.solana:undefined)):(w.solflare?.isSolflare?w.solflare:undefined)};
export function WalletProvider({children}:{children:React.ReactNode}){
 const [addr,setAddr]=useState<string|null>(null),[wallet,setWallet]=useState(""),[tokens,setTokens]=useState<Tok[]>([]),[busy,setBusy]=useState(false),[msg,setM]=useState("");
 const say=(m:string)=>{setM(m);setTimeout(()=>setM(""),6000)};
 async function load(pk:string){try{const {Connection,PublicKey}=await import("@solana/web3.js");
  const c=new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC||"https://api.mainnet-beta.solana.com"),o=new PublicKey(pk);
  const [bal,ta]=await Promise.all([c.getBalance(o),c.getParsedTokenAccountsByOwner(o,{programId:new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA")})]);
  const t:Tok[]=ta.value.map(a=>({mint:a.account.data.parsed.info.mint,amount:a.account.data.parsed.info.tokenAmount.uiAmount||0})).filter(x=>x.amount>0);
  if(bal>0)t.push({mint:SOL,amount:bal/1e9});setTokens(t)}catch{say("Connected, but balances could not be read. The public RPC may be rate limiting; set NEXT_PUBLIC_SOLANA_RPC.")}}
 async function connect(k:"phantom"|"solflare"){const p=find(k);
  if(!p){if(/Android|iPhone|iPad/i.test(navigator.userAgent)){const u=encodeURIComponent(location.href),r=encodeURIComponent(location.origin);location.href=k==="phantom"?`https://phantom.app/ul/browse/${u}?ref=${r}`:`https://solflare.com/ul/v1/browse/${u}?ref=${r}`}else say(`${k==="phantom"?"Phantom":"Solflare"} was not detected. Install the extension and reload.`);return}
  setBusy(true);try{const r=await p.connect();const pk=(r?.publicKey??p.publicKey)?.toString();if(!pk)throw new Error("no key");setAddr(pk);setWallet(k);await load(pk)}catch{say("Connection was cancelled or blocked by the wallet.")}setBusy(false)}
 async function disconnect(){try{await find(wallet)?.disconnect?.()}catch{}setAddr(null);setWallet("");setTokens([])}
 return <C.Provider value={{addr,wallet,tokens,busy,msg,connect,disconnect}}>{children}{msg&&<div role="status" className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-sm card px-4 py-3 text-sm">{msg}</div>}</C.Provider>}
