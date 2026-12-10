export const linear=(d:[number,number],r:[number,number])=>(v:number)=>r[0]+((v-d[0])/((d[1]-d[0])||1))*(r[1]-r[0]);
export const logScale=(d:[number,number],r:[number,number])=>{const f=linear([Math.log(d[0]),Math.log(d[1])],r);return (v:number)=>f(Math.log(v))};
export function niceTicks(min:number,max:number,n=4){const s=(max-min)/n||1,m=10**Math.floor(Math.log10(s)),k=[1,2,5,10].find(x=>x*m>=s)!*m;const o:number[]=[];for(let v=Math.ceil(min/k)*k;v<=max;v+=k)o.push(v);return o}
/** Fritsch–Carlson monotone cubic path */
export function monotone(p:[number,number][]){const n=p.length;if(n<2)return "";const dx:number[]=[],m:number[]=[],t:number[]=new Array(n);
for(let i=0;i<n-1;i++){dx[i]=p[i+1][0]-p[i][0]||1e-9;m[i]=(p[i+1][1]-p[i][1])/dx[i]}
t[0]=m[0];t[n-1]=m[n-2];for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:(m[i-1]+m[i])/2;
for(let i=0;i<n-1;i++){if(m[i]===0){t[i]=t[i+1]=0;continue}const a=t[i]/m[i],b=t[i+1]/m[i],s=a*a+b*b;if(s>9){const k=3/Math.sqrt(s);t[i]=k*a*m[i];t[i+1]=k*b*m[i]}}
let d=`M${p[0][0]},${p[0][1]}`;for(let i=0;i<n-1;i++){const h=dx[i]/3;d+=`C${p[i][0]+h},${p[i][1]+t[i]*h} ${p[i+1][0]-h},${p[i+1][1]-t[i+1]*h} ${p[i+1][0]},${p[i+1][1]}`}return d}
