'use strict';
// Reproduce with node incremental.js > results.json. Exact integer arithmetic.
const assert=require('node:assert/strict');
const masks=Array.from({length:32},(_,i)=>i), pop=x=>{let k=0;while(x){x&=x-1;k++;}return k;};
const pc=masks.map(pop), cs=masks.filter(x=>pc[x]===2), as=masks.filter(x=>pc[x]>=1&&pc[x]<=2), pairs=cs.flatMap(c=>as.map(a=>[c,a]));
const gains=pairs.map(([c,a])=>masks.map(b=>+(pc[b&a]>pc[b&c])));
// Boolean-lattice Mobius transform, not a fitted approximation.
const coeff=gains.map(f=>{const v=f.slice();for(let bit=1;bit<32;bit*=2)for(const s of masks)if(s&bit)v[s]-=v[s^bit];return v.map((c,s)=>[s,c]).filter(([s,c])=>c!==0);});
for(let q=0;q<pairs.length;q++)for(const b of masks){assert.equal(coeff[q].reduce((z,[s,c])=>z+((b&s)===s?c:0),0),gains[q][b]);assert(coeff[q].every(([s])=>pc[s]<=4));}
const deg=Array.from({length:5},(_,d)=>masks.filter(s=>s&&pc[s]<=d));
const sub=masks.map(b=>masks.filter(s=>(s&b)===s));
const moment=p=>{let m=new Int8Array(32);for(const b of p)for(const s of sub[b])m[s]++;return m;};
const hist=p=>{let h=new Int8Array(32);for(const b of p)h[b]++;return h;};
function direct(p){return pairs.map(([c,a])=>{let z=0;for(const b of p)if(pc[b&a]>pc[b&c])z++;return z;});}
function fromH(h){return gains.map(f=>{let z=0;for(let b=0;b<32;b++)if(f[b])z+=h[b];return z;});}
function fromM(m){return coeff.map(v=>v.reduce((z,[s,c])=>z+c*m[s],0));}
function verdict(v){let code=0;for(let i=0;i<cs.length;i++){let ok=true;for(let j=0;j<as.length;j++)if(2*v[i*as.length+j]>=6*pc[as[j]]){ok=false;break;}if(ok)code|=1<<i;}return code;}
const pack=p=>p.reduce((a,b,i)=>a+b*2**(5*i),0), unpack=p=>Array.from({length:6},(_,i)=>Math.floor(p/2**(5*i))&31);
const key=(m,d)=>deg[d].map(s=>m[s]).join(''), encode=v=>v.join('');
const maps=[null,new Map(),new Map(),new Map(),new Map()];
const collisions=Array.from({length:5},()=>({counts:null,core:null,histogram:null}));
const occupancy={histogram:Array(7).fill(0),moments:Array.from({length:5},()=>Array(32).fill(0)),improver:Array(151).fill(0)};
const costs={momentWrites:Array(5).fill(0),counterWrites:0,histWrites:0,edits:0};
let profiles=0,checks=0,seed=0x50a15, domains={three:0,four:0,sample:0};
function witness(p,prior,d,v,core){const old=unpack(prior.p),ov=direct(old),i=v.findIndex((x,j)=>x!==ov[j]),j=cs.findIndex((x,k)=>!!(core&(1<<k))!==!!(prior.core&(1<<k)));return {degree:d,first:old,second:p.slice(),sameMoments:key(moment(p),d),firstCore:prior.core,secondCore:core,firstDifference:i<0?null:{committee:pairs[i][0],alternative:pairs[i][1],first:ov[i],second:v[i]},coreDifference:j<0?null:{committee:cs[j],first:!!(prior.core&(1<<j)),second:!!(core&(1<<j)),firstCounts:ov.slice(j*15,j*15+15),secondCounts:v.slice(j*15,j*15+15)}};}
function verify(p,domain){profiles++;domains[domain]++;const h=hist(p),m=moment(p),v=direct(p),core=verdict(v),ev=encode(v),hp=Array.from(h).join('');assert.deepEqual(fromH(h),v);assert.deepEqual(fromM(m),v);checks+=pairs.length;
 occupancy.histogram[h.filter(x=>x!==0).length]++;occupancy.improver[v.filter(x=>x!==0).length]++;for(let d=1;d<=4;d++){occupancy.moments[d][deg[d].filter(s=>m[s]!==0).length]++;const k=key(m,d), prior=maps[d].get(k);if(!prior)maps[d].set(k,{p:pack(p),v:ev,core,h:hp});else{if(prior.v!==ev&&!collisions[d].counts)collisions[d].counts=witness(p,prior,d,v,core);if(prior.core!==core&&!collisions[d].core)collisions[d].core=witness(p,prior,d,v,core);if(prior.h!==hp&&!collisions[d].histogram)collisions[d].histogram={first:unpack(prior.p),second:p.slice(),sameMoments:k};}}
 // One deterministic, indexed single-bit edit per visited profile; old/new supplied.
 const i=(profiles-1)%6, bit=1<<((Math.floor((profiles-1)/6))%5), old=p[i],next=old^bit, pp=p.slice();pp[i]=next;const hh=h.slice(),mm=m.slice(),vv=v.slice();hh[old]--;hh[next]++;costs.histWrites+=2;costs.edits++;
 for(const s of masks){const delta=+((next&s)===s)-+((old&s)===s);if(delta){mm[s]+=delta;for(let d=1;d<=4;d++)if(s&&pc[s]<=d)costs.momentWrites[d]++;}}
 for(let q=0;q<pairs.length;q++){const delta=gains[q][next]-gains[q][old];if(delta){vv[q]+=delta;costs.counterWrites++;}}
 assert.deepEqual(hh,hist(pp));assert.deepEqual(mm,moment(pp));const dv=direct(pp);assert.deepEqual(vv,dv);assert.deepEqual(fromH(hh),dv);assert.deepEqual(fromM(mm),dv);assert.equal(verdict(vv),verdict(dv));checks+=pairs.length;
}
function rec(p,min,n,label){if(p.length===6){verify(p,label);return;}for(let b=min;b<n;b++)rec([...p,b],b,n,label);}
rec([],0,8,'three');rec([],0,16,'four');for(let j=0;j<512;j++){const p=Array.from({length:6},()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed>>>27;});verify(p,'sample');}
assert.deepEqual(domains,{three:1716,four:54264,sample:512});
// Explicit 3-variable parity trades with two common filler ballots, within the 3-active census.
const even=masks.slice(0,8).filter(b=>pc[b]%2===0),odd=masks.slice(0,8).filter(b=>pc[b]%2===1);let parity={pairs:0,countCollisions:0,coreCollisions:0,firstCore:null,firstCount:null};for(let x=0;x<8;x++)for(let y=x;y<8;y++){const p=[...even,x,y].sort((a,b)=>a-b),q=[...odd,x,y].sort((a,b)=>a-b),v=direct(p),w=direct(q),cv=verdict(v),cw=verdict(w);assert.equal(key(moment(p),2),key(moment(q),2));parity.pairs++;const prior={p:pack(p),core:cv};if(encode(v)!==encode(w)){parity.countCollisions++;if(!parity.firstCount)parity.firstCount=witness(q,prior,2,w,cw);}if(cv!==cw){parity.coreCollisions++;if(!parity.firstCore)parity.firstCore=witness(q,prior,2,w,cw);}}
const termCounts=coeff.map(v=>v.length), histTerms=gains.map(v=>v.reduce((a,b)=>a+b,0));
const maxDegreeCounts=Array(5).fill(0);for(const v of coeff)maxDegreeCounts[Math.max(0,...v.map(([s])=>pc[s]))]++;
const rowDistinct=new Set(gains.map(f=>f.join(''))).size;
function stats(a){let n=0,s=0,lo=null,hi=null;for(let i=0;i<a.length;i++)if(a[i]){n+=a[i];s+=i*a[i];lo??=i;hi=i;}return {min:lo,max:hi,mean:s/n,distribution:a};}
console.log(JSON.stringify({domains,profiles,profileAndEditCountComparisons:checks,truthTableChecks:pairs.length*32,committeeMasks:cs,alternativeMasks:as,degreeTermRows:maxDegreeCounts,distinctPredicates:rowDistinct,degree4Example:coeff.findIndex(v=>v.some(([s])=>pc[s]===4)),summaryClasses:maps.slice(1).map(m=>m.size),collisions:collisions.slice(1),parity,occupancy:{histogram:stats(occupancy.histogram),moments:occupancy.moments.slice(1).map(stats),improver:stats(occupancy.improver)},costs:{...costs,rawBits:30,histogramBitsKnownN:96,momentBitsKnownN:[15,45,75,90],counterBits:450,rawPredicateEvaluationsPerFullQuery:900,histogramNonzeroTermsPerFullQuery:histTerms.reduce((a,b)=>a+b,0),momentTermsPerFullQuery:termCounts.reduce((a,b)=>a+b,0),improverCounterReadsPerFullQuery:150},degree4ExampleDetails:(()=>{const i=coeff.findIndex(v=>v.some(([s])=>pc[s]===4));return i<0?null:{pair:pairs[i],terms:coeff[i]};})()},null,2));
