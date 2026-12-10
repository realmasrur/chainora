import {getPools} from "./coingecko";import {detect} from "./insights";import {getByIds,WATCH} from "./markets";import {detectPrices} from "./detectors3";
export async function getInsights(){const [{pools,source},w]=await Promise.all([getPools(),getByIds(WATCH)]);
 const items=[...detect(pools),...detectPrices(w.assets)].sort((a,b)=>b.severity-a.severity);return{pools,source,items,watch:w.assets,watchLive:w.live}}
