import {getPools} from "@/lib/coingecko";import Research from "@/components/Research";
export default async function Page(){const {pools,source}=await getPools(40,false);return <div><h1 className="text-3xl sm:text-4xl font-light mb-1">Research</h1><p className="text-sm text-neutral-500 mb-6">Compare as many pools as you like.{source.live?"":" Demo data."}</p><Research pools={pools}/></div>}
