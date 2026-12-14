function verify(){
const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
const masks=Array.from({length:32},(_,i)=>i),cs=masks.filter(x=>pc(x)===2),as=masks.filter(x=>pc(x)===1||pc(x)===2);
const gain=(b,c,a)=>+(pc(b&a)>pc(b&c)), count=(p,c,a)=>p.reduce((s,b)=>s+gain(b,c,a),0);
const moment=(p,s)=>p.filter(b=>(b&s)===s).length;
const bits=x=>masks.filter(y=>pc(y)===1&&(x&y));
const core=(p,c)=>as.every(a=>2*count(p,c,a)<pc(a)*p.length);
const fromMoments=(m,c,a,n)=>{
 if(pc(a)===1){if(a&c)return false;const [x,y]=bits(c);return 2*(m(a)-m(a|x)-m(a|y)+m(a|x|y))>=n;}
 if(a===c)return false;
 if(a&c){const x=a&~c,y=c&~a;return m(x)-m(x|y)===n;}
 const [x,y]=bits(a),[u,v]=bits(c);
 const bad=n-m(x)-m(y)+m(x|y)+m(u|v)+m(u)-m(u|x)+m(u)-m(u|y)+m(v)-m(v|x)+m(v)-m(v|y);
 return bad===0;
};
let truthChecks=0,maxDegree=0,terms=0;
for(const c of cs)for(const a of as){
 const co=masks.map(s=>masks.filter(t=>(s&t)===t).reduce((z,t)=>z+(-1)**(pc(s)-pc(t))*gain(t,c,a),0));
 for(const s of masks)if(co[s]){terms++;maxDegree=Math.max(maxDegree,pc(s))}
 for(const b of masks){if(gain(b,c,a)!==masks.filter(s=>(s&b)===s).reduce((z,s)=>z+co[s],0))throw Error("truth");truthChecks++}
}
let degree2Pairs=0,degree2CorePairs=0,witness;
for(const s of masks.filter(x=>pc(x)===3)){
 const e=masks.filter(b=>(b&s)===b&&pc(b)%2===0),o=masks.filter(b=>(b&s)===b&&pc(b)%2===1);
 for(let i=0;i<32;i++)for(let j=i;j<32;j++){
 const p=[...e,i,j],q=[...o,i,j];
 for(const t of masks.filter(x=>pc(x)<=2))if(moment(p,t)!==moment(q,t))throw Error("parity");
 degree2Pairs++;let c=cs.find(c=>core(p,c)!==core(q,c));if(c!==undefined){degree2CorePairs++;witness??={p,q,c,core:[core(p,c),core(q,c)],Acounts:[count(p,c,1),count(q,c,1)]};}
 }
}
const even=masks.filter(b=>b<16&&pc(b)%2===0),odd=masks.filter(b=>b<16&&pc(b)%2===1);
for(const t of masks.filter(x=>pc(x)<=3))if(moment(even,t)!==moment(odd,t))throw Error("sharp");
const sharp={even,odd,disjointCounts:[count(even,3,12),count(odd,3,12)],coreEqual:cs.every(c=>core(even,c)===core(odd,c))};
let decisionChecks=0,profiles=0,seed=0x12345678;
function check(p){const m=s=>{if(pc(s)>3)throw Error("degree >3");return moment(p,s)};for(const c of cs)for(const a of as){if(fromMoments(m,c,a,p.length)!==(2*count(p,c,a)>=pc(a)*p.length))throw Error(JSON.stringify({p,c,a}));decisionChecks++;}profiles++;}
for(const b of masks)check([b]);
for(const b of masks)for(const d of masks)check([b,d]);
for(const n of [3,6,7,8,9,16,32,64])for(let i=0;i<100;i++){const p=Array.from({length:n},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>27});check(p)}
check(even);check(odd);check(witness.p);check(witness.q);
return {truthChecks,maxDegree,terms,degree2Pairs,degree2CorePairs,witness,sharp,profiles,decisionChecks};
}
console.log(JSON.stringify(verify(),null,2));
