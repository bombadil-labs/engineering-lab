"use strict";
const preflight = function preflight(){
 const N=128,prior=8576766,limit=10000000,remaining=limit-prior,cap=20000;let total=0,width=0,maxBits=0;
 const bits=x=>typeof x==="bigint"?(x<0n?-x:x).toString(2).length:typeof x==="number"&&Number.isSafeInteger(x)?Math.abs(x).toString(2).length:0;
 const tick=(...xs)=>{if(total>=cap)throw Error("preflight cap");total++;for(const x of xs){const b=bits(x);if(b>8192)throw Error("width cap");maxBits=Math.max(maxBits,b);width+=b}};
 const op=(f,a,b)=>{tick(a,b);const c=f(a,b),w=bits(c);if(w>8192)throw Error("output cap");maxBits=Math.max(maxBits,w);width+=w;return c};
 const add=(a,b)=>op((x,y)=>x+y,a,b),sub=(a,b)=>op((x,y)=>x-y,a,b),mul=(a,b)=>op((x,y)=>x*y,a,b),div=(a,b)=>op((x,y)=>x/y,a,b),mod=(a,b)=>op((x,y)=>x%y,a,b);
 let D=1n;for(let i=1;i<=N;i=add(i,1)){tick(i,N);let a=D,b=BigInt(i);tick(a,b);while(b!==0n){let r=mod(a,b);a=b;b=r;tick(b,0n)}D=mul(div(D,a),BigInt(i))}tick(N,N);
 const orders=["SESE","ESES","ULUL","LLES","SSSS","EEEE"],rows=[];
 let allQ=0,allActive=0,firstQ=0,firstActive=0;
 for(let si=0;si<orders.length;si=add(si,1)){tick(si,orders.length);const order=orders[si];tick(si);let q=0,active=0;const phases=[];for(let p=0;p<4;p=add(p,1)){tick(p,4);let pq=0,pa=0;const kind=order[p];tick(p);for(let j=0;j<32;j=add(j,1)){tick(j,32);const t=add(mul(32,p),j);tick();const isQuery=kind==="S"||kind==="L"||(kind==="E"&&mod(j,2)===1);if(!isQuery)continue;const num=kind==="L"?mul(2,add(N,1)):add(1,mod(add(mul(53,t),9),add(mul(2,N),2)));const k=div(sub(BigInt(num),1n),2n);tick(k,N);const a=k>BigInt(N)?N:Number(k);pq=add(pq,1);pa=add(pa,a)}tick(32,32);q=add(q,pq);active=add(active,pa);const lower=mul(3,add(mul(mul(3,N),pq),mul(13,pa)));tick(p);phases.push({p,kind,queries:pq,activeTerms:pa,threeArmOracleLower:lower});if(si===0&&p===0){firstQ=pq;firstActive=pa}}tick(4,4);allQ=add(allQ,q);allActive=add(allActive,active);const lower=mul(3,add(mul(mul(3,N),q),mul(13,active)));tick(si);rows.push({order,queries:q,activeTerms:active,threeArmOracleLower:lower,phases})}tick(orders.length,orders.length);
 const fullLower=mul(3,add(mul(mul(3,N),allQ),mul(13,allActive)));
 // Reduced oracle denominator divides 2D; unreduced next denominator <= 2D*2N.
 const denBound=mul(mul(2n,D),BigInt(2*N));const denBits=bits(denBound);tick(denBound,denBits);
 const gcdIterationsUpper=add(mul(2,denBits),2);
 const firstOracleUpper=mul(3,add(mul(mul(3,N),firstQ),mul(add(11,mul(2,gcdIterationsUpper)),firstActive)));
 const payloadEnvelope=add(mul(mul(24,add(N,1)),2470),65536);
 tick(fullLower,remaining,firstOracleUpper,payloadEnvelope);
 return {N,prior,limit,remainingBefore:remaining,cap,total,totalWidth:width,maxBits,D:String(D),denBits,gcdIterationsUpper,allQueries:allQ,allActiveTerms:allActive,fullOracleLower:fullLower,firstOracleUpper,payloadEnvelope,rows,remainingAfter:remaining-total,fullSuiteImpossible:fullLower>remaining-total,firstPhaseCertifiedByThisBound:firstOracleUpper<=remaining-total};
};
console.log(JSON.stringify(preflight(),null,2));
