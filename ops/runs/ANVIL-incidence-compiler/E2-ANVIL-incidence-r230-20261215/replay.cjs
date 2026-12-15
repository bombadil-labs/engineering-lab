const experiment = function experiment(){
const cap=10000000,counts={},stages={},reports=[];let total=0,phase="init",cursor=null,active=null;
function ch(k,n=1){if(total+n>cap)throw Error("CAP");total+=n;counts[k]=(counts[k]||0)+n;stages[phase]=(stages[phase]||0)+n}
function check(ok,msg){ch("checks");if(!ok)throw Error(msg)}
const bit=i=>1n<<BigInt(i),test=(v,i)=>{ch("bit_tests");return !!(v&bit(i))};
const word=w=>Math.ceil(w/64),xor=(a,b,w)=>{ch("word_xor",word(w));return a^b};
const key=(a,b,n)=>{ch("label_canonicalization");if(n){a=(a%n+n)%n;b=(b%n+n)%n}return a===b?`${a}`:`${Math.min(a,b)},${Math.max(a,b)}`};
const range=(a,b)=>{let z=[];for(let i=a;i<=b;i++){ch("table_writes");z.push(i)}return z};
function run(n,r,mode){
phase="setup_common";cursor={n,r,mode,step:"setup"};
const X=range(-r,r),Y=range(-r-1,r+1),P=[],T=[],idx=new Map(),pidx=new Map();
function add(a,b){const k=key(a,b,n);ch("table_reads");if(!idx.has(k)){ch("table_writes",2);idx.set(k,T.length);T.push(k)}}
for(const a of Y)add(a,a);for(const a of Y)for(const b of Y)if(a<b)add(a,b);
for(const a of X)for(const b of X)if(a<b){ch("table_writes",2);P.push([a,b]);pidx.set(`${a},${b}`,P.length-1)}
const W=T.length,S=P.length,cols=[],edges=[],roots=[],basis=new Map(),truthBasis=new Map();
active={n,r,mode,W,S,groups:{},aliases:[],rank:null,truthRank:null,truthChecks:0,setup:null};reports.push(active);
const report=active;
const st0={...stages};
function idxOf(a,b){const k=key(a,b,n);ch("table_reads");const i=idx.get(k);if(i===undefined)throw Error("label out of support "+k);return i}
phase="A_setup";const parent=range(0,W-1),adj=Array.from({length:W},()=>{ch("table_writes");return []}),nonTree=[];
function find(i){while(true){ch("component_find");const j=parent[i];if(j===i)return i;i=j}}
for(let j=0;j<S;j++){ch("table_reads");const [a,b]=P[j],u=idxOf(a-1,b+1),v=idxOf(a+1,b-1);ch("edge_writes");edges.push([u,v]);let u0=find(u),v0=find(v);if(u0===v0){ch("table_writes");nonTree.push(j)}else{ch("table_writes",3);parent[v0]=u0;adj[u].push([v,j]);adj[v].push([u,j])}}
const comp=new Int32Array(W).fill(-1),prev=new Int32Array(W).fill(-1),pe=new Int32Array(W).fill(-1),order=[];
ch("table_writes",3*W);
const sortLabel=(a,b)=>{ch("label_comparisons");const A=T[a].split(",").map(Number),B=T[b].split(",").map(Number);return A[0]-B[0]||(A[1]??-Infinity)-(B[1]??-Infinity)||0};
for(const root of range(0,W-1).sort(sortLabel)){ch("table_reads");if(comp[root]>=0)continue;const c=roots.length;ch("table_writes",2);roots.push(root);comp[root]=c;const stack=[root];ch("table_writes");while(stack.length){ch("traversal",2);const v=stack.pop();order.push(v);ch("table_reads");for(const [u,j] of adj[v]){ch("edge_reads");ch("table_reads");if(comp[u]<0){ch("table_writes",4);comp[u]=c;prev[u]=v;pe[u]=j;stack.push(u)}}}}
report.rank=W-roots.length;
phase="B_setup";
for(const [a,b] of P){let col=0n;for(const i of [-1,1])for(const j of [-1,1])col=xor(col,bit(idxOf(a+i,b+j)),W);for(const i of [-1,1])col=xor(col,bit(idxOf(a+i,b+i)),W);ch("table_writes");cols.push(col)}
function high(v,w){ch("pivot_word_search",word(w));return v.toString(2).length-1}
function insert(B,v,q,w,s){while(v){const h=high(v,w);ch("table_reads");const row=B.get(h);if(!row){ch("table_writes");B.set(h,[v,q]);return}v=xor(v,row[0],w);q=xor(q,row[1],s)}}
for(let j=0;j<S;j++){ch("table_reads");insert(basis,cols[j],bit(j),W,S)}
check(basis.size===report.rank,"rank");
for(let j=0;j<S;j++){ch("table_reads",2);const [u,v]=edges[j];check(cols[j]===xor(bit(u),bit(v),W),"edge expansion")}
phase="ring_truth";
if(n){
const M=1<<n;function get(x,i){ch("truth_bit_reads");return (x>>((i%n+n)%n))&1}
function product(x,a,b){return get(x,a)&get(x,b)}
for(let j=0;j<S;j++){ch("table_reads");const [a,b]=P[j];let tv=0n;for(let x=0;x<M;x++){let ex=0;for(let i=0;i<n;i++){ch("truth_evolve");ex|=(get(x,i-1)^get(x,i+1))<<i}
ch("truth_evaluations");const got=product(ex,a,b)^product(x,a-1,b-1)^product(x,a+1,b+1);let want=0;const [u,v]=edges[j];ch("table_reads",3);for(const k of [T[u],T[v]]){const l=k.split(",").map(Number);want^=product(x,l[0],l[l.length-1])}check(got===want,"truth mismatch");if(got){ch("truth_vector_writes",word(M));tv|=bit(x)}report.truthChecks++}
insert(truthBasis,tv,0n,M,1)}
report.truthRank=truthBasis.size;check(report.truthRank===report.rank,"truth rank")}
function replay(q){let z=0n;for(let j=0;j<S;j++)if(test(q,j)){ch("table_reads");z=xor(z,cols[j],W)}return z}
function graph(t){phase="A_answer";const d=new Uint8Array(W),parity=new Uint8Array(roots.length);ch("table_writes",W+roots.length);
for(let i=0;i<W;i++)if(test(t,i)){ch("table_reads",2);ch("parity_xor");ch("table_writes",2);d[i]=1;parity[comp[i]]^=1}
let bad=-1;for(let i=0;i<roots.length;i++){ch("table_reads");if(parity[i]){bad=i;break}}
if(bad>=0)return{ok:false,bad};phase="A_witness";let q=0n;for(let k=order.length-1;k>=0;k--){ch("traversal");const v=order[k];ch("table_reads",2);if(prev[v]>=0&&d[v]){ch("table_reads",2);q=xor(q,bit(pe[v]),S);ch("parity_xor");ch("table_writes");d[prev[v]]^=1}}return{ok:true,q}}
function elim(t){let v=t,q=0n;for(let h=W-1;h>=0;h--){phase="B_answer";ch("pivot_checks");ch("table_reads");const row=basis.get(h);if(row&&test(v,h)){v=xor(v,row[0],W);phase="B_witness";q=xor(q,row[1],S)}}return{ok:v===0n,q,v}}
function peel(t){phase="C_answer";const R=new Set();let q=0n;for(let i=0;i<W;i++)if(test(t,i)){ch("table_writes");R.add(i)}while(true){let best=-1,m=2;for(const i of R){ch("scan_inspections");ch("table_reads");const k=T[i].split(",").map(Number);ch("label_comparisons");const d=k.length===2?k[1]-k[0]:0;if(d>m){m=d;best=i}}if(best<0)break;ch("table_reads");const [a,b]=T[best].split(",").map(Number);ch("table_reads");const j=pidx.get(`${a+1},${b-1}`);check(j!==undefined,"peel source");phase="C_witness";q=xor(q,bit(j),S);phase="C_answer";ch("table_reads");const inner=edges[j][1];ch("table_writes");R.delete(best);ch("table_reads");ch("table_writes");if(R.has(inner))R.delete(inner);else R.add(inner)}
let v=0n;for(const i of R){ch("table_reads");v=xor(v,bit(i),W)}return{ok:v===0n,q,v}}
function fixture(kind,label,t){cursor={n,r,mode,step:"fixture",kind,label};const before={...stages},a=graph(t),b=elim(t),c=n?null:peel(t);phase="verification";check(a.ok===b.ok&&(!c||c.ok===a.ok),"decision");check(xor(replay(b.q),b.v,W)===t,"B replay");if(c)check(xor(replay(c.q),c.v,W)===t,"C replay");
if(a.ok){check(replay(a.q)===t,"A replay");if(!n)check(a.q===b.q&&a.q===c.q,"unique witness")}else{let parity=0;for(let i=0;i<W;i++){ch("table_reads");if(comp[i]===a.bad&&test(t,i)){ch("parity_xor");parity^=1}}check(parity===1,"negative target");for(let j=0;j<S;j++){ch("table_reads");const [u,v]=edges[j];ch("table_reads",2);check((comp[u]===a.bad)===(comp[v]===a.bad),"negative column")}}
phase="ledger";ch("ledger_writes");const g=report.groups[kind]??={completed:0,accepted:0,cost:{},first:label,last:label};g.completed++;g.accepted+=+a.ok;g.last=label;for(const [k,v] of Object.entries(stages)){if(k==="ledger")continue;const d=v-(before[k]||0);if(d)g.cost[k]=(g.cost[k]||0)+d}
}
phase="alias_verification";for(const j of nonTree){if(report.aliases.length>=2)break;ch("table_reads");const a=graph(cols[j]);phase="alias_verification";check(a.ok,"non-tree image");const q=xor(a.q,bit(j),S);check(q!==0n&&replay(q)===0n,"kernel witness");ch("table_writes");report.aliases.push({sourceIndex:j,sourcePair:P[j],kernelMask:q.toString(16),zeroColumn:cols[j]===0n})}
report.nullity=S-report.rank;report.setup=Object.fromEntries(Object.entries(stages).map(([k,v])=>[k,v-(st0[k]||0)]).filter(([k,v])=>v));
phase="generation";
if(n){for(let i=0;i<W;i++){phase="generation";ch("target_generation");fixture("single",i,bit(i));for(let j=i+1;j<W;j++){phase="generation";ch("target_generation");fixture("double",[i,j],bit(i)|bit(j))}}
for(let q=0;q<(1<<S);q++){phase="generation";ch("target_generation");const t=replay(BigInt(q));fixture("source_mask",q,t)}}
else{phase="generation";const dense=replay((1n<<BigInt(S))-1n);
if(mode==="missing-first"){for(let i=602;i<=629;i++){phase="generation";fixture("dense_perturb_omitted",i,xor(dense,bit(i),W))}}
else{for(let i=0;i<W;i++){phase="generation";ch("target_generation");fixture("single",i,bit(i))}
const sizes=[1,2,4,8,16,32].filter(x=>x<=S);for(const k of [sizes[0],sizes[sizes.length-1]]){phase="generation";const prefix=(1n<<BigInt(k))-1n;let spaced=0n;for(let j=0;j<k;j++){ch("target_generation");spaced|=bit(Math.floor(j*S/k))}fixture("prefix",k,replay(prefix));phase="generation";fixture("spaced",k,replay(spaced))}
fixture("dense","image",dense);for(let i=0;i<16;i++){phase="generation";fixture("dense_perturb",i,xor(dense,bit(i),W))}}}
report.finished=true;
}
let stop=null;try{for(const n of [3,4,5,6,8,9])for(const r of [1,2])run(n,r,"ring");run(null,16,"missing-first");for(const r of [4,8,16])run(null,r,"full")}catch(e){stop={reason:e.message,cursor,phase,total};}
return{cap,total,counts,stages,reports,stop,logicalPayloadBound:"At most 100 logical arrays/maps/ledgers each <=1024 entries with <=1024 bytes per entry (100 MiB conservative logical bound); excludes interpreter/object overhead; no per-fixture retained arrays. Actual coefficient words <=10 target, <=9 source, truth <=8. Completed configuration summaries only.",ordering:"Ring n ascending then r=1,2; singles with interleaved doubles then source masks. Omitted r16 perturbations 602..629 first; other full-shift rows r4,8,16. Costs logical wrapped charges, not elapsed time. Answer and witness costs separated on shared elimination path, not independently timed."}
};
console.log(JSON.stringify(experiment(),null,2));
