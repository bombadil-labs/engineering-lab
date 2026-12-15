function controlPrefix(){
 const states=[];for(let a=0;a<16;a++)for(let b=0;b<16;b++)if(!(a&b))states.push([a,b]);
 const root=states.findIndex(([a,b])=>a===15&&b===0),idx=new Map(states.map(([a,b],i)=>[a*16+b,i]));
 const term=states.map(([a,b])=>{const u=a|b;return !u||!(u&(u-1))});
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const rows=[],cost={transitions:0,comparisons:0,checks:0};let failed=null;
 for(let subset=1;subset<=40;subset++){if(pop(subset)>4)continue;
 const probes=Array.from({length:8},(_,i)=>i).filter(i=>subset&(1<<i));
 const tr=states.map(([a,b])=>probes.map(p=>[0,1].map(r=>{cost.transitions++;let m=r?p:15^p;return idx.get((a&m)*16+((b&m)|(a&(15^m))))})));
 const dt=states.map(([a,b])=>probes.map(p=>[0,1].map(r=>{let x=0,y=0;for(let h=0;h<4;h++){cost.transitions++;const bit=1<<h,match=((p>>h)&1)===r;if(a&bit){if(match)x|=bit;else y|=bit}else if((b&bit)&&match)y|=bit}return idx.get(x*16+y)})));
 const q=[],actions=[];for(let d=0;d<=6;d++){q[d]=[];actions[d]=[];for(let i=0;i<81;i++){let best=term[i]?0:99,mask=0;if(d&&!term[i])for(let j=0;j<probes.length;j++){cost.comparisons++;const [u,v]=tr[i][j];const z=1+Math.max(q[d-1][u],q[d-1][v]);if(z<=d){if(z<best){best=z;mask=0}if(z===best)mask|=1<<j}}q[d][i]=best;actions[d][i]=mask}}
 const memo=new Map();function feasible(i,d){const key=d*81+i;if(memo.has(key))return memo.get(key);let ok=term[i];if(!ok&&d)for(let j=0;j<probes.length;j++){cost.comparisons++;const [u,v]=dt[i][j];if(feasible(u,d-1)&&feasible(v,d-1)){ok=true;break}}memo.set(key,ok);return ok}
 let n=0;for(let i=0;i<81;i++){for(let j=0;j<probes.length;j++)for(let r=0;r<2;r++){cost.checks++;if(tr[i][j][r]!==dt[i][j][r])throw Error("transition mismatch")}for(let d=0;d<=6;d++){cost.checks++;n++;if(feasible(i,d)!==(q[d][i]<=d))throw Error("feasibility mismatch");if(q[d][i]>0&&q[d][i]<99){cost.checks++;if(feasible(i,q[d][i]-1))throw Error("minimality mismatch");let a=0;for(let j=0;j<probes.length;j++){cost.comparisons++;const [u,v]=dt[i][j];if(feasible(u,q[d][i]-1)&&feasible(v,q[d][i]-1))a|=1<<j}if(a!==actions[d][i])throw Error("action mismatch")}}}
 const rd=q[6][root];rows.push({subset,probes,rootDepth:rd===99?"FAIL":rd,oracleChecks:n});
 if(probes.join(",")==="0"&&rd!==99)throw Error("constant control failed");
 if(probes.join(",")==="3,5"&&rd!==6){failed={subset,probes,expectedByErroneousAssertion:6,observed:rd,rootFeasibleAt4:feasible(root,4),rootFeasibleAt5:feasible(root,5)};break}
 }
 // Explicit independent witness: ask each of the two balanced bits twice, then ask the disputed bit once if needed.
 const probes=[3,5];let max=0,paths=0;for(let h=0;h<4;h++)for(let flip=-1;flip<5;flip++){let t=0;const ask=p=>{cost.checks++;const r=((p>>h)&1)^Number(t===flip);t++;return r};const pairs=probes.map(p=>[ask(p),ask(p)]);let disagreement=pairs.map(([a,b],i)=>a!==b?i:-1).filter(i=>i>=0);if(disagreement.length>1)throw Error("two disagreements");const bits=pairs.map(([a])=>a);if(disagreement.length){const j=disagreement[0];bits[j]=ask(probes[j])}const decoded=[0,1,2,3].filter(k=>probes.every((p,j)=>((p>>k)&1)===bits[j]));if(decoded.length!==1||decoded[0]!==h)throw Error("witness failure");max=Math.max(max,t);paths++}
 return {rows,cost,failed,witness:{paths,maxCalls:max,lowerBound:"4 hypotheses each require 5 distinct padded transcripts at depth 4 (one no-flip and four one-flip), 20 > 16. Therefore depth >= 5.",fixedBaseline:"Two independent binary coordinates each need multiplicity >=3 because there are pairs differing only in that coordinate; fixed depth 6."}};
}
console.log(JSON.stringify(controlPrefix(),null,2));
