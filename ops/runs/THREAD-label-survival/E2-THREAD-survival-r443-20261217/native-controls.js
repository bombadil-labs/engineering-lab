const run=function(){
let used=10000,limit=1e7,rows=[],controls=[],oracleCost=0; // conservative reserve for aborted first attempt
const assert=(b,s)=>{if(!b)throw Error(s)}, parity=x=>{let r=0;while(x){r^=1;x&=x-1}return r}, meter=()=>{let c={};return {c,add(k,n=1){if(used+n>limit)throw Error("ceiling");used+=n;c[k]=(c[k]||0)+n}}};
const fs=[11,21,38,56],u=448,fixtures=[];
for(let circle of [false,true])for(let future of [2,3])fixtures.push({id:`native-${circle?"circle":"K4"}-${future}`,n:circle?9:6,initial:[0,1],edits:[[0,0],[1,future]],labels:circle?[38,u,u^38]:[38]});
function oracle(f){let m=meter(),seen=new Set(f.initial),active=new Set(f.initial),out=[];
for(let t=0;t<=f.edits.length;t++){if(t){let [add,i]=f.edits[t-1];m.add("event");assert(active.has(i)!==!!add,"illegal edit");if(add){active.add(i);seen.add(i)}else active.delete(i)}
let ids=[...seen],span=new Set(),dual=[];
for(let mask=0;mask<2**ids.length;mask++){let v=0;for(let j=0;j<ids.length;j++){m.add("bit_visit");if(mask&(1<<j)){m.add("xor");v^=fs[ids[j]]}}span.add(v)}
for(let L=0;L<2**f.n;L++){let good=true;for(let i of ids){m.add("and_parity",2);if(parity(L&fs[i])){good=false;break}}if(good)dual.push(L)}
let answers=f.labels.map(z=>{m.add("label_read");let b=!span.has(z),sep=false;for(let L of dual){m.add("and_parity",2);if(parity(L&z)){sep=true;break}}assert(b===sep,"oracle mismatch");return b});out.push({answers,seen:ids,active:[...active],rank:Math.log2(span.size)})}oracleCost+=Object.values(m.c).reduce((a,b)=>a+b,0);return out}
function trial(f,arm,cert,mode,expected){
let m=meter(),ch=(k,n)=>m.add(k,n),N=f.n,active=0,log=[],basis=Array(N).fill(null),dual=[],peak=0,outputs=[],checks=0,phase={};
const mark=(name,fn)=>{let before=used,v=fn();phase[name]=(phase[name]||0)+used-before;return v},xor=(a,b)=>{ch("xor");return a^b},dot=(a,b)=>{ch("and_parity",2);return parity(a&b)};
function insert(B,v,id,prov){let mask=prov?1<<id:0;for(let j=N-1;j>=0;j--){ch("pivot_visit");if(!(v&(1<<j)))continue;ch("row_read");if(B[j]){v=xor(v,B[j][0]);if(prov)mask=xor(mask,B[j][1])}else{ch("row_write",prov?2:1);B[j]=[v,mask];return}}}
function rebuild(prov){ch("init_slot",N);let B=Array(N).fill(null);for(let [add,id] of log){ch("event_read");if(add)insert(B,fs[id],id,prov)}return B}
function dualAdd(v){let pivot=-1;for(let j=0;j<dual.length;j++){ch("dual_read");if(dot(dual[j],v)){pivot=j;break}}if(pivot<0)return;let a=dual[pivot];for(let j=0;j<dual.length;j++){if(j===pivot)continue;ch("dual_read");if(dot(dual[j],v)){dual[j]=xor(dual[j],a);ch("dual_write")}}dual.splice(pivot,1);ch("dual_shift",dual.length-pivot)}
function edit(add,id){ch("active_read");assert(Boolean(active&(1<<id))!==Boolean(add),"legality");active=xor(active,1<<id);if(arm.startsWith("A")||arm==="C"&&cert){log.push([add,id]);ch("event_write")}if(add){if(arm==="B")insert(basis,fs[id],id,cert);if(arm==="C")dualAdd(fs[id])}}
function queryB(B,z){let v=z,mask=0;for(let j=N-1;j>=0;j--){ch("pivot_visit");if(!(v&(1<<j)))continue;ch("row_read");if(B[j]){v=xor(v,B[j][0]);if(cert)mask=xor(mask,B[j][1])}}return {survive:!!v,res:v,mask}}
function sepB(B,res){let L=1<<(31-Math.clz32(res));ch("pivot_select");for(let j=0;j<N;j++){ch("row_read");if(B[j]&&dot(B[j][0],L))L=xor(L,1<<j)}return L}
function payload(){let words=1+2*log.length+dual.length;if(arm==="B")words+=N+basis.filter(Boolean).length*(cert?2:1);return words*4}
mark("setup",()=>{if(arm==="B")ch("init_slot",N);if(arm==="C")for(let j=0;j<N;j++){dual.push(1<<j);ch("dual_write")}for(let i of f.initial)edit(1,i)});peak=payload();
for(let t=0;t<=f.edits.length;t++){if(t)mark("edit",()=>edit(...f.edits[t-1]));peak=Math.max(peak,payload());if(mode==="late"&&t!==f.edits.length)continue;
let inds=mode==="all"?f.labels.map((_,i)=>i):[0],shared=null;if(arm==="A-shared")shared=mark("rebuild",()=>rebuild(cert));
for(let i of inds){let z=f.labels[i];ch("label_read");let B=arm==="B"?basis:shared,r,proof=null;if(arm==="A-per-label")B=mark("rebuild",()=>rebuild(cert));
if(arm==="C"){r=mark("query",()=>{for(let L of dual){ch("dual_read");if(dot(L,z))return {survive:true,L}}return {survive:false}});if(cert)proof=mark("witness",()=>r.survive?r.L:queryB(rebuild(true),z).mask)}
else{r=mark("query",()=>queryB(B,z));if(cert)proof=mark("witness",()=>r.survive?sepB(B,r.res):r.mask)}
assert(r.survive===expected[t].answers[i],"Boolean mismatch");
if(cert){mark("verification",()=>{let seen=expected[t].seen;if(r.survive){for(let j of seen)assert(!dot(proof,fs[j]),"bad dual");assert(dot(proof,z),"bad norm")}else{let v=0;for(let j=0;j<fs.length;j++){ch("face_id_visit");if(proof&(1<<j)){assert(seen.includes(j),"unseen");v=xor(v,fs[j])}}assert(v===z,"bad primal")}});checks++}
ch("output_write",cert?2:1);outputs.push([t,i,r.survive,proof])}}
return {fixture:f.id,arm,cert,mode,counts:m.c,phase,units:Object.values(m.c).reduce((a,b)=>a+b,0),peakRetainedPayloadBytes:peak,checks,outputs}}
for(let f of fixtures){let expected=oracle(f);controls.push({id:f.id,expected});for(let mode of ["single","all","late"])for(let cert of [false,true])for(let arm of ["A-per-label","A-shared","B","C"])rows.push(trial(f,arm,cert,mode,expected))}
let cm=meter();function span(ids){let s=new Set([0]);for(let i of ids)for(let x of [...s]){cm.add("xor");s.add(x^fs[i])}return s}
let a=span([]),b=span([0]),c=span([1]),collisions=[{summary:"active empty/current rank zero",histories:[[],[0]],label:fs[0],answers:[!a.has(fs[0]),!b.has(fs[0])]},{summary:"active empty/historical rank one",histories:[[0],[1]],label:fs[0],answers:[!b.has(fs[0]),!c.has(fs[0])]}];for(let x of collisions)assert(x.answers[0]!==x.answers[1],"no collision");
return {fixtures,controls,rows,collisions,collisionUnits:Object.values(cm.c).reduce((a,b)=>a+b,0),oracleCost,failedAttemptReserve:10000,used,limit}};
console.log(JSON.stringify(run(),null,2));
