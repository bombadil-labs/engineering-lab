function run(){
const pc=Array.from({length:64},(_,x)=>x.toString(2).replace(/0/g,"").length), C=Array.from({length:32},(_,i)=>i).filter(i=>pc[i]===2),A=Array.from({length:32},(_,i)=>i).filter(i=>pc[i]>=1&&pc[i]<=2);
const sort=p=>p.slice().sort((a,b)=>a-b), key=p=>p.join(","), score=(p,c)=>p.reduce((s,b)=>s+pc[b&c],0), dist=(c,d)=>2-pc[c&d];
function alt(p,c){for(const a of A){let g=0;for(let i=0;i<6;i++)if(pc[p[i]&a]>pc[p[i]&c])g|=1<<i;if(2*pc[g]>=6*pc[a])return {a,g};}return null;}
function coal(p,c){for(let g=1;g<64;g++){const q=Math.floor(pc[g]/3);if(!q)continue;for(const a of A){if(pc[a]>q)continue;let ok=true;for(let i=0;i<6;i++)if((g>>i&1)&&pc[p[i]&a]<=pc[p[i]&c]){ok=false;break}if(ok)return {a,g};}}return null;}
function witnessValid(p,c,w){return w===null||(w.g>0&&pc[w.a]>0&&6*pc[w.a]<=2*pc[w.g]&&p.every((b,i)=>!(w.g>>i&1)||pc[b&w.a]>pc[b&c]));}
function assert(x,m){if(!x)throw Error(JSON.stringify(m));}
const hist=()=>[0,0,0], policy=()=>({valid:0,invalid:0,unavailable:0,churn:hist(),excess:hist(),avoidableAtZero:0});
const cmp=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]-b[i];}return 0;};
function stratum(label,profiles,bits){
const cache=new Map(), edges=new Set(), preKeys=new Set(), witness={}, validated=new Set();
let transitions=0,editPositions=0,preCoreCommitteeCount=0,preNoCore=0,postNoCore=0,checks=0,candidates=0,coalChecks=0;
const dstar=hist(), pstat=Object.fromEntries(["retain","retainElseCore","staticCore","approval","coreApproval","oracle"].map(k=>[k,policy()])), scoreExcess=hist(), tieExcess=hist(), tieSpread=hist(), oracleScoreGap={};
function get(p){const k=key(p);if(cache.has(k))return cache.get(k);const core=C.filter(c=>{checks++;return !alt(p,c)});const val={p,core};cache.set(k,val);return val;}
function validate(p){const k=key(p);if(validated.has(k))return;validated.add(k);for(const c of C){coalChecks++;const a=alt(p,c),b=coal(p,c);assert(!!a===!!b&&witnessValid(p,c,a)&&witnessValid(p,c,b),{label,p,c,a,b});}}
function remember(kind,ord,w){if(!witness[kind]||cmp(ord,witness[kind].order)<0)witness[kind]={order:ord,...w};}
function stat(k,p,c,d,K,ds){const s=pstat[k];if(d===null){s.unavailable++;return;}assert(C.includes(d),{label,k,d});if(!K.includes(d)){s.invalid++;assert(!!alt(p,d),{label,k,p,d});return;}s.valid++;const rr=dist(c,d);assert(ds!==null&&rr>=ds,{label,k,p,c,d,ds});s.churn[rr]++;s.excess[rr-ds]++;if(ds===0&&rr>0)s.avoidableAtZero++;}
for(const raw of profiles){const p=sort(raw);preKeys.add(key(p));const P=get(p).core;preCoreCommitteeCount+=P.length;if(!P.length)preNoCore++;
for(let i=0;i<6;i++)for(let bit=0;bit<bits;bit++){editPositions++;const edited=p.slice();edited[i]^=1<<bit;assert(pc[p[i]^edited[i]]===1,{p,i,bit});const q=sort(edited);edges.add(key(p)+">"+key(q));const K=get(q).core;const scores=Object.fromEntries(C.map(c=>[c,score(q,c)]));const max=Math.max(...C.map(c=>scores[c]));const approval=C.find(c=>scores[c]===max);
const bestScore=K.length?Math.max(...K.map(c=>scores[c])):null;const T=K.filter(c=>scores[c]===bestScore);
for(const c of P){transitions++;candidates+=K.length;const ds=K.length?Math.min(...K.map(d=>dist(c,d))):null;
const choices={retain:c,retainElseCore:K.includes(c)?c:K[0]??null,staticCore:K[0]??null,approval,coreApproval:T[0]??null,oracle:K.find(d=>dist(c,d)===ds)??null};
const ord=[p.reduce((s,b)=>s+pc[b],0),...p,i,bit,c];const payload={p,q,edited,voterIndex:i,bit,c,postCore:K,dstar:ds,choices,blockerForC:alt(q,c),approvalBlocker:alt(q,approval)};
if(ds===null){postNoCore++;remember("no-post-core",ord,payload);}else{dstar[ds]++;assert((ds===0)===K.includes(c),{p,q,c,ds});if(ds>0)remember("forced",ord,payload);if(ds===2)remember("forced-two",ord,payload);
const mn=Math.min(...T.map(d=>dist(c,d))),mx=Math.max(...T.map(d=>dist(c,d))),chosen=dist(c,T[0]);const se=mn-ds,te=chosen-mn;assert(se>=0&&te>=0&&se+te===chosen-ds,{p,q,c,ds,se,te});scoreExcess[se]++;tieExcess[te]++;tieSpread[mx-mn]++;const gap=bestScore-Math.max(...K.filter(d=>dist(c,d)===ds).map(d=>scores[d]));oracleScoreGap[gap]=(oracleScoreGap[gap]||0)+1;Object.assign(payload,{bestScore,T,scoreExcess:se,tieExcess:te,tieSpread:mx-mn,oracleScoreGap:gap});if(se>0)remember("score-priority",ord,payload);if(te>0)remember("tie-induced",ord,payload);if(mx>mn)remember("tie-sensitive",ord,payload);if(ds===0&&Object.values(choices).some(d=>K.includes(d)&&dist(c,d)>0))remember("avoidable-at-zero",ord,payload);}
if(!K.includes(approval))remember("invalid-approval",ord,payload);for(const [k,d] of Object.entries(choices))stat(k,q,c,d,K,ds);
}}}
for(const v of [...cache.values()].slice(0,100))validate(v.p);
for(const w of Object.values(witness)){validate(w.p);validate(w.q);w.coalitionForC=coal(w.q,w.c);w.coalitionForApproval=coal(w.q,w.choices.approval);assert(witnessValid(w.q,w.c,w.coalitionForC)&&witnessValid(w.q,w.choices.approval,w.coalitionForApproval),w);}
assert(transitions===dstar.reduce((a,b)=>a+b,0)+postNoCore,{label,transitions,dstar,postNoCore});
for(const [k,s] of Object.entries(pstat))assert(s.valid+s.invalid+s.unavailable===transitions&&s.churn.reduce((a,b)=>a+b,0)===s.valid&&s.excess.reduce((a,b)=>a+b,0)===s.valid,{label,k,s,transitions});
return {label,profiles:profiles.length,distinctPreProfiles:preKeys.size,distinctDirectedProfileEdges:edges.size,editPositions,preCoreCommitteeCount,preNoCore,transitions,postNoCore,dstar,policies:pstat,scoreExcess,tieExcess,tieSpread,oracleScoreGap,cacheMisses:cache.size,alternativeCommitteeChecks:checks,postCoreCandidateDistances:candidates,dualCheckProfiles:validated.size,dualCheckCommittees:coalChecks,witness};
}
const all=[];function rec(p,min){if(p.length===6){all.push(p);return;}for(let b=min;b<8;b++)rec([...p,b],b);}rec([],0);assert(all.length===1716,"domain");
let seed=0x50a15;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed>>>27;}
const sample=Array.from({length:512},()=>Array.from({length:6},rand));
const named=[["quota-equality",[1,1,1,2,4,8]],["one-below-quota",[1,1,0,2,4,8]],["all-empty",[0,0,0,0,0,0]],["two-seat-only",[7,7,7,11,11,11]],["strict-gain-tie",[3,3,3,0,0,0]]];
return {schema:"polis-one-edit-recourse-v1",exhaustive:stratum("1716 three-active-candidate multisets",all,3),sample:stratum("512 five-candidate LCG draws",sample,5),named:named.map(([label,p])=>stratum(label,[p],5)),disagreements:0};
}
console.log(JSON.stringify(run(),null,2));
