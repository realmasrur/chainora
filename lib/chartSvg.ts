import {linear,monotone} from "./scale";
export function paths(s:number[],w:number,h:number,p=12){const mn=Math.min(...s)*.9,mx=Math.max(...s)*1.1,x=linear([0,s.length-1],[p,w-p]),y=linear([mn,mx],[h-p,p]);
 const line=monotone(s.map((v,i)=>[x(i),y(v)] as [number,number]));return{line,area:`${line}L${x(s.length-1)},${h-p}L${x(0)},${h-p}Z`}}
export function staticSvg(c:any,w=560,h=180,color="#E8590C"){if(c.kind!=="area"||!c.series)return "";const q=paths(c.series,w,h);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;height:auto;display:block"><title>${c.title??""}</title><path d="${q.area}" fill="${color}" fill-opacity=".15"/><path d="${q.line}" fill="none" stroke="${color}" stroke-width="2"/></svg>`}
