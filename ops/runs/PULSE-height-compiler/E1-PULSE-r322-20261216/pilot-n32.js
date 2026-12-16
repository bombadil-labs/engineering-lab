function pilot(){
 const N=32,cap=3411869,totals={},rows=[],groups=[];let used=0,current=null,stopped=null;
 function meter(){return {}}
 function tick(m,k,n=1){if(used+n>cap)throw Error("cap");used+=n;m[k]=(m[k]||0)+n;totals[k]=(totals[k]||0)+n}
 function read(x,i,m){tick(m,"bit_read");return x[i]}
 function write(x,i,v,m){tick(m,"bit_write");x[i]=v}
 function xor(x,y,m){tick(m,"xor");return x^y}
 function shift(x,d,m){tick(m,"rotation");let y=new Uint8Array(x.length);for(let i=0;i<x.length;i++)write(y,(i+d)%x.length,read(x,i,m),m);return y}
 function add(x,y,m){let z=new Uint8Array(x.length);for(let i=0;i<x.length;i++)write(z,i,xor(read(x,i,m),read(y,i,m),m),m);return z}
 function iszero(x,m){tick(m,"zero_test");for(let i=0;i<x.length;i++)if(read(x,i,m))return false;return true}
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
 const controls=["zero","ones","bit0","bitLast","alternating01",...[0,1,2,3,N/2,N-1].map(v=>"poly"+v),...Array.from({length:16},(_,i)=>"seed"+(i+1))];
 function acquire(label,m){let x=new Uint8Array(N),s=label.startsWith("seed")?Number(label.slice(4))>>>0:0;for(let i=0;i<N;i++){let b=0;if(label==="ones")b=1;else if(label==="bit0"||label.startsWith("poly"))b=+(i===0);else if(label==="bitLast")b=+(i===N-1);else if(label==="alternating01")b=i%2;else if(label.startsWith("seed")){for(const [d,right] of [[13,false],[17,true],[5,false]]){tick(m,"word_shift");tick(m,"word_xor");s=(s^(right?s>>>d:s<<d))>>>0;}tick(m,"integer_bit_extract");b=s&1;}write(x,i,b,m)}if(label.startsWith("poly"))x=evolution(x,Number(label.slice(4)),m);return x}
 try{for(let a of [1,2,3,5,16,32]){
 let start=used,agg={A:{},B:{},C:{}},wins={A:0,B:0,C:0},seen={},count=0;
 for(let j=0;j<controls.length;j++){
 let label=controls[j],acquisition=meter(),o=meter(),verification=meter(),costs={},heights={};current={N,a,j,label,acquisition,oracle:o,verification,costs,heights,started:used};
 let x=acquire(label,acquisition),key=id(x,acquisition);current.key=key;current.duplicateOf=seen[key]??null;if(!(key in seen))seen[key]=label;
 let h=oracleH(x,a,o),ex=oracleE(x,a,o),sx=shift(x,1,o),expected=output(x,h%2,o);current.h=h;
 for(let [name,f] of [["A",A],["B",B],["C",C]]){
 let m=meter();costs[name]=m;let v=f(x,a,m),p=v%2,y=output(x,p,m);heights[name]=v;
 if(v!==h||!equal(y,expected,verification))throw Error("height/output discrepancy "+a+","+j+","+name);
 let pe=f(ex,a,verification)%2,ps=f(sx,a,verification)%2;
 let lhs=add(output(ex,pe,verification),oracleE(y,a,verification),verification);
 if(!equal(lhs,ex,verification)||!equal(output(sx,ps,verification),shift(y,1,verification),verification))throw Error("certificate discrepancy "+a+","+j+","+name);
 merge(agg[name],m);
 }
 let min=Math.min(...Object.values(costs).map(sum));for(let k in costs)if(sum(costs[k])===min)wins[k]++;
 current.charged=used-current.started;rows.push(current);current=null;count++;
 }
 groups.push({N,a,rows:count,onePass:Object.fromEntries(Object.keys(agg).map(k=>[k,sum(agg[k])])),perRoute:agg,winsIncludingTies:wins,charged:used-start});
 }}catch(e){stopped={error:String(e),partial:current,partialCharged:current?used-current.started:0}}
 return {schema:"pulse-pilot-v1",scope:"frozen N=32, controls then seeds; no lookup",cap,used,totals,rows,groups,stopped,nextCursor:stopped?{N,a:current?.a,control:current?.j}:{N:64,a:1,control:0},notes:["A/B/C unchanged from n8, no table for N>8. Seed generator adds explicit word_shift and word_xor units. Acquisition includes polynomial generation and duplicate key; duplicate rows retained. Scalar loop arithmetic, allocation initialization and metadata grouping not separately priced. Every tick precharged, no paid compute."]};
}
console.log(JSON.stringify(pilot(),null,2));
