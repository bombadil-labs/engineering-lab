function run(){
const N=1024, E=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)E.push([i,j]);
function deleted(g,d){return d===0?g:g&~(1<<(d-1))}
function bfs(g){let adj=Array(5).fill(0);for(let k=0;k<10;k++)if(g>>k&1){let [a,b]=E[k];adj[a]|=1<<b;adj[b]|=1<<a}
let seen=1,front=1;while(front){let next=0;for(let i=0;i<5;i++)if(front>>i&1)next|=adj[i];front=next&~seen;seen|=front}return (seen>>4)&1}
function partition(g){let p=[0,1,2,3,4];for(let k=0;k<10;k++)if(g>>k&1){let [a,b]=E[k],x=p[a],y=p[b];if(x!==y){let lo=Math.min(x,y),hi=Math.max(x,y);p=p.map(v=>v===hi?lo:v)}}return p.join('')}
const sat=p=>p[0]===p[4]?'00000':p;
const Q=[],P=[],S=[];let oracleChecks=0;
for(let g=0;g<N;g++){let q=0, ps=[],ss=[];for(let d=0;d<=10;d++){let h=deleted(g,d),b=bfs(h),p=partition(h);if(b!==Number(p[0]===p[4]))throw Error('oracle mismatch');oracleChecks++;q|=b<<d;ps.push(p);ss.push(sat(p))}Q.push(q);P.push(ps[0]);S.push(ss)}
const signatures=[[],[]];let unionPairs=0,baseLookups=0;
for(let g=0;g<N;g++){let a=[],b=[];for(let h=0;h<N;h++){let v=Q[g|h];a.push(v&1);b.push(v);unionPairs++;baseLookups+=11}signatures[0].push(String.fromCharCode(...a));signatures[1].push(String.fromCharCode(...b))}
const reps={raw:Array.from({length:N},(_,g)=>g),currentQ0:Q.map(q=>q&1),currentQ1:Q,partition:P,saturated:S.map(s=>s[0]),deletionVector:S.map(s=>s.join('|'))};
const sizes={};for(let [k,v] of Object.entries(reps))sizes[k]=new Set(v).size;
const compare=(v,s)=>{let m=new Map(),rev=new Map(),collision=null,split=null;for(let g=0;g<N;g++){let r=v[g],z=s[g];if(m.has(r)){let j=m.get(r);if(s[j]!==z&&!collision){let h=0;while(z.charCodeAt(h)===s[j].charCodeAt(h))h++;let x=s[j].charCodeAt(h),y=z.charCodeAt(h),d=0;while(((x^y)>>d&1)===0)d++;collision={G:j,Gprime:g,H:h,selector:d,answerG:(x>>d)&1,answerGprime:(y>>d)&1,sharedRepresentation:r}}}else m.set(r,g);
if(rev.has(z)){let j=rev.get(z);if(v[j]!==r&&!split)split={G:j,Gprime:g,representations:[v[j],r]}}else rev.set(z,g)}
return {adequate:!collision,exactMinimalFibers:!collision&&!split,collision,split}}
const tables=signatures.map(s=>Object.fromEntries(Object.entries(reps).map(([k,v])=>[k,compare(v,s)])));
const classCounts=signatures.map(s=>new Set(s).size);
// Independently check join on every graph pair for Q0 partition and saturated partition,
// via partition equivalence closure using union of clique masks. This stays below ceiling.
const clique=new Map();for(let p of new Set(P)){let mask=0;for(let k=0;k<10;k++){let [a,b]=E[k];if(p[a]===p[b])mask|=1<<k}clique.set(p,mask)}
let joinChecks=0;for(let g=0;g<N;g++)for(let h=0;h<N;h++){let p=partition(clique.get(P[g])|clique.get(P[h]));if(p!==P[g|h])throw Error('partition join');joinChecks++;let a=S[g][0],b=S[h][0],j=a==='00000'||b==='00000'?'00000':sat(partition(clique.get(a)|clique.get(b)));if(j!==S[g|h][0])throw Error('saturated join');joinChecks++}
return {edges:E,selectors:['none',...E.map(e=>e.join('-'))],graphs:N,unionPairs,baseLookups,oracleChecks,joinChecks,representationSignatureChecks:2*Object.keys(reps).length*N,reachableStates:sizes,classCounts,idealBits:classCounts.map(n=>Math.ceil(Math.log2(n))),tables,scope:'Five labeled vertices, exact union, no-delete or one global named edge removal. Exact UTF-16 code-unit signatures, no hash-only equality.'}
}
if(typeof module!=='undefined')module.exports=run;
if(typeof require!=='undefined'&&require.main===module)console.log(JSON.stringify(run(),null,2));
