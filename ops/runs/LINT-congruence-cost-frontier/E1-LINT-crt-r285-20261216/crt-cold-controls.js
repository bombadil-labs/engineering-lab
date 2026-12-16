function experiment(){
 const kinds=["add","sub","mul","div","mod","abs","cmp","read","write","output"],cap=10000000,localCap=1500000;
 let total=0,maxBits=0,ledger={},stage="",rows=[];
 function ch(k){if(total>=cap||total>=localCap)throw Error("hard precharge");total++;let a=ledger[stage]??(ledger[stage]=Array(kinds.length).fill(0));a[kinds.indexOf(k)]++}
 function ck(x){if(!Number.isSafeInteger(x))throw Error("unsafe "+x);maxBits=Math.max(maxBits,x===0?0:Math.floor(Math.log2(Math.abs(x)))+1);return x}
 function arithmetic(k,a,b){ch(k);ck(a);ck(b);return ck(k==="add"?a+b:k==="sub"?a-b:k==="mul"?a*b:k==="div"?a/b:a%b)}
 const add=(a,b)=>arithmetic("add",a,b),sub=(a,b)=>arithmetic("sub",a,b),mul=(a,b)=>arithmetic("mul",a,b),div=(a,b)=>arithmetic("div",a,b),mod=(a,b)=>arithmetic("mod",a,b);
 const abs=a=>{ch("abs");return ck(Math.abs(a))},eq=(a,b)=>{ch("cmp");return a===b},lt=(a,b)=>{ch("cmp");return a<b},nz=a=>!eq(a,0);
 const get=(a,i)=>{ch("read");return a[i]},put=(a,i,x)=>{ch("write");a[i]=x;return x};
 function vec(n,f){let a=[];for(let i=0;lt(i,n);i=add(i,1))put(a,i,f(i));return a}
 const tuple2=(a,b)=>{let v=[];put(v,0,a);put(v,1,b);return v};
 const tuple3=(a,b,c)=>{let v=[];put(v,0,a);put(v,1,b);put(v,2,c);return v};
 const tuple5=(a,b,c,d,e)=>{let v=[];put(v,0,a);put(v,1,b);put(v,2,c);put(v,3,d);put(v,4,e);return v};
 function gcd(a,b){a=abs(a);b=abs(b);while(nz(b)){let r=mod(a,b);a=b;b=r}return a}
 function eg(a,b){let sa=lt(a,0)?-1:1,sb=lt(b,0)?-1:1;a=abs(a);b=abs(b);let u=1,v=0,w=0,z=1;while(nz(b)){let r=mod(a,b),q=div(sub(a,r),b),nu=sub(u,mul(q,w)),nv=sub(v,mul(q,z));a=b;b=r;u=w;v=z;w=nu;z=nv}return tuple3(a,mul(u,sa),mul(v,sb))}
 function det(a,b){return sub(mul(get(a,0),get(b,1)),mul(get(a,1),get(b,0)))}
 function sig(A,n){let g=0,d=0;for(let i=0;lt(i,n);i=add(i,1)){let a=get(A,i);g=gcd(g,get(a,0));g=gcd(g,get(a,1));for(let j=0;lt(j,i);j=add(j,1))d=gcd(d,det(a,get(A,j)))}return nz(d)?tuple2(2,d):nz(g)?tuple2(1,g):tuple2(0,1)}
 function combine(a,b,u,v){return vec(3,i=>add(mul(get(a,i),u),mul(get(b,i),v)))}
 function bez(vals){let g=0,z=vec(3,()=>0);for(let i=0;lt(i,3);i=add(i,1)){let e=eg(g,get(vals,i));z=combine(z,vec(3,j=>eq(i,j)?1:0),get(e,1),get(e,2));g=get(e,0)}return tuple2(g,z)}
 function image(A,z){let x=0,y=0;for(let i=0;lt(i,3);i=add(i,1)){let a=get(A,i),c=get(z,i);x=add(x,mul(get(a,0),c));y=add(y,mul(get(a,1),c))}return tuple2(x,y)}
 function equal(a,b){return eq(get(a,0),get(b,0))&&eq(get(a,1),get(b,1))}
 function compile(A){let gv=bez(vec(3,i=>get(get(A,i),1))),g=get(gv,0),V=get(gv,1),v=image(A,V),x=get(v,0);stage="C_inclusion";if(!eq(get(v,1),g))throw Error("vertical");stage="C_setup";let R=vec(3,i=>{let e=vec(3,j=>eq(i,j)?1:0);return nz(g)?combine(e,V,1,sub(0,div(get(get(A,i),1),g))):e});let xs=vec(3,i=>{let p=image(A,get(R,i));if(nz(get(p,1)))throw Error("horizontal");return get(p,0)});let hw=bez(xs),h=get(hw,0),w=get(hw,1),H=vec(3,()=>0);for(let i=0;lt(i,3);i=add(i,1))H=combine(H,get(R,i),1,get(w,i));stage="C_inclusion";if(!equal(image(A,H),tuple2(h,0)))throw Error("horizontal image");stage="C_setup";return tuple5(g,x,h,V,H)}
 function answer(C,b){let g=get(C,0),by=get(b,1),q=0;if(nz(g)){if(nz(mod(by,g)))return null;q=div(by,g)}else if(nz(by))return null;let x=sub(get(b,0),mul(q,get(C,1))),h=get(C,2);if(nz(h)){if(nz(mod(x,h)))return null;return tuple2(q,div(x,h))}return eq(x,0)?tuple2(q,0):null}
 function witness(C,q){return combine(get(C,3),get(C,4),get(q,0),get(q,1))}
 function congr(a,c,m){let e=eg(a,m),g=get(e,0);if(nz(mod(c,g)))return null;let n=div(m,g);if(eq(n,1))return tuple2(0,1);let r=mod(mul(get(e,1),div(c,g)),n);if(lt(r,0))r=add(r,n);return tuple2(r,n)}
 function direct(A,b,crt,tag){let i0=-1,j0=-1,d=0;for(let i=0;lt(i,3)&&eq(i0,-1);i=add(i,1))for(let j=add(i,1);lt(j,3);j=add(j,1)){let t=det(get(A,i),get(A,j));if(nz(t)){i0=i;j0=j;d=t;break}}
 if(nz(d)){let k=sub(sub(3,i0),j0),u=get(A,i0),v=get(A,j0),w=get(A,k),m=abs(d),t=0,p=0,q=0;
 if(crt){let a=congr(det(w,v),det(b,v),m);if(eq(a,null))return null;let e=congr(det(u,w),det(u,b),m);if(eq(e,null))return null;let s=congr(get(a,1),sub(get(e,0),get(a,0)),get(e,1));if(eq(s,null))return null;t=add(get(a,0),mul(get(a,1),get(s,0)));stage=tag+"_witness";let r=vec(2,l=>sub(get(b,l),mul(t,get(w,l))));p=det(r,v);q=det(u,r)}
 else {let found=false;for(t=0;lt(t,m);t=add(t,1)){let r=vec(2,l=>sub(get(b,l),mul(t,get(w,l))));p=det(r,v);q=det(u,r);if(eq(mod(p,d),0)&&eq(mod(q,d),0)){found=true;break}}if(eq(found,false))return null;stage=tag+"_witness"}
 let z=vec(3,()=>0);put(z,i0,div(p,d));put(z,j0,div(q,d));put(z,k,t);return z}
 let u=null;for(let i=0;lt(i,3);i=add(i,1)){let a=get(A,i);if(nz(get(a,0))||nz(get(a,1))){u=a;break}}
 if(eq(u,null)){if(!(eq(get(b,0),0)&&eq(get(b,1),0)))return null;stage=tag+"_witness";return vec(3,()=>0)}
 if(nz(det(u,b)))return null;let r=nz(get(u,0))?0:1,gz=bez(vec(3,i=>get(get(A,i),r))),g=get(gz,0),v=get(b,r);if(eq(g,0)||nz(mod(v,g)))return null;stage=tag+"_witness";let q=div(v,g),z=get(gz,1);return vec(3,i=>mul(q,get(z,i)))}
 function output(A,b,z,tag){stage=tag+"_output";let yes=!eq(z,null);ch("output");if(yes){for(let i=0;lt(i,3);i=add(i,1)){get(z,i);ch("output")}stage=tag+"_replay";if(!equal(image(A,z),b))throw Error("replay "+tag)}return yes}
 function fixture(index){let k=Math.floor(index/5),a=Math.floor(k/25),b=k%25;return [[Math.floor(a/5)-2,a%5-2],[Math.floor(b/5)-2,b%5-2],[[0,0],[1,0],[0,1],[1,1],[2,-1]][index%5]]}
 function process(index,A,targets){let before=total;ledger={};stage="B_setup";let base=sig(A,3);stage="C_setup";let C=compile(A);stage="C_inclusion";for(let i=0;lt(i,3);i=add(i,1)){let a=get(A,i),q=answer(C,a);if(eq(q,null)||!equal(image(A,witness(C,q)),a))throw Error("reverse inclusion")}
 let setup=ledger,rs=[];for(let n=0;n<targets.length;n++){let b=targets[n];ledger={};stage="B_audit";let aug=sig(vec(4,i=>eq(i,3)?b:get(A,i)),4),exact=eq(get(base,0),get(aug,0))&&eq(get(base,1),get(aug,1));ch("output");
 stage="C_query";let q=answer(C,b),z=null;if(!eq(q,null)){stage="C_witness";z=witness(C,q)}let c=output(A,b,z,"C");
 stage="D_query";let d=direct(A,b,false,"D"),dy=output(A,b,d,"D");
 stage="E_query";let e=direct(A,b,true,"E"),ey=output(A,b,e,"E");
 if(c!==exact||dy!==exact||ey!==exact)throw Error("decision mismatch "+index+" "+n);
 rs.push({b,exact,C:z,D:d,E:e,cost:ledger})}
 return {index,A,rank:base[0],positive:rs.filter(x=>x.exact).length,setup,queries:rs,charged:total-before}}
 const fixtures=[
 ["rank0-zero",[[0,0],[0,0],[0,0]],[0,0]],["rank0-negative",[[0,0],[0,0],[0,0]],[1,0]],
 ["rank1-positive",[[2,0],[4,0],[0,0]],[2,0]],["rank1-divisibility",[[2,0],[4,0],[0,0]],[1,0]],["rank1-offline",[[2,0],[4,0],[0,0]],[0,1]],
 ["rank2-negative",[[2,0],[0,2],[1,1]],[0,1]],["rank2-positive",[[2,0],[0,2],[1,1]],[1,1]]
 ];for(let m of [2,8,32,64])for(let b of [[0,1],[0,0]])fixtures.push(["m"+m+"-"+b.join(","),[[m,0],[0,m+1],[1,1]],b]);
 for(let [id,A,b] of fixtures)rows.push(process(id,A,[b]));
 const costs=(ledger,tag,weights)=>Object.entries(ledger).filter(([k])=>k.startsWith(tag+"_")).reduce((s,[k,a])=>s+a.reduce((v,x,i)=>v+x*weights[i],0),0);
 let weights={unit:kinds.map(()=>1),arithmetic:kinds.map(k=>["add","sub","mul","div","mod","abs"].includes(k)?1:0),access:kinds.map(k=>["read","write"].includes(k)?1:0)};
 let summary={};for(let [name,w] of Object.entries(weights)){let a=[];for(let p=1;p<=1;p++){let sums={C:0,D:0,E:0},ce=[0,0,0],cd=[0,0,0];for(let r of rows){let v={};for(let tag of ["C","D","E"]){v[tag]=costs(r.setup,tag,w)+r.queries.slice(0,p).reduce((s,q)=>s+costs(q.cost,tag,w),0);sums[tag]+=v[tag]}ce[v.C<v.E?0:v.C===v.E?1:2]++;cd[v.C<v.D?0:v.C===v.D?1:2]++}a.push({p,sums,ce,cd})}summary[name]=a}
 return {kinds,total,maxBits,rows,summary,nextSampleCursor:100,notes:"Corrected fixed-arity tuple constructors explicitly charge writes, with scalar argument passing excluded uniformly; comparison predicates counted once when evaluated, short-circuit operands charged only when reached. Basis image assertions separated from construction where possible; rank-one Bezout in D/E query phase performs shared feasibility/witness preparation. Diagnostic aggregation and comparison of methods excluded. No composite charges. Frozen cold controls, each reinitializes all methods. Rank zero and rank one target choices explicitly recorded."}
}
console.log(JSON.stringify(experiment(),null,2));
