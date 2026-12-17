function audit(a,b,ledgers){
const failures=[],checks={setup:0,eligibility:0,rows:0,arms:0,totals:0}, summaries=[];
const assert=(ok,label)=>{if(!ok)failures.push(label)};
const sum=x=>Object.values(x).reduce((a,b)=>a+b,0);
const add=(a,b)=>{for(const [k,v] of Object.entries(b))a[k]=(a[k]||0)+v;return a};
const eq=(a,b,label)=>{for(const k of new Set([...Object.keys(a),...Object.keys(b)]))assert((a[k]||0)===(b[k]||0),label+" "+k)};
const weight=M=>M.flat().reduce((n,p)=>n+Object.keys(p).length,0);
const radius=M=>Math.max(0,...M.flat().flatMap(p=>Object.keys(p).map(k=>Math.abs(+k))));
const ident=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>i===j?{"0":1}:{}));
const canon=M=>JSON.stringify(M.map(r=>r.map(p=>Object.entries(p).sort((a,b)=>+a[0]-+b[0]))));
const mul=(A,B,c)=>{let C=Array.from({length:3},()=>Array.from({length:3},()=>({}))),n=0;
for(let i=0;i<3;i++)for(let j=0;j<3;j++){let vals=new Map();for(let k=0;k<3;k++)for(const [u,x] of Object.entries(A[i][k]))for(const [v,y] of Object.entries(B[k][j])){let e=+u+ +v;vals.set(e,(vals.get(e)||0)+x*y);n++}for(const [e,v] of vals)if(v%5)C[i][j][e]=v%5}
for(const k of ["laurent_exponent_add","laurent_read","laurent_field_mul","laurent_field_add","laurent_zero_test","laurent_write_or_delete"])c[k]=(c[k]||0)+n;return C};
const checkM=(A,B,c,label)=>{let n=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)n+=new Set([...Object.keys(A[i][j]),...Object.keys(B[i][j])]).size;c.laurent_equal=(c.laurent_equal||0)+n;assert(canon(A)===canon(B),label)};
const execCounts=(weights,n,t)=>{let times=weights.length===1?[t]:[1,t,1];let contrib=weights.reduce((x,w,i)=>x+w*times[i]*n,0);return {wrap:contrib,read:contrib,field_mul:contrib,field_add:contrib,write:3*n*sum(times)}};
for(const l of ledgers){const f=[...a.result,...b.result].find(x=>x.name===l.name),n=l.n;
const candidates=[{label:"direct",modes:["direct"],matrices:[f.Fi]}];for(const mode of ["weak","strong"]){const m=f[mode];if(!m?.first)continue;let opts=m.bounded.selected.Hcost.weight<m.first.Hcost.weight?[["first",m.first],["effective",m.bounded.selected]]:[["first/effective",m.first]];for(const [name,w] of opts){let label=mode+"-"+name;let old=candidates.find(x=>x.H&&canon(x.H)===canon(w.H)&&canon(x.Hi)===canon(w.Hi));if(old)old.modes.push(label);else candidates.push({label,modes:[label],H:w.H,Hi:w.Hi,matrices:[w.Hi,f.F,w.H]})}}
const setup={};for(const arm of [{label:"oracle",matrices:[f.F,f.Fi]},...candidates]){let c={};checkM(mul(f.F,f.Fi,c),ident,c,"inverse");checkM(mul(f.Fi,f.F,c),ident,c,"inverse");if(arm.H){checkM(mul(arm.H,arm.Hi,c),ident,c,"H inverse");checkM(mul(arm.Hi,arm.H,c),ident,c,"H inverse");checkM(mul(arm.H,f.F,c),mul(f.Fi,arm.H,c),c,"reversal");if(arm.modes.some(x=>x.startsWith("strong")))checkM(mul(arm.H,arm.H,c),ident,c,"involution")}
const weights=arm.matrices.map(weight);c.coefficient_setup=sum(weights);c.radius_inspect=sum(weights);if(arm.label!=="oracle")c.eligibility_test=5;
setup[arm.label]=c;let rec=l.setup[arm.label];eq(c,rec.counts,l.name+" setup "+arm.label);assert(sum(c)===rec.cost,"setup cost");checks.setup++;
if(arm.label!=="oracle"){assert(JSON.stringify(weights)===JSON.stringify(rec.weights),"weight");let R=Math.max(...arm.matrices.map(radius));assert(R===rec.radius,"radius");assert(JSON.stringify(arm.modes)===JSON.stringify(rec.modes),"aliases");
for(const cap of [1,2,5,17,"unrestricted"]){let ok=cap==="unrestricted"||R<=cap,expected={inverse_capable:ok,forward_distinct:ok&&!!arm.H,forward_same:ok&&arm.modes.some(x=>x.startsWith("strong"))};eq(expected,rec.eligibility[cap],"eligibility");checks.eligibility++}}}
let overall={};for(const c of Object.values(setup))add(overall,c);let setupCost=sum(overall),complete=0;
const expectedOrder=[1,13,14,17,18,20,32].flatMap(t=>["zero","hot0","seed1"].map(kind=>({t,kind})));
function modelRow(row,partial=false){let c={input_write:3*n},t=row.t;if(row.kind==="seed1"){c.rng_shift_xor=18*n;c.rng_mod=3*n}
assert(row.input===sum(c),"input");let x=execCounts([weight(f.Fi)],n,t);assert(row.oracle===sum(x),"oracle");add(c,x);x=execCounts([weight(f.F)],n,t);x.equality=3*n;assert(row.roundtrip===sum(x),"roundtrip");add(c,x);
for(const arm of candidates){let rec=row.arms[arm.label];if(!rec){assert(partial,"missing complete arm");break}let ec=execCounts(arm.matrices.map(weight),n,t);assert(rec.warm_execution===sum(ec)&&rec.cold_execution===sum(ec)&&rec.predicted===sum(ec),"execution "+arm.label);assert(rec.cold_setup===sum(setup[arm.label]),"cold setup");assert(rec.comparison===6*n,"comparison");add(c,ec);add(c,ec);add(c,setup[arm.label]);add(c,{equality:6*n});checks.arms++}
return c}
for(let i=0;i<l.rows.length;i++){let row=l.rows[i];assert(row.t===expectedOrder[i].t&&row.kind===expectedOrder[i].kind,"order");let c=modelRow(row);eq(c,row.counts,"row "+i);assert(sum(c)===row.charged,"row charged");complete+=sum(c);add(overall,c);checks.rows++}
let residue={},partialCost=0,unfinishedWarm=0;if(l.partial){let i=l.rows.length;assert(l.partial.t===expectedOrder[i].t&&l.partial.kind===expectedOrder[i].kind,"partial order");let c=modelRow(l.partial,true);partialCost=l.charged-l.prior-sum(overall);add(overall,c);for(const [k,v] of Object.entries(l.counts)){let d=v-(overall[k]||0);if(d)residue[k]=d;assert(d>=0,"negative remainder")}unfinishedWarm=sum(residue);let next=candidates.find(x=>!l.partial.arms[x.label]);assert(l.cursor.phase===next.label+" warm","cursor");let limit=execCounts(next.matrices.map(weight),n,l.partial.t);for(const [k,v] of Object.entries(residue))assert(v<=limit[k],"partial primitive upper bound");assert(unfinishedWarm>0&&unfinishedWarm<sum(limit),"partial warm extent");assert(partialCost===sum(c)+unfinishedWarm,"partial charge");add(overall,residue)}
eq(overall,l.counts,"fixture total");assert(sum(overall)===l.charged-l.prior,"total cap");checks.totals++;
let economics=l.rows.filter(x=>x.kind==="zero").map(x=>({t:x.t,arms:Object.fromEntries(Object.entries(x.arms).map(([k,v])=>[k,{warm:v.warm_execution,cold:v.cold_setup+v.cold_execution}]))}));
summaries.push({name:l.name,completeRows:l.rows.length,setupCost,completeCost:complete,partialCost,unfinishedWarm,residue,total:sum(overall),economics});
}
return {checks,failures,summaries};}
const fs=require('fs'); const [a,b,l,k]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8'))); console.log(JSON.stringify(audit(a,b,[l,k]),null,2));
