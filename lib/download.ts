export async function downloadChart(svg:SVGSVGElement,title:string,w:number,h:number,name:string){
 const c=svg.cloneNode(true) as SVGSVGElement;c.setAttribute("xmlns","http://www.w3.org/2000/svg");
 const vb=svg.viewBox.baseVal,cw=w-120,ch=cw*vb.height/vb.width;c.setAttribute("width",String(cw));c.setAttribute("height",String(ch));
 const img=new Image();img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(c));await img.decode();
 const cv=document.createElement("canvas");cv.width=w;cv.height=h;const g=cv.getContext("2d")!;
 g.fillStyle="#F6F6F6";g.fillRect(0,0,w,h);g.fillStyle="#fff";g.beginPath();g.roundRect(30,30,w-60,h-60,40);g.fill();
 g.fillStyle="#111";g.font="300 38px IBM Plex Sans,sans-serif";
 const words=title.split(" ");let line="",y=110;for(const wd of words){if(g.measureText(line+wd).width>w-160){g.fillText(line,60,y);line="";y+=48}line+=wd+" "}g.fillText(line,60,y);
 g.drawImage(img,60,Math.min(y+40,h-ch-70),cw,Math.min(ch,h-y-110));
 const lg=new Image();lg.src="/logo-gray.png";try{await lg.decode();const lh=26,lw=lg.width/lg.height*lh;g.drawImage(lg,w-60-lw,h-58-lh,lw,lh)}catch{}
 cv.toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b!);a.download=name+".png";a.click()})}
