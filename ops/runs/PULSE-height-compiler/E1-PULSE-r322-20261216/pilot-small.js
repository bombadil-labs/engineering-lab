function pilot(){
 const cap=10000000, totals={}, rows=[], groups=[], collisions=[];let used=0;
 function meter(){return {}}
 function tick(m,k,n=1){if(used+n>cap)throw Error("cap");used+=n;m[k]=(m[k]||0)+n;totals[k]=(totals[k]||0)+n}
 function read(x,i,m){tick(m,"bit_read");return x[i]}
 function write(x,i,v,m){tick(m,"bit_write");x[i]=v}
 function xor(x,y,m){tick(m,"xor");return x^y}
 function shift(x,d,m){tick(m,"rotation");let y=new Uint8Array(x.length);for(let i=0;i<x.length;i++)write(y,(i+d)%x.length,read(x,i,m),m);return y}
 function add(x,y,m){let z=new Uint8Array(x.length);for(let i=0;i<x.length;i++)write(z,i,xor(read(x,i,m),read(y,i,m),m),m);return z}
 function iszero(x,m){tick(m,"zero_test");for(let i=0;i<x.length;i++)if(read(x,i,m))return false;return true}
 function bits(N,j,m){let x=new Uint8Array(N);for(let i=0;i<N;i++){tick(m,"integer_bit_extract");write(x,i,(j>>i)&1,m)}return x}
 function id(x,m){let j=0;for(let i=0;i<x.length;i++){tick(m,"integer_index_accumulate");j+=read(x,i,m)*2**i}return j}
 function equal(x,y,m){for(let i=0;i<x.length;i++){tick(m,"comparison");if(read(x,i,m)!==read(y,i,m))return false}return true}
 function evolution(x,a,m){for(let j=0;j<a;j++)x=add(x,shift(x,1,m),m);return x}
 function A(x,a,m){let h=0;while(!iszero(x,m)){x=evolution(x,a,m);h++;if(h>x.length)throw Error("nilpotence failure")}return h}
 function B(x,a,m){if(iszero(x,m))return 0;let lo=1,hi=Math.ceil(x.length/a);while(lo<hi){let mid=Math.floor((lo+hi)/2),e=a*mid,y=x,d=1;tick(m,"probe");while(e){tick(m,"integer_bit_extract");if(e%2)y=add(y,shift(y,d%x.length,m),m);d*=2;e=Math.floor(e/2)}if(iszero(y,m))hi=mid;else lo=mid+1}return lo}
 function C(x,a,m){let N=x.length,y=new Uint8Array(N);for(let i=0;i<N;i++)write(y,i,read(x,i,m),m);for(let b=1;b<N;b*=2)for(let i=0;i<N;i++)if(!(i&b))write(y,i,xor(read(y,i,m),read(y,i+b,m),m),m);for(let v=0;v<N;v++){tick(m,"comparison");if(read(y,v,m))return Math.ceil((N-v)/a)}return 0}
 function output(x,p,m){let y=new Uint8Array(x.length);for(let i=0;i<x.length;i++){tick(m,"bit_mask");write(y,i,read(x,i,m)&p,m)}return y}
 function oracleE(x,a,m){let N=x.length,y=new Uint8Array(N);for(let i=0;i<N;i++){let b=0;for(let j=0;j<=a;j++){tick(m,"integer_subset_test");if((j&a)===j)b=xor(b,read(x,(i-j+N)%N,m),m)}write(y,i,b,m)}return y}
 function oracleH(x,a,m){let h=0;while(!iszero(x,m)){x=oracleE(x,a,m);h++;if(h>x.length)throw Error("oracle bound")}return h}
 function sum(m){return Object.values(m).reduce((a,b)=>a+b,0)}
 function merge(dst,src){for(let k in src)dst[k]=(dst[k]||0)+src[k]}
 for(let N of [2,4])for(let a of [...new Set([1,2,3,5,N/2,N])].filter(v=>v<=N).sort((a,b)=>a-b)){
 let setup=meter(),table=new Uint8Array(2**N),agg={A:{},B:{},C:{},D:{}},cold={},wins={A:0,B:0,C:0,D:0},groupStart=used;
 for(let j=0;j<table.length;j++){let x=bits(N,j,setup),h=C(x,a,setup);tick(setup,"table_write");table[j]=h%2}
 function lookup(x,m){let j=id(x,m);tick(m,"table_read");return table[j]}
 for(let j=0;j<2**N;j++){
 let acquisition=meter(),x=bits(N,j,acquisition),o=meter(),h=oracleH(x,a,o),ex=oracleE(x,a,o),sx=shift(x,1,o),expected=output(x,h%2,o);
 let costs={},heights={},verification=meter();
 for(let [name,f] of [["A",A],["B",B],["C",C],["D",null]]){
 let m=meter(),v=f?f(x,a,m):lookup(x,m),p=f?v%2:v,y=output(x,p,m);heights[name]=v;
 if((f?v!==h:p!==h%2)||!equal(y,expected,verification))throw Error("height/output discrepancy "+N+","+a+","+j+","+name);
 let pe=f?f(ex,a,verification)%2:lookup(ex,verification),ps=f?f(sx,a,verification)%2:lookup(sx,verification);
 let lhs=add(output(ex,pe,verification),oracleE(y,a,verification),verification);
 if(!equal(lhs,ex,verification)||!equal(output(sx,ps,verification),shift(y,1,verification),verification))throw Error("certificate discrepancy "+N+","+a+","+j+","+name);
 costs[name]=m;merge(agg[name],m);if(j===0)cold[name]=sum(m)+(name==="D"?sum(setup):0)
 }
 let min=Math.min(...Object.values(costs).map(sum));for(let k in costs)if(sum(costs[k])===min)wins[k]++;
 rows.push({N,a,j,h,heights,costs,acquisition,oracle:o,verification});
 if(a===1&&j<2**(N-1)){let j2=j+2**(N-1),m=meter(),h2=oracleH(bits(N,j2,m),a,m);if(h%2!==h2%2)collisions.push({N,a,j,j2,h,h2,cost:m})}
 }
 groups.push({N,a,rows:2**N,setup,tablePayloadBytes:table.length,coldZero:cold,onePass:Object.fromEntries(Object.keys(agg).map(k=>[k,sum(agg[k])+(k==="D"?sum(setup):0)])),warmPass:Object.fromEntries(Object.keys(agg).map(k=>[k,sum(agg[k])])),perRoute:agg,warmWinsIncludingTies:wins,chargedSinceTableReady:used-groupStart,setupCharged:sum(setup)})
 }
 return {schema:"pulse-pilot-v1",scope:"frozen prefix N=2,4; all x; sorted a",nextCursor:{N:8,a:1,j:0},cap,used,totals,rows,groups,collisions,notes:["D returns parity only, not numeric height; A/B/C compare actual h.","Logical units are explicit bit reads/writes, XOR, rotation invocation, zero test, integer extraction/index accumulation/subset test, comparison, probe, bit mask and table accesses; no claim about physical or total instruction cost. Scalar loop control and arithmetic not priced separately. Input acquisition and all verification are charged separately; common input acquisition excluded from route comparison.","Table construction uses C; one byte per parity entry, not packed. Cold singleton shown for zero; full per-row cold D = row route cost + group setup. Warm replay analytical one-pass repeat of same inputs; not a new execution.","Every tick precharged. Actual source construction and serialization not benchmarked. N=2,4 pilot arrays and rows conservatively below 128 MiB."]};
}
console.log(JSON.stringify(pilot(),null,2));
