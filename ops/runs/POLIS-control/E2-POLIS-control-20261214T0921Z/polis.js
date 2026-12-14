function polis(){
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const masks=Array.from({length:32},(_,i)=>i), committees=masks.filter(x=>pop(x)===2), alternatives=masks.filter(x=>pop(x)>0&&pop(x)<=2);
 const names=m=>Array.from({length:5},(_,i)=>m&(1<<i)?"ABCDE"[i]:"").join("")||"-";
 function coalitionCheck(p,c){for(let g=1;g<64;g++){const s=pop(g),q=Math.floor(2*s/6);if(!q)continue;for(const a of alternatives){if(pop(a)>q)continue;let ok=true;for(let i=0;i<6;i++)if((g>>i&1)&&pop(p[i]&a)<=pop(p[i]&c)){ok=false;break}if(ok)return {g,a};}}return null}
 function alternativeCheck(p,c,strictQuota=false){for(const a of alternatives){let g=0;for(let i=0;i<6;i++)if(pop(p[i]&a)>pop(p[i]&c))g|=1<<i;const lhs=2*pop(g),rhs=6*pop(a);if(strictQuota?lhs>rhs:lhs>=rhs)return {g,a};}return null}
 function valid(p,c,w){return w===null||(w.g>0&&w.a>0&&pop(w.a)<=Math.floor(2*pop(w.g)/6)&&p.every((b,i)=>!(w.g>>i&1)||pop(b&w.a)>pop(b&c)))}
 let profiles=0,checks=0,blocked=0,stable=0,noCore=0,quotaMutant=0,collision=null;const tallyMap=new Map();
 function verify(p,track){profiles++;let core=[];for(const c of committees){checks++;const a=coalitionCheck(p,c),b=alternativeCheck(p,c);if(!!a!==!!b||!valid(p,c,a)||!valid(p,c,b))throw Error(JSON.stringify({p,c,a,b}));if(a)blocked++;else{stable++;core.push(c)}if(!!b!==!!alternativeCheck(p,c,true))quotaMutant++;if(track){const tallies=Array.from({length:5},(_,i)=>p.filter(x=>x>>i&1).length);const key=tallies.join(",")+":"+c;const prior=tallyMap.get(key);if(prior&&!collision&&prior.core!==!a)collision={tallies,committee:names(c),profile1:prior.p.map(names),core1:prior.core,profile2:p.map(names),core2:!a,witness: a?{coalition:a.g,alternative:names(a.a)}:prior.w};if(!prior)tallyMap.set(key,{p:[...p],core:!a,w:a?{coalition:a.g,alternative:names(a.a)}:null});}}if(!core.length)noCore++;return core.map(names)}
 const cases=[["quota-equality",[1,1,1,2,4,8],6],["one-below-quota",[1,1,0,2,4,8],6],["all-empty",[0,0,0,0,0,0],6],["two-seat-only",[7,7,7,11,11,11],12],["strict-gain-tie",[3,3,3,0,0,0],1|4]];
 const named=cases.map(([label,p,c])=>{const core=verify(p,false),w=coalitionCheck(p,c),a=alternativeCheck(p,c);return {label,ballots:p.map(names),committee:names(c),core,witness:w?{voters:p.map((_,i)=>i+1).filter(i=>w.g>>(i-1)&1),alternative:names(w.a)}:null,alternativeWitness:a?{voters:p.map((_,i)=>i+1).filter(i=>a.g>>(i-1)&1),alternative:names(a.a)}:null}});
 let multisets=0;function rec(p,min){if(p.length===6){multisets++;verify(p,true);return;}for(let b=min;b<8;b++)rec([...p,b],b)}rec([],0);
 let seed=0x50a15;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed>>>27}for(let j=0;j<512;j++)verify(Array.from({length:6},rand),true);
 if(multisets!==1716||!collision||named[0].witness?.voters.length!==3||named[1].witness||named[2].core.length!==10||named[3].witness?.alternative!=="AB"||named[4].witness)throw Error("control failed");
 return {profiles,checks,blocked,stable,noCore,quotaMutant,multisets,fiveCandidateSample:512,named,collision,disagreements:0};
}
console.log(JSON.stringify(polis(), null, 2));
