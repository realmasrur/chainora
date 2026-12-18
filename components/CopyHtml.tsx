"use client";import {useState} from "react";
export default function CopyHtml({html}:{html:string}){const [ok,set]=useState(false);
 return <button onClick={async()=>{await navigator.clipboard.writeText(html);set(true);setTimeout(()=>set(false),1500)}} className="rounded-full bg-tint text-accent px-4 min-h-[44px] text-sm">{ok?"Copied":"Copy newsletter HTML"}</button>}
