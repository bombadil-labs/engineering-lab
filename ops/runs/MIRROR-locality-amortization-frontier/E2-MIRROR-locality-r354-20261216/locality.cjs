"use strict";
function run(a,b,name="coupled",n=64,prior=0){
 const cap=10000000;let cost=prior,counts={},cursor={},rows=[],setup={},partial=null,stop="checkpoint";
 const ch=(k,m=1)=>{if(cost+m>cap)throw Error("budget");cost+=m;counts[k]=(counts[k]||0)+m};
 const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
 const delta=(before)=>Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,v-(before[k]||0)]).filter(([k,v])=>v));
 const measure=fn=>{let before={...counts};let value=fn();return {value,counts:delta(before),cost:total(delta(before))}};
 const f=[...a.result,...b.result].find(x=>x.name===name);if(!f)throw Error("fixture");
 const I=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>i===j?{"0":1}:{}));
 const canon=M=>JSON.stringify(M.map(r=>r.map(p=>Object.entries(p).sort((a,b)=>+a[0]-+b[0]))));
 const mul=(A,B)=>{let C=Array.from({length:3},()=>Array.from({length:3},()=>({})));for(let i=0;i<3;i++)for(let k=0;k<3;k++)for(let j=0;j<3;j++)for(const [p,u] of Object.entries(A[i][k]))for(const [q,v] of Object.entries(B[k][j])){ch("laurent_exponent_add");let e=+p+ +q;ch("laurent_read");let old=C[i][j][e]||0;ch("laurent_field_mul");let uv=u*v%5;ch("laurent_field_add");let w=(old+uv)%5;ch("laurent_zero_test");ch("laurent_write_or_delete");if(w)C[i][j][e]=w;else delete C[i][j][e]}return C};
 const equalM=(A,B)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++){for(const k of new Set([...Object.keys(A[i][j]),...Object.keys(B[i][j])])){ch("laurent_equal");if((A[i][j][k]||0)!==(B[i][j][k]||0))throw Error("Laurent guard mismatch")}}};
 const stencil=M=>{let weight=0,radius=0;const s=M.map(row=>row.flatMap((p,j)=>Object.entries(p).map(([k,c])=>{ch("coefficient_setup");ch("radius_inspect");weight++;radius=Math.max(radius,Math.abs(+k));return [j,+k,c]})));return {s,weight,radius}};
 const compile=arm=>{equalM(mul(f.F,f.Fi),I);equalM(mul(f.Fi,f.F),I);if(arm.H){equalM(mul(arm.H,arm.Hi),I);equalM(mul(arm.Hi,arm.H),I);equalM(mul(arm.H,f.F),mul(f.Fi,arm.H));if(arm.modes.some(x=>x.startsWith("strong")))equalM(mul(arm.H,arm.H),I)}const matrices=arm.H?[arm.Hi,f.F,arm.H]:[f.Fi];const st=matrices.map(stencil);const radius=Math.max(...st.map(s=>s.radius));let eligibility={};for(const r of [1,2,5,17,"unrestricted"]){ch("eligibility_test");let ok=r==="unrestricted"||radius<=r;eligibility[r]={inverse_capable:ok,forward_distinct:ok&&!!arm.H,forward_same:ok&&arm.modes.some(x=>x.startsWith("strong"))}}return {st,radius,eligibility}};
 const apply=(M,x)=>{let y=new Uint8Array(3*n);for(let i=0;i<3;i++)for(let s=0;s<n;s++){let v=0;for(const [j,k,c] of M.s[i]){ch("wrap");let ix=(s-k)%n;if(ix<0)ix+=n;ch("read");let w=x[j*n+ix];ch("field_mul");let prod=c*w%5;ch("field_add");v=(v+prod)%5}ch("write");y[i*n+s]=v}return y};
 const evolve=(M,x,t)=>{for(let i=0;i<t;i++)x=apply(M,x);return x};
 const eq=(x,y)=>{for(let i=0;i<x.length;i++){ch("equality");if(x[i]!==y[i])throw Error("cyclic mismatch "+i)}};
 const initial=kind=>{let x=new Uint8Array(3*n),u=1;for(let i=0;i<x.length;i++){let v=0;if(kind==="hot0")v=i===0?1:0;else if(kind==="seed1"){ch("rng_shift_xor",6);u=(u^(u<<13))>>>0;u=(u^(u>>>17))>>>0;u=(u^(u<<5))>>>0;ch("rng_mod");v=u%5}ch("input_write");x[i]=v}return x};
 const arms=[{label:"direct",modes:["direct"]}];for(const mode of ["weak","strong"]){const m=f[mode];if(!m?.first)continue;let options=[["first",m.first]];if(m.bounded.selected.Hcost.weight<m.first.Hcost.weight)options.push(["effective",m.bounded.selected]);else options[0][0]="first/effective";for(const [l,w] of options){let label=mode+"-"+l;const h=arms.find(a=>a.H&&canon(a.H)===canon(w.H)&&canon(a.Hi)===canon(w.Hi));if(h)h.modes.push(label);else arms.push({label,modes:[label],H:w.H,Hi:w.Hi})}}
 const runArm=(arm,c,x,t)=>arm.H?apply(c.st[2],evolve(c.st[1],apply(c.st[0],x),t)):evolve(c.st[0],x,t);
 try{
 cursor={name,n,phase:"setup"};
 const oracle=measure(()=>{equalM(mul(f.F,f.Fi),I);equalM(mul(f.Fi,f.F),I);return {F:stencil(f.F),Fi:stencil(f.Fi)}});setup.oracle={cost:oracle.cost,counts:oracle.counts};for(const arm of arms){cursor.arm=arm.label;const c=measure(()=>compile(arm));arm.warm=c.value;setup[arm.label]={modes:arm.modes,cost:c.cost,counts:c.counts,radius:c.value.radius,eligibility:c.value.eligibility,weights:c.value.st.map(s=>s.weight)}}
 for(const t of [1,13,14,17,18,20,32])for(const kind of ["zero","hot0","seed1"]){
 cursor={name,n,t,kind,phase:"input"};const before={...counts};partial={t,kind,arms:{}};const x=measure(()=>initial(kind));partial.input=x.cost;
 cursor.phase="oracle";const y=measure(()=>evolve(oracle.value.Fi,x.value,t));partial.oracle=y.cost;
 cursor.phase="roundtrip";partial.roundtrip=measure(()=>{const z=evolve(oracle.value.F,y.value,t);eq(z,x.value)}).cost;
 for(const arm of arms){cursor.phase=arm.label+" warm";const warm=measure(()=>runArm(arm,arm.warm,x.value,t));const pred=n*(arm.H? t*(4*arm.warm.st[1].weight+3)+4*(arm.warm.st[0].weight+arm.warm.st[2].weight)+6:t*(4*arm.warm.st[0].weight+3));if(warm.cost!==pred)throw Error("cost model mismatch");let check=measure(()=>eq(warm.value,y.value)).cost;
 cursor.phase=arm.label+" cold setup";const cold=measure(()=>compile(arm));cursor.phase=arm.label+" cold execution";const c=measure(()=>runArm(arm,cold.value,x.value,t));if(c.cost!==pred)throw Error("cold model mismatch");check+=measure(()=>eq(c.value,y.value)).cost;partial.arms[arm.label]={warm_execution:warm.cost,cold_setup:cold.cost,cold_execution:c.cost,comparison:check,predicted:pred}}
 partial.counts=delta(before);partial.charged=total(partial.counts);rows.push(partial);partial=null;
 }
 cursor={name,n,phase:"fixture-complete",next:name==="coupled"?"elementary-k1":null};
 }catch(e){stop=String(e.message)}
 return {schema:"mirror-locality-checkpoint-v1",name,n,prior,charged:cost,cap,stop,cursor,setup,rows,partial,counts,storage:{max_state_entries:3*n,coefficient_entries_by_arm:Object.fromEntries(arms.filter(a=>a.warm).map(a=>[a.label,a.warm.st.reduce((s,x)=>s+x.weight,0)])),payload_limit_bytes:134217728,measured_rss:false},imported_discovery:{fixture_charge:f.charged,original_cumulative:b.charged,charged_here:false},limitations:"Named logical operations, not physical runtime; actual cold and warm execution duplicated intentionally. Per-application declared radius screened without folding. Shared oracle, verification and input separate. No discovery rerun; no independent review."}
}
const fs=require("fs");console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],"utf8")),JSON.parse(fs.readFileSync(process.argv[3],"utf8")),process.argv[4]||"coupled",Number(process.argv[5]||64),Number(process.argv[6]||0)),null,2));
