function lint(){
 const stats={}, cap=3392412; let total=0,phase="";const S=()=>stats[phase]??=( {det:0,euclid:0,coeff:0,oracle:0,div:0,read:0,write:0,maxBits:0});
 function count(k,n=1){let s=S();if(["det","euclid","coeff","oracle"].includes(k)){if(total+n>cap)throw Error("cap");total+=n;}s[k]+=n;}
 function bits(...v){for(let x of v){if(!Number.isSafeInteger(x))throw Error("unsafe integer");S().maxBits=Math.max(S().maxBits,Math.abs(x)===0?0:Math.floor(Math.log2(Math.abs(x)))+1);}}
 function op(a,b,k){let c=k==="+"?a+b:k==="-"?a-b:k==="*"?a*b:k==="/"?(count("div"),a/b):(count("div"),a%b);count("coeff");bits(a,b,c);return c;}
 const add=(a,b)=>op(a,b,"+"),sub=(a,b)=>op(a,b,"-"),mul=(a,b)=>op(a,b,"*"),div=(a,b)=>op(a,b,"/"),mod=(a,b)=>op(a,b,"%");
 function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){count("euclid");[a,b]=[b,mod(a,b)];}return a;}
 function eg(a,b){let sa=a<0?-1:1,sb=b<0?-1:1;a=Math.abs(a);b=Math.abs(b);let u=1,v=0,w=0,z=1;while(b){count("euclid");let r=mod(a,b),q=div(sub(a,r),b);[a,b]=[b,r];[u,w]=[w,sub(u,mul(q,w))];[v,z]=[z,sub(v,mul(q,z))];}return [a,mul(u,sa),mul(v,sb)];}
 function sig(A){let d1=0,d2=0;for(let i=0;i<A.length;i++){count("read",2);for(let k=0;k<2;k++){count("det");d1=gcd(d1,A[i][k]);}for(let j=0;j<i;j++){count("read",4);count("det");d2=gcd(d2,sub(mul(A[i][0],A[j][1]),mul(A[i][1],A[j][0])));}}return d2?[2,d2]:d1?[1,d1]:[0,1];}
 function combine(a,b,u,v){count("read",a.length+b.length);count("write",a.length);return a.map((x,i)=>add(mul(x,u),mul(b[i],v)));}
 function bez(values){let g=0,vec=values.map(()=>0);count("write",vec.length);for(let i=0;i<values.length;i++){count("read");let [ng,u,v]=eg(g,values[i]);let e=values.map((_,j)=>+(j===i));count("write",e.length);vec=combine(vec,e,u,v);g=ng;}return [g,vec];}
 function image(A,z){let x=0,y=0;for(let i=0;i<A.length;i++){count("read",3);x=add(x,mul(A[i][0],z[i]));y=add(y,mul(A[i][1],z[i]));}return [x,y];}
 function compile(A){let [g,V]=bez(A.map(c=>c[1]));let [x,yg]=image(A,V);if(yg!==g)throw Error("bad vertical");let R=A.map((c,i)=>{let e=A.map((_,j)=>+(i===j));count("write",e.length);return g?combine(e,V,1,sub(0,div(c[1],g))):e;});let horiz=R.map(z=>image(A,z));if(horiz.some(c=>c[1]))throw Error("not horizontal");let [h,weights]=bez(horiz.map(c=>c[0]));let H=A.map(()=>0);count("write",H.length);for(let i=0;i<R.length;i++)H=combine(H,R[i],1,weights[i]);let hh=image(A,H);if(hh[0]!==h||hh[1]!==0)throw Error("bad horizontal");return {g,x,h,V,H};}
 function answer(C,b){count("read",5);let q=0;if(C.g){if(mod(b[1],C.g))return null;q=div(b[1],C.g);}else if(b[1])return null;let x=sub(b[0],mul(q,C.x));if(C.h){if(mod(x,C.h))return null;return [q,div(x,C.h)];}return x===0?[q,0]:null;}
 function witness(C,q){return combine(C.V,C.H,q[0],q[1]);}
 let summary={matrices:0,queries:0,positives:0,rationalFalse:0,rank:[0,0,0],firstFalse:null,firstPositiveOutsideBox:null,boxAssignments:0,boxMatrices:0,boxPositive:0,boxMissedPositive:0,storedCoefficients:0,first:{},costs:{},controls:[]};let matrices=[];for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)for(const w of [[0,0],[1,0],[0,1],[1,1],[2,-1]])matrices.push([[x,y],[u,v],w]);
 let targets=[];for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)targets.push([x,y]);let subset=new Set(Array.from({length:25},(_,i)=>Math.floor(i*3124/24)));
 function snapshot(){return Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,{...v}]));}function accumulate(label,before,phases){let o=summary.costs[label]??={};for(let p of phases){let a=stats[p]||{},b=before[p]||{};let t=o[p]??={};for(let k of ["det","euclid","coeff","oracle","div","read","write"])t[k]=(t[k]||0)+(a[k]||0)-(b[k]||0);}}
 function run(A,index,isControl=false){
 if(total+20000>cap)throw Error("preflight");
 let before=snapshot();phase="B-setup";let base=sig(A);phase="C-setup";let C=compile(A);for(let col of A){let q=answer(C,col);if(!q||image(A,witness(C,q)).some((x,j)=>x!==col[j]))throw Error("basis fails reverse inclusion");}
 if(!isControl){summary.matrices++;summary.rank[base[0]]++;summary.storedCoefficients+=C.V.length+C.H.length;}
 accumulate("setup",before,["B-setup","C-setup"]);
 let box=null;if(!isControl&&subset.has(index)){phase="box";box=new Set();for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=-3;c<=3;c++){count("oracle");let v=image(A,[a,b,c]);box.add(v.join(","));summary.boxAssignments++;}summary.boxMatrices++;}
 for(let i=0;i<(isControl?2:49);i++){let b=isControl?[[1,0],[5,0]][i]:targets[i];let start=snapshot();phase="B-query";let aug=sig([...A,b]);let rational=base[0]===aug[0],exact=rational&&base[1]===aug[1];phase="C-query";let q=answer(C,b);if(!!q!==exact)throw Error("B/C mismatch "+JSON.stringify({A,b,C,base,aug,q}));if(q){phase="witness";let z=witness(C,q),v=image(A,z);if(v.some((x,j)=>x!==b[j]))throw Error("witness mismatch");}
 if(isControl){summary.controls.push({A,b,rational,exact,base,aug});continue;}
 summary.queries++;if(exact)summary.positives++;if(rational&&!exact){summary.rationalFalse++;summary.firstFalse??={A,b,base,aug};}
 if(box){let hit=box.has(b.join(","));if(hit&&!exact)throw Error("box false negative");if(hit)summary.boxPositive++;if(exact&&!hit){summary.boxMissedPositive++;summary.firstPositiveOutsideBox??={A,b};}}
 for(let n of [1,7,49])if(i<n)accumulate("first"+n,start,["B-query","C-query","witness"]);
 }
 }
 let stop=null;for(let i=0;i<matrices.length;i++){if(total+20000>cap){stop={reason:'preflight',nextIndex:i,nextMatrix:matrices[i]};break;}run(matrices[i],i);}
 return {summary,stats,total,cap,stop,notes:"Phase counters overlap: det includes 1x1 and 2x2; coeff includes modulo/divisions, scalar arithmetic including determinant internals; euclid iterations additionally charged. read/write are explicit selected vector access counts, not all JS accesses. Width three prefix, no extra Gram controls (preserved from width two). JS safe integer checked for arithmetic, zero uses 0 bits. Prior charge 1607588; cap is remaining charge. 20000 preflight plus hard per-primitive cap."};
}
console.log(JSON.stringify(lint(),null,2));
