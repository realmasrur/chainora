"use client";import {useState} from "react";
export default function CopyLink(){const [ok,set]=useState(false);
 return <button onClick={async()=>{try{await navigator.clipboard.writeText(location.href);set(true);setTimeout(()=>set(false),1500)}catch{}}} className="rounded-full border bg-white px-4 min-h-[44px] text-sm">{ok?"Link copied":"Copy link"}</button>}
