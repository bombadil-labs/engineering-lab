"use strict";
const preflight = function preflight(){
 const N=128, prior=8588092, limit=10000000, cap=650000, widthCap=8192;
 let total=0,width=0,maxBits=0;const counts={};const bits=x=>typeof x==="bigint"?(x<0n?-x:x).toString(2).length:typeof x==="number"&&Number.isSafeInteger(x)?Math.abs(x).toString(2).length:0;
 function tick(k,...xs){if(total>=cap)throw Error("preflight meter cap");for(const x of xs){const b=bits(x);if(b>widthCap)throw Error("width cap");maxBits=Math.max(maxBits,b);width+=b}total++;counts[k]=(counts[k]||0)+1}
 function outputWidth(k,c){const w=bits(c);if(w>widthCap)throw Error("unexpected output width");maxBits=Math.max(maxBits,w);width+=w}
 const op=(k,a,b)=>{const ba=bits(a),bb=bits(b);const bound=k==="mul"?ba+bb:k==="add"||k==="sub"?Math.max(ba,bb)+1:ba;if(bound>widthCap)throw Error("conservative width preflight");tick(k,a,b);let c;switch(k){case "add":c=a+b;break;case "sub":c=a-b;break;case "mul":c=a*b;break;case "div":c=a/b;break;case "mod":c=a%b;break;default:throw Error(k)}outputWidth(k,c);return c};
 const A=(a,b)=>op("add",a,b),S=(a,b)=>op("sub",a,b),M=(a,b)=>op("mul",a,b),Q=(a,b)=>op("div",a,b),R=(a,b)=>op("mod",a,b);
 function cmp(a,b){tick("compare",a,b);return a===b}
 function rd(a,i){tick("index-read",i);const v=a[i];outputWidth("index-read",v);return v}
 function wr(a,i,v){tick("index-write",i,v);a[i]=v}
 function gcd(a,b){tick("gcd",a,b);if(a<0n)a=-a;if(b<0n)b=-b;while(!cmp(b,0n)){const t=R(a,b);a=b;b=t}return a}
 function frac(a,b){const g=gcd(a,b);return [Q(a,g),Q(b,g)]}
 function plus(i,j){tick("index-add",i,j);const k=i+j;outputWidth("index-add",k);return k}
 function alloc(n){tick("allocation",n);const a=[];for(let i=0;i<n;i=plus(i,1))wr(a,i,0n);return a}
 function oracle(f,num,den){let p=0n,q=1n;for(let i=1;i<=N;i=plus(i,1)){let j=M(BigInt(i),den);tick("compare",num,j);if(num>j){let a=M(rd(f,i),S(num,j));p=A(M(p,j),M(a,q));q=M(q,j);[p,q]=frac(p,q)}}return [p,q]}
 const f=alloc(N+1);for(let i=1;i<=N;i=plus(i,1))wr(f,i,S(R(A(M(17n,BigInt(i)),3n),11n),5n));
 const rows=[];let oracleTotal=0,activeTerms=0,stop=null;
 // Prior bound: raw denominator <=193 bits; at most 388 Euclidean steps.
 // Per query worst case 3N+N*(11+2*388)=101120 named oracle operations.
 const perQueryReserve=101120;
 for(let t=0;t<32;t=plus(t,1)){
  const num=A(1n,R(A(M(53n,BigInt(t)),9n),258n));
  const active=Number(Q(S(num,1n),2n));activeTerms=A(activeTerms,active);
  tick("preflight",perQueryReserve,cap-total);
  if(cap-total<perQueryReserve){stop="insufficient per-query reserve";break}
  const start=total,v=oracle(f,num,2n),units=total-start;
  oracleTotal=A(oracleTotal,units);tick("record",t,num,units);rows.push({t,num:String(num),active,units,value:v.map(String)});
 }
 // Bounds for separately executed cold + first phase. Cold 100000, non-oracle phase 200000.
 // Includes per-query service, verification comparisons, decode/same, events and preflight.
 const coldUpper=100000,phaseNonOracleUpper=200000;
 const threeOracle=M(3,oracleTotal),phaseUpper=A(threeOracle,phaseNonOracleUpper),combinedUpper=A(coldUpper,phaseUpper);
 tick("summary",combinedUpper,limit-prior-total);
 return {N,prior,limit,cap,total,totalWidth:width,maxBits,counts,rows,stop,activeTerms,oracleTotal,threeOracle,coldUpper,phaseNonOracleUpper,phaseUpper,combinedUpper,remainingAfter:limit-prior-total,certified:rows.length===32&&combinedUpper+4<=limit-prior-total,scope:"oracle-only cost preflight; no N128 representation built or compared"};
};
console.log(JSON.stringify(preflight(),null,2));
