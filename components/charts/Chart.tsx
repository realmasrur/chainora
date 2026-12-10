"use client";
import type {Spec} from "@/lib/chartspec";import type {ChartSpec} from "@/lib/insights";import AnnotatedArea from "./AnnotatedArea";import Watermark from "../Watermark";
import {Sparkline,Candles,DivergingBars,SlopeChart,Dumbbell,ShareStack,Heatstrip,Treemap} from "./Suite";
function draw(spec:Spec|ChartSpec){switch(spec.kind){
 case "area":return <AnnotatedArea spec={spec}/>;case "sparkline":return <Sparkline {...spec}/>;case "candles":return <Candles {...spec}/>;case "diverging":return <DivergingBars {...spec}/>;
 case "slope":return <SlopeChart {...spec}/>;case "dumbbell":return <Dumbbell {...spec}/>;case "share":return <ShareStack {...spec}/>;case "heat":return <Heatstrip {...spec}/>;case "treemap":return <Treemap {...spec}/>;default:return null}}
export default function Chart({spec}:{spec:Spec|ChartSpec}){const c=draw(spec);return spec.kind==="sparkline"?c:<div className="relative">{c}<Watermark/></div>}
