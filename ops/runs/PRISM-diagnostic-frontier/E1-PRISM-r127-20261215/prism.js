function main(){
 const cap=50000000;let checks=0,branches=0;const tick=(type,n=1)=>{if(checks+branches+n>cap)throw Error("cap");if(type===0)checks+=n;else branches+=n};
 const pop=Array.from({length:16},(_,n)=>n.toString(2).replace(/0/g,"").length);
 const pairs=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)pairs.push([i,j]);
 const multis=Array.from({length:7},()=>[]);function gen(k,a=[],lo=0){if(a.length===k){multis[k].push(a);return}for(let p=lo;p<4;p++)gen(k,[...a,p],p)}for(let k=0;k<=6;k++)gen(k);
 function solver(c){
  const dif=pairs.map(([i,j])=>c.map(x=>((x>>i)^(x>>j))&1));let distinct=true;for(const d of dif){tick(0);if(!d.some(Boolean))distinct=false}
  const memo=new Map();
  function fixed(e){if(!distinct)return {cost:7,cert:"duplicate rows"};let cert=[];for(let k=e?5:2;k<=6;k++){let tested=0,best=0;for(const m of multis[k]){let min=Infinity;for(const d of dif){tick(0);let dist=0;for(const p of m)dist+=d[p];min=Math.min(min,dist)}tested++;best=Math.max(best,min);if(min>=2*e+1){cert.push({k,tested,best,complete:tested===multis[k].length});return {cost:k,design:m,cert}}}cert.push({k,tested,best,complete:true})}return {cost:7,cert}}
  function step(a,b,p,r){tick(1);const mask=r?c[p]:15^c[p];return [a&mask,(b&mask)|(a&(15^mask))]}
  function feasible(a,b,d){if(pop[a|b]<=1)return true;if(d===0||pop[a]*(d+1)+pop[b]>2**d)return false;let key=(d<<8)|(a<<4)|b;if(memo.has(key))return memo.get(key)>=0;for(let p=0;p<4;p++){let x=step(a,b,p,0),y=step(a,b,p,1);if(feasible(...x,d-1)&&feasible(...y,d-1)){memo.set(key,p);return true}}memo.set(key,-1);return false}
  function cost(a,b,lo=0,hi=6){for(let d=lo;d<=hi;d++)if(feasible(a,b,d))return d;return 7}
  function tree(a,b,d){if(pop[a|b]<=1)return {leaf:(a|b)?Math.log2(a|b):-1};if(!feasible(a,b,d))throw Error("infeasible tree");let p=memo.get((d<<8)|(a<<4)|b);return {p,zero:tree(...step(a,b,p,0),d-1),one:tree(...step(a,b,p,1),d-1)}}
  function adaptive(e){return distinct?cost(e?15:0,e?0:15,e?5:2):7}
  return {fixed,adaptive,cost,tree,step,distinct}
 }
 function replay(c,t,e){let traces=[],bad=0,max=0;for(let h=0;h<4;h++)for(let flip=-1;flip<(e?6:0);flip++){let n=t,d=0,trace=[];while(n.p!==undefined){let bit=((c[n.p]>>h)&1)^(d===flip?1:0);trace.push([n.p,bit]);n=bit?n.one:n.zero;d++}max=Math.max(max,d);if(n.leaf!==h){bad++;traces.push({h,flip,trace,leaf:n.leaf})}}return {bad,max,failures:traces}}
 function size(t){return t.p===undefined?{internal:0,leaves:1}:{internal:1+size(t.zero).internal+size(t.one).internal,leaves:size(t.zero).leaves+size(t.one).leaves}}
 const cache=new Map(),counts=[{},{}],witness={},controls={},negative={};let completed=0,distinctCount=0,capped=false;
 try{for(let m=0;m<65536;m++){let c=[m>>12,(m>>8)&15,(m>>4)&15,m&15],key=[...c].sort((a,b)=>a-b).join(",");let r=cache.get(key);if(!r){let s=solver(key.split(",").map(Number));r={distinct:s.distinct,costs:[0,1].map(e=>[s.fixed(e).cost,s.adaptive(e)])};cache.set(key,r)}
  for(let e=0;e<=1;e++){let [f,a]=r.costs[e];if(a>f)throw Error("adaptive worse");let k=`${e}:${f}:${a}`;if(a<f&&!witness[k]){let s=solver(c),fx=s.fixed(e),t=s.tree(e?15:0,e?0:15,a),rep=replay(c,t,e);if(rep.bad)throw Error("bad exact tree");witness[k]={matrix:m,columns:c,fixed:fx,adaptive:a,tree:t,treeSize:size(t),replay:rep};}}
  if(!negative.naive&&r.distinct&&r.costs[0][1]<=6){let s=solver(c),t=s.tree(0,15,r.costs[0][1]),rep=replay(c,t,1);if(rep.bad)negative.naive={matrix:m,columns:c,claimedDepth:r.costs[0][1],exactFaultDepth:r.costs[1][1],tree:t,replay:rep}}
  if(!negative.collision&&r.distinct){let s=solver(c);let seen=new Map();for(let p=0;p<4&&!negative.collision;p++)for(let bit=0;bit<2&&!negative.collision;bit++){let [a,b]=s.step(15,0,p,bit);let d=s.cost(a,b,0,5),v={p,bit,a,b,remaining:d===7?">5":d};let old=seen.get(a|b);if(old&&old.remaining!==v.remaining)negative.collision={matrix:m,columns:c,union:a|b,histories:[old,v],budget:5,explanation:"Same union after one legal response, different bounded minimum remaining depth"};else seen.set(a|b,v)}}
  for(let e=0;e<=1;e++){let k=r.costs[e].join(",");counts[e][k]=(counts[e][k]??0)+1}if(r.distinct)distinctCount++;completed++;
 }}catch(e){if(e.message!=="cap")throw e;capped=true}
 for(const [name,c] of Object.entries({constant:[0,0,15,15],duplicate:[3,3,3,3],identity:[1,2,4,8],balanced:[3,5,3,5]})){if(capped)break;try{let s=solver(c);controls[name]={columns:c,costs:[0,1].map(e=>[s.fixed(e).cost,s.adaptive(e)])}}catch(e){if(e.message!=="cap")throw e;capped=true;break}}
 return {completed,distinctCount,capped,checks,branches,cacheEntries:cache.size,counts,witness,negative,controls,encoding:"matrix integer ascending, p0 most significant nibble; bit h of column p is response; 7 means >6; collision remaining >5 is censored",oracle:{calls:1,responseBits:2,physicalProbe:false},bounds:"Fixed and adaptive root lower bounds 2 (no fault) and 5 (one fault); adaptive leaf bound |S0|(d+1)+|S1| <= 2^d. Distinct fault transcripts for each h (no flip or one at each padded position); disjoint across h for exact decoding. Column permutations cache costs only; original order witnesses."}
}
console.log(JSON.stringify(main(),null,2));
