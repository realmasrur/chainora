import {getPools} from "@/lib/coingecko";import Research from "@/components/Research";
import DataNotice from "@/components/DataNotice";
export const dynamic="force-dynamic";
export default async function Page(){const {pools,source}=await getPools(40,false);return <div><DataNotice live={source.live} note={source.note}/><h1 className="text-3xl sm:text-4xl font-light mb-1">Research</h1><p className="text-sm text-neutral-500 mb-6">Compare as many pools as you like.{source.live?"":" Demo data."}</p><Research pools={pools}/></div>}
