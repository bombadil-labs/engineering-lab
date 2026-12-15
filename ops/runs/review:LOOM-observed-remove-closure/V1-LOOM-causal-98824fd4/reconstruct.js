// Independent replay, executed as JavaScript census in this review.
function census(n,m){
 const edges=[];for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)edges.push([u,v]);
 const k=edges.length*m,N=3**k,states=Array.from({length:N},(_,a)=>Array.from({length:k},(_,i)=>Math.floor(a/3**(k-1-i))%3));
 const idx=s=>s.reduce((a,x)=>a*3+x,0);
 const q=s=>{let seen=new Set([0]);for(let iter=0;iter<n;iter++)for(let e=0;e<edges.length;e++){if(!s.slice(e*m,(e+1)*m).includes(1))continue;const[u,v]=edges[e];if(seen.has(u)||seen.has(v)){seen.add(u);seen.add(v)}}return +seen.has(n-1)};
 const Q=states.map(q),trans=states.map(s=>Uint16Array.from(states.map(t=>idx(s.map((x,i)=>Math.max(x,t[i]))))));
 const rows=trans.map(row=>Array.from(row,a=>Q[a]).join(""));
 const classes=new Map(),labels=[];for(let a=0;a<N;a++){let row=rows[a];if(!classes.has(row))classes.set(row,[]);classes.get(row).push(a);labels[a]=classes.get(row)[0]}
 const removes=states.map(s=>edges.map((_,e)=>idx(s.map((x,i)=>Math.floor(i/m)===e&&x===1?2:x))));
 let mc=0,rc=0;for(const members of classes.values())for(const b of members.slice(1)){let a=members[0];if(Q[a]!==Q[b])throw Error("Q");for(let p=0;p<N;p++){if(labels[trans[a][p]]!==labels[trans[b][p]])throw Error("merge");mc++}for(let e=0;e<edges.length;e++){if(labels[removes[a][e]]!==labels[removes[b][e]])throw Error("remove");rc++}}
 const analytic=new Map(),reverse=new Map();for(let a=0;a<N;a++){let s=states[a],key=String(s);if(n===3){let l=s.slice(0,m),d=s.slice(m,2*m),r=s.slice(2*m);key=JSON.stringify([d,l.every(x=>x===2)||r.every(x=>x===2)?null:[l,r]])}if(analytic.has(key)&&analytic.get(key)!==labels[a]||reverse.has(labels[a])&&reverse.get(labels[a])!==key)throw Error("analytic");analytic.set(key,labels[a]);reverse.set(labels[a],key)}
 const bad=[];for(let j=0;j<3;j++){let groups=new Map();for(let a=0;a<N;a++){let s=states[a],key=JSON.stringify(edges.map((_,e)=>{let t=s.slice(e*m,(e+1)*m),l=t.filter(x=>x===1).length,d=t.filter(x=>x===2).length;return j===0?+(l>0):j===1?l:[l,d]}));if(!groups.has(key))groups.set(key,[]);groups.get(key).push(a)}let count=0,witness=null;for(let members of groups.values()){let a=members[0],b=members.find(x=>labels[x]!==labels[a]);if(b===undefined)continue;count++;if(witness===null){let p=Array.from({length:N},(_,i)=>i).find(i=>rows[a][i]!==rows[b][i]);witness={a:states[a],b:states[b],partner:states[p],answers:[Q[trans[a][p]],Q[trans[b][p]]]}}}bad.push({summary:j,classes:groups.size,bad_classes:count,witness})}
 const histogram={};for(let members of classes.values())histogram[members.length]=(histogram[members.length]||0)+1;
 return {n,m,states:N,merge_pairs:N*N,removals:N*edges.length,classes:classes.size,closed_classes:classes.size,analytic_classes:analytic.size,raw_bits:Math.ceil(Math.log2(N)),quotient_bits:Math.ceil(Math.log2(classes.size)),histogram,merge_congruence:mc,remove_congruence:rc,bad};
}
console.log(JSON.stringify([[2,1],[2,2],[3,1],[3,2]].map(([n,m])=>census(n,m)),null,2));
