function suffix(){
 const cap=9270222,start=777,end=1277,rows=[],counts={};let total=0,phase="",bits=0;
 function charge(k,n=1){if(total+n>cap)throw Error("hard cap");total+=n;let c=counts[phase]??={};c[k]=(c[k]??0)+n}
 function ar(k,a,b){charge(k);let v=k==="add"?a+b:k==="sub"?a-b:k==="mul"?a*b:k==="div"?a/b:a%b;for(let x of [a,b,v]){if(!Number.isSafeInteger(x))throw Error("unsafe integer");bits=Math.max(bits,x?Math.floor(Math.log2(Math.abs(x)))+1:0)}return v}
 const add=(a,b)=>ar("add",a,b),sub=(a,b)=>ar("sub",a,b),mul=(a,b)=>ar("mul",a,b),div=(a,b)=>ar("div",a,b),mod=(a,b)=>ar("mod",a,b),abs=x=>{charge("abs");return Math.abs(x)},get=(a,i)=>{charge("read");return a[i]},put=(a,i,v)=>{charge("write");a[i]=v};
 function vec(n,f){let a=[];for(let i=0;i<n;i++)put(a,i,f(i));return a}
 function gcd(a,b){a=abs(a);b=abs(b);while(b){charge("gcd_iteration");let r=mod(a,b);a=b;b=r}return a}
 function eg(a,b){let sa=a<0?-1:1,sb=b<0?-1:1;a=abs(a);b=abs(b);let u=1,v=0,w=0,z=1;while(b){charge("egcd_iteration");let r=mod(a,b),q=div(sub(a,r),b),nu=sub(u,mul(q,w)),nv=sub(v,mul(q,z));a=b;b=r;u=w;v=z;w=nu;z=nv}return vec(3,i=>i===0?a:i===1?mul(u,sa):mul(v,sb))}
 function det(a,b){charge("det");return sub(mul(get(a,0),get(b,1)),mul(get(a,1),get(b,0)))}
 function sig(A){let d1=0,d2=0;for(let i=0;i<A.length;i++){let a=get(A,i);d1=gcd(d1,get(a,0));d1=gcd(d1,get(a,1));for(let j=0;j<i;j++)d2=gcd(d2,det(a,get(A,j)))}return vec(2,i=>i===0?(d2?2:d1?1:0):(d2||d1||1))}
 function combine(a,b,u,v){return vec(a.length,i=>add(mul(get(a,i),u),mul(get(b,i),v)))}
 function bez(vals){let g=0,z=vec(vals.length,()=>0);for(let i=0;i<vals.length;i++){let e=eg(g,get(vals,i)),ng=get(e,0);z=combine(z,vec(vals.length,j=>+(i===j)),get(e,1),get(e,2));g=ng}return [g,z]}
 function image(A,z){let x=0,y=0;for(let i=0;i<A.length;i++){let a=get(A,i),c=get(z,i);x=add(x,mul(get(a,0),c));y=add(y,mul(get(a,1),c))}return vec(2,i=>i===0?x:y)}
 function eq(a,b){return get(a,0)===get(b,0)&&get(a,1)===get(b,1)}
 function compile(A){let [g,V]=bez(vec(A.length,i=>get(get(A,i),1))),v=image(A,V),x=get(v,0);if(get(v,1)!==g)throw Error("vertical");let R=vec(A.length,i=>{let e=vec(A.length,j=>+(i===j));return g?combine(e,V,1,sub(0,div(get(get(A,i),1),g))):e});let xs=vec(A.length,i=>{let p=image(A,get(R,i));if(get(p,1)!==0)throw Error("horizontal");return get(p,0)});let [h,w]=bez(xs),H=vec(A.length,()=>0);for(let i=0;i<A.length;i++)H=combine(H,get(R,i),1,get(w,i));if(!eq(image(A,H),vec(2,i=>i===0?h:0)))throw Error("basis image");return {g,x,h,V,H}}
 function answer(C,b){charge("read",3);let by=get(b,1),q=0;if(C.g){if(mod(by,C.g))return null;q=div(by,C.g)}else if(by)return null;let x=sub(get(b,0),mul(q,C.x));if(C.h){if(mod(x,C.h))return null;return vec(2,i=>i===0?q:div(x,C.h))}return x===0?vec(2,i=>i===0?q:0):null}
 function witness(C,q){charge("read",2);return combine(C.V,C.H,get(q,0),get(q,1))}
 const subset=new Set(Array.from({length:25},(_,i)=>Math.floor(i*3124/24))),prefix=[1,7,49];let stop=null;
 for(let index=start;index<end;index++){
  if(total+40000>cap){stop={reason:"preflight",index};break}
  try{
   let k=Math.floor(index/5),a=Math.floor(k/25),b=k%25,A=[[Math.floor(a/5)-2,a%5-2],[Math.floor(b/5)-2,b%5-2],[[0,0],[1,0],[0,1],[1,1],[2,-1]][index%5]];
   let s=total;phase="B_setup";let base=sig(A),B=total-s;s=total;phase="C_setup";let C=compile(A);for(let i=0;i<3;i++){let col=get(A,i),q=answer(C,col);if(!q||!eq(image(A,witness(C,q)),col))throw Error("reverse inclusion")}let Ca=total-s,Cw=Ca;
   let box=null,boxAssignments=0,boxPositive=0,boxMissed=0,firstMiss=null;if(subset.has(index)){phase="box";box=new Set();for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){charge("oracle_assignment");let v=image(A,[i,j,k]);charge("set_insert");box.add(v.join(","));boxAssignments++}}
   let positive=0,rationalFalse=0,firstFalse=null,cost={},answerBits="",rationalBits="";
   for(let n=0;n<49;n++){let target=[Math.floor(n/7)-3,n%7-3];phase="B_query";s=total;let aug=sig(vec(4,i=>i===3?target:get(A,i))),rational=get(base,0)===get(aug,0),exact=rational&&get(base,1)===get(aug,1);charge("output");B+=total-s;
    phase="C_query";s=total;let q=answer(C,target);charge("output");let c=total-s;Ca+=c;Cw+=c;if(!!q!==exact)throw Error("B/C mismatch "+JSON.stringify({index,target,A,base,aug,q}));
    if(q){phase="C_witness_replay";s=total;let z=witness(C,q);charge("output",z.length);if(!eq(image(A,z),target))throw Error("witness replay "+JSON.stringify({index,target,z}));Cw+=total-s;positive++}
    if(rational&&!exact){rationalFalse++;firstFalse??=target}
    if(box){phase="box";charge("set_lookup");let hit=box.has(target.join(","));if(hit&&!exact)throw Error("box hit disagrees");if(hit)boxPositive++;if(exact&&!hit){boxMissed++;firstMiss??=target}}
    answerBits+=exact?"1":"0";rationalBits+=rational?"1":"0";if(prefix.includes(n+1))cost[n+1]={B,Ca,Cw};
   }
   rows.push({index,A,rank:base[0],positive,rationalFalse,firstFalse,boxAssignments,boxPositive,boxMissed,firstMiss,cost,answerBits,rationalBits});
  }catch(e){stop={reason:String(e),index};break}
 }
 let summary={matrices:rows.length,queries:rows.length*49,positive:0,rationalFalse:0,rank:[0,0,0],boxMatrices:0,boxAssignments:0,boxPositive:0,boxMissed:0,firstMiss:null,cost:{}};
 for(let p of prefix)summary.cost[p]={B:0,Ca:0,Cw:0,member:[0,0,0],constructiveUnmatched:[0,0,0]};
 for(let r of rows){summary.positive+=r.positive;summary.rationalFalse+=r.rationalFalse;summary.rank[r.rank]++;if(r.boxAssignments){summary.boxMatrices++;summary.boxAssignments+=r.boxAssignments;summary.boxPositive+=r.boxPositive;summary.boxMissed+=r.boxMissed;if(r.firstMiss&&!summary.firstMiss)summary.firstMiss={index:r.index,A:r.A,b:r.firstMiss}}for(let p of prefix){let z=summary.cost[p],c=r.cost[p];for(let k of ["B","Ca","Cw"])z[k]+=c[k];z.member[c.Ca<c.B?0:c.Ca===c.B?1:2]++;z.constructiveUnmatched[c.Cw<c.B?0:c.Cw===c.B?1:2]++}}
 return {start,end,nextIndex:start+rows.length,stop:stop??{reason:"bounded 500-matrix checkpoint",index:start+rows.length},cap,total,prior:729778,cumulative:729778+total,bits,counts,summary,rows,notes:"Original B/C suffix only, matched.js explicit counter convention plus set insertion and lookup and oracle assignment units. No D rerun. No physical runtime/RSS. B vs Cw is unmatched. Scalar registers and branches, fixture generation and diagnostic aggregation excluded. Retained per-target decision strings and per-matrix summary; witnesses checked and discarded."}
}
console.log(JSON.stringify(suffix(),null,2));
