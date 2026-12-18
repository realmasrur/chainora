"use client";
import {Orb} from "@yogesharc/thinking-orbs";import {tetrahedron} from "@yogesharc/thinking-orbs/shapes";import {dashes} from "@yogesharc/thinking-orbs/renders";
export default function OrbInner({size=40}:{size?:number}){return <div style={{color:"#111"}}><Orb state="using" variant="tap" speed={1.6} dotSize={0.85} tilt={29} size={size} shape={tetrahedron} render={dashes}/></div>}
