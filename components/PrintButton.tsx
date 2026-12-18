"use client";
import Icon from "./Icon";
export default function PrintButton({label="Download PDF"}:{label?:string}){return <button onClick={()=>window.print()} className="no-print inline-flex items-center gap-2 rounded-full border bg-white px-4 min-h-[44px] text-sm"><Icon n="pdf" s={16}/>{label}</button>}
