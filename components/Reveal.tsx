"use client";import {useEffect,useRef,useState} from "react";
export default function Reveal({children,delay=0,className=""}:{children:React.ReactNode;delay?:number;className?:string}){
 const r=useRef<HTMLDivElement>(null),[on,setOn]=useState(false);
 useEffect(()=>{const el=r.current;if(!el)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window)){setOn(true);return}
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setOn(true);io.disconnect()}},{threshold:.08});io.observe(el);return()=>io.disconnect()},[]);
 return <div ref={r} className={`reveal ${on?"on":""} ${className}`} style={{["--d" as any]:`${delay}ms`}}>{children}</div>}
