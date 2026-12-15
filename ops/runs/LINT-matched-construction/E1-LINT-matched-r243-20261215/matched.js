function matched(){
 const cap=10000000, counts={}, rows=[];let total=0, phase="",maxBits=0;
 function charge(k,n=1){if(total+n>cap)throw Error("hard cap");total+=n;let c=counts[phase]??={};c[k]=(c[k]??0)+n}
 function check(...xs){for(const x of xs){if(!Number.isSafeInteger(x))throw Error("unsafe integer "+x);maxBits=Math.max(maxBits,x===0?0:Math.floor(Math.log2(Math.abs(x)))+1)}}
 function ar(k,a,b){charge(k);let x=k==="add"?a+b:k==="sub"?a-b:k==="mul"?a*b:k==="div"?a/b:a%b;check(a,b,x);return x}
 const add=(a,b)=>ar("add",a,b),sub=(a,b)=>ar("sub",a,b),mul=(a,b)=>ar("mul",a,b),div=(a,b)=>ar("div",a,b),mod=(a,b)=>ar("mod",a,b);
 const abs=a=>{charge("abs");return Math.abs(a)};
 const get=(a,i)=>{charge("read");return a[i]}, put=(a,i,x)=>{charge("write");a[i]=x;return x};
 function vec(n,f){let a=[];for(let i=0;i<n;i++)put(a,i,f(i));return a}
 function gcd(a,b){a=abs(a);b=abs(b);while(b){charge("gcd_iteration");let r=mod(a,b);a=b;b=r}return a}
 function eg(a,b){let sa=a<0?-1:1,sb=b<0?-1:1;a=abs(a);b=abs(b);let u=1,v=0,w=0,z=1;while(b){charge("egcd_iteration");let r=mod(a,b),q=div(sub(a,r),b),nu=sub(u,mul(q,w)),nv=sub(v,mul(q,z));a=b;b=r;u=w;v=z;w=nu;z=nv}return vec(3,i=>i===0?a:i===1?mul(u,sa):mul(v,sb))}
 function det(a,b){charge("det");return sub(mul(get(a,0),get(b,1)),mul(get(a,1),get(b,0)))}
 function sig(A){let d1=0,d2=0;for(let i=0;i<A.length;i++){let a=get(A,i);d1=gcd(d1,get(a,0));d1=gcd(d1,get(a,1));for(let j=0;j<i;j++)d2=gcd(d2,det(a,get(A,j)))}return vec(2,i=>i===0?(d2?2:d1?1:0):(d2||d1||1))}
 function combine(a,b,u,v){return vec(a.length,i=>add(mul(get(a,i),u),mul(get(b,i),v)))}
 function bez(vals){let g=0,z=vec(vals.length,()=>0);for(let i=0;i<vals.length;i++){let e=eg(g,get(vals,i)),ng=get(e,0);z=combine(z,vec(vals.length,j=>+(i===j)),get(e,1),get(e,2));g=ng}return [g,z]}
 function image(A,z){let x=0,y=0;for(let i=0;i<A.length;i++){let a=get(A,i),c=get(z,i);x=add(x,mul(get(a,0),c));y=add(y,mul(get(a,1),c))}return vec(2,i=>i===0?x:y)}
 function equal(a,b){return get(a,0)===get(b,0)&&get(a,1)===get(b,1)}
 function compile(A){let [g,V]=bez(vec(A.length,i=>get(get(A,i),1))),v=image(A,V),x=get(v,0);if(get(v,1)!==g)throw Error("vertical");let R=vec(A.length,i=>{let e=vec(A.length,j=>+(i===j));return g?combine(e,V,1,sub(0,div(get(get(A,i),1),g))):e});let xs=vec(A.length,i=>{let p=image(A,get(R,i));if(get(p,1)!==0)throw Error("horizontal");return get(p,0)});let [h,w]=bez(xs),H=vec(A.length,()=>0);for(let i=0;i<A.length;i++)H=combine(H,get(R,i),1,get(w,i));if(!equal(image(A,H),vec(2,i=>i===0?h:0)))throw Error("basis image");return {g,x,h,V,H}}
 function answer(C,b){charge("read",3);let by=get(b,1),q=0;if(C.g){if(mod(by,C.g))return null;q=div(by,C.g)}else if(by)return null;let x=sub(get(b,0),mul(q,C.x));if(C.h){if(mod(x,C.h))return null;return vec(2,i=>i===0?q:div(x,C.h))}return x===0?vec(2,i=>i===0?q:0):null}
 function witness(C,q){charge("read",2);return combine(C.V,C.H,get(q,0),get(q,1))}
 function emit(A,b,z){charge("output",z.length);if(!equal(image(A,z),b))throw Error("witness replay")}
 function direct(A,b){let pair=null;for(let i=0;i<3&&!pair;i++)for(let j=i+1;j<3;j++){let d=det(get(A,i),get(A,j));if(d){pair=[i,j,3-i-j,d];charge("sub",2);break}}
 if(pair){charge("read",4);let [i,j,k,d]=pair,u=get(A,i),v=get(A,j),w=get(A,k);for(let t=0;t<abs(d);t++){charge("residue_iteration");let r=vec(2,l=>sub(get(b,l),mul(t,get(w,l)))),p=det(r,v),q=det(u,r);if(mod(p,d)===0&&mod(q,d)===0){let z=vec(3,()=>0);put(z,i,div(p,d));put(z,j,div(q,d));put(z,k,t);return z}}return null}
 let u=null;for(let i=0;i<3;i++){let a=get(A,i);if(get(a,0)||get(a,1)){u=a;break}}
 if(!u)return get(b,0)===0&&get(b,1)===0?vec(3,()=>0):null;
 if(det(u,b)!==0)return null;let r=get(u,0)!==0?0:1,[g,z]=bez(vec(3,i=>get(get(A,i),r))),v=get(b,r);if(!g||mod(v,g))return null;let q=div(v,g);return vec(3,i=>mul(q,get(z,i)))}
 function snap(){return total}
 const prefixes=[1,7,49];let positive=0, firstDwin=null,firstCwin=null;
 for(let j=0;j<50;j++){
  let index=Math.floor(j*3124/49),k=Math.floor(index/5),a=Math.floor(k/25),b=k%25;
  let A=[[Math.floor(a/5)-2,a%5-2],[Math.floor(b/5)-2,b%5-2],[[0,0],[1,0],[0,1],[1,1],[2,-1]][index%5]];
  phase="B_setup";let s=snap(),base=sig(A),bs=snap()-s;
  phase="C_setup";s=snap();let C=compile(A);for(let i=0;i<3;i++){let col=get(A,i),q=answer(C,col);if(!q||!equal(image(A,witness(C,q)),col))throw Error("reverse inclusion")}let cs=snap()-s;
  let B=bs,Ca=cs,Cw=cs,D=0,rs={},rank=base[0],pos=0;
  for(let n=0;n<49;n++){let target=[Math.floor(n/7)-3,n%7-3];
   phase="B_query";s=snap();let aug=sig(vec(4,i=>i===3?target:get(A,i)));let exact=get(base,0)===get(aug,0)&&get(base,1)===get(aug,1);charge("output");B+=snap()-s;
   phase="C_query";s=snap();let q=answer(C,target);charge("output");let c=snap()-s;Ca+=c;Cw+=c;if(!!q!==exact)throw Error("B C mismatch "+index+" "+n);
   if(q){phase="C_witness_replay";s=snap();emit(A,target,witness(C,q));Cw+=snap()-s;positive++;pos++}
   phase="D_query";s=snap();let z=direct(A,target);charge("output");D+=snap()-s;if(!!z!==exact)throw Error("D mismatch "+index+" "+n);
   if(z){phase="D_replay";s=snap();emit(A,target,z);D+=snap()-s}
   if(prefixes.includes(n+1))rs[n+1]={B,Ca,Cw,D};
  }
  rows.push({index,A,rank,positive:pos,cost:rs});
 }
 let summary={};for(const p of prefixes){let z={B:0,Ca:0,Cw:0,D:0,membership:[0,0,0],constructive:[0,0,0]};for(const r of rows){let c=r.cost[p];for(let k of ["B","Ca","Cw","D"])z[k]+=c[k];z.membership[c.Ca<c.B?0:c.Ca===c.B?1:2]++;z.constructive[c.Cw<c.D?0:c.Cw===c.D?1:2]++;if(c.Cw>c.D&&!firstDwin)firstDwin={index:r.index,p,c};if(c.Cw<c.D&&!firstCwin)firstCwin={index:r.index,p,c}}summary[p]=z}
 return {matrices:rows.length,queries:rows.length*49,positive,total,maxBits,counts,summary,firstDwin,firstCwin,rows,nextOriginalCursor:777,notes:"Explicit algorithmic arithmetic, determinant and gcd iteration counters (overlap), vector data reads/writes, output units, residue iterations. Scalar registers, branches, loop indexing, fixture creation and diagnostic aggregation excluded; pair bookkeeping charged two subtractions. Both constructive outputs include replay. No RSS or elapsed-time inference."}
}
console.log(JSON.stringify(matched(),null,2));
