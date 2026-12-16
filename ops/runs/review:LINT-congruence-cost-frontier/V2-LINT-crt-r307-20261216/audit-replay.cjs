// Replay helper for the exact target artifact checkout bb9015de790f8afc0b2432d8dfea426365ccede2.
// Node usage: node audit-replay.cjs /path/to/target/ops/runs/LINT-congruence-cost-frontier/E1-LINT-crt-r285-20261216
// V2 executed the equivalent Function replay in connector V8, not Node.
// Inspect the pinned target sources before executing; no network or external services required.
const fs=require("node:fs"), path=require("node:path"), assert=require("node:assert/strict");
const root=process.argv[2];
const names=["crt-prefix5-corrected.js","crt-sample5-29.js","crt-sample30-49.js","crt-sample50-74.js","crt-sample75-99.js","crt-cold-controls.js"];
const load=n=>fs.readFileSync(path.join(root,n),"utf8");
const runs=names.map(n=>Function(load(n).replace(/console\.log\(JSON\.stringify\(experiment\(\),null,2\)\);\s*$/,"return experiment();"))());
const sample=runs.slice(0,5).flatMap(x=>x.rows), cold=runs[5], kinds=runs[0].kinds;
const weights={unit:kinds.map(()=>1),arithmetic:kinds.map((_,i)=>i<6?1:0),access:kinds.map((_,i)=>i===7||i===8?1:0)};
const cost=(obj,tag,w)=>Object.entries(obj).reduce((s,[k,v])=>s+(k.startsWith(tag+"_")?v.reduce((a,b,i)=>a+b*w[i],0):0),0);
const expected=JSON.parse(load("crt-all100-aggregate.json"));
const metrics={};for(const [name,w] of Object.entries(weights)){const rows=[];for(let p=1;p<=49;p++){const a={p,C:0,D:0,E:0,CD:0,CE:0};for(const r of sample){const c={};for(const tag of ["C","D","E"]){c[tag]=cost(r.setup,tag,w)+r.queries.slice(0,p).reduce((s,q)=>s+cost(q.cost,tag,w),0);a[tag]+=c[tag]}a.CD+=Number(c.C<c.D);a.CE+=Number(c.C<c.E)}rows.push(a);assert.deepEqual(a,expected.aggregate[name].rows[p-1])}metrics[name]={firstCD:rows.find(x=>x.C<x.D)?.p,firstCE:rows.find(x=>x.C<x.E)?.p,p49:rows[48]}}
assert.deepEqual(cold,JSON.parse(load("crt-cold-controls-results.json")));
console.log(JSON.stringify({runs:runs.map(x=>({rows:x.rows.length,positives:x.rows.reduce((s,r)=>s+r.positive,0),total:x.total,maxBits:x.maxBits})),unique:new Set(sample.map(r=>r.index)).size,duplicate:sample.filter((r,i)=>sample.findIndex(q=>q.index===r.index)!==i).map(r=>r.index),metrics,charges:runs.reduce((s,r)=>s+r.total,0),cold:cold.rows.map(r=>({id:r.index,...Object.fromEntries(["C","D","E"].map(t=>[t,cost(r.setup,t,weights.unit)+cost(r.queries[0].cost,t,weights.unit)]))}))},null,2));
