import {getPools} from "@/lib/coingecko";import {chapters} from "@/lib/story";import PrintButton from "@/components/PrintButton";import Story from "@/components/Story";
import DataNotice from "@/components/DataNotice";
export const dynamic="force-dynamic";
export default async function Page(){const {pools,source}=await getPools();
 return <div><DataNotice live={source.live} note={source.note}/><div className="flex flex-wrap items-center justify-between gap-3 mb-2"><h1 className="text-3xl sm:text-4xl font-light">The state of Solana liquidity this week</h1><PrintButton label="Download PDF"/></div><p className="text-sm text-neutral-500 mb-8">{source.live?"Six chapters, generated from this week's data.":"Demo data."}</p><Story chapters={chapters(pools)}/></div>}
