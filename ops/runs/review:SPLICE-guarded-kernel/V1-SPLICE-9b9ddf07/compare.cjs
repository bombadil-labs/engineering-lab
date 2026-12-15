function compare(expected){
 const mod=(x,n)=>(x+n)%n,names=Object.keys(expected.trajectories[0].raw.c);
 function sim(L,P,n,d,seed,start,fast){
 let c=Object.fromEntries(names.map(k=>[k,0])),state=seed>>>0;
 const word=()=>{state=(state^(state<<13))>>>0;state=(state^(state>>>17))>>>0;state=(state^(state<<5))>>>0;c.randomWords++;return BigInt(state)};
 const draw=q=>{q=BigInt(q);if(q===1n)return 0n;c.variate++;const b=(q-1n).toString(2).length;for(;;){let z=0n;for(let i=0;i<b;i+=32)z=z*4294967296n+word();z%=1n<<BigInt(b);if(z<q)return z}};
 let x=Array(L).fill(0);if(start==="singleton")x[0]=1;else for(let j=0;j<L;j+=2)x[2*j%L]=1;
 function detect(){c.guardReads+=L+1;let k=x.reduce((a,b)=>a+b,0),starts=x.map((v,i)=>v&&!x[mod(i-2,L)]?i:-1).filter(i=>i>=0);return k===0||k===L?[0,k]:starts.length===1?[starts[0],k]:null}
 let label=fast?detect():null,den=BigInt(d)**BigInt(L),zero=BigInt(d-n)**BigInt(L),w=Array.from({length:L},(_,i)=>BigInt(d-n)**BigInt(i)*BigInt(n)*BigInt(d)**BigInt(L-i-1));if(w.reduce((s,v)=>s+v,0n)!==den-zero)throw Error("weights");
 for(let t=0;t<256;t++){if(!label){c.raw++;let out=[];for(let i=0;i<L;i++){c.reads+=3;const left=x[mod(i-1,L)],right=x[mod(i+1,L)],center=x[i];let b=left===right?left:Number(draw(4)<BigInt(center?P:4-P));if(n&&draw(d)<BigInt(n))b=1-b;out.push(b);c.writes++}x=out;if(fast){label=detect();if(label)c.reentry++}continue}
 c.compressed++;let [a,k]=label;if(k>0&&k<L){const q=k<=Math.floor(L/2)?4-P:P;const left=Number(draw(4)<BigInt(q)),right=Number(draw(4)<BigInt(q));k=k-1+left+right;a=k===0||k===L?0:mod(a+1-2*left,L);label=[a,k];c.labelUpdates++}
 if(den!==zero&&draw(den)>=zero){c.noise++;c.materializations++;x=Array(L).fill(0);for(let j=0;j<k;j++){x[mod(a+2*j,L)]=1;c.writes++}let v=draw(den-zero),i=0;for(;i<L;i++){c.conditionalScans++;if(v<w[i])break;v-=w[i]}if(i===L)throw Error("selection");x[i]^=1;c.writes++;for(let j=i+1;j<L;j++)if(draw(d)<BigInt(n)){x[j]^=1;c.writes++}label=detect();if(label)c.reentry++}}
 let final=label?{kind:"interval",a:label[0],k:label[1]}:{kind:"raw",mask:String(x.reduce((v,b,i)=>v+(BigInt(b)<<BigInt(i)),0n))};
 return {c,cache:fast?{bitLengths:[den.toString(2).length,zero.toString(2).length],setupWeightCount:L}:null,final};
 }
 let discrepancies=[],matches=0,logical=0,randomWords=0;
 for(const t of expected.trajectories){let [n,d]=t.name==="zero"?[0,1]:t.name==="rare"?[1,32*t.L]:[1,4];for(const mode of ["raw","fast"]){const got=sim(t.L,t.P,n,d,t.seed,t.startName,mode==="fast"),want=t[mode],bad=names.filter(k=>got.c[k]!==want.c[k]);if(bad.length||JSON.stringify(got.final)!==JSON.stringify(want.final)||JSON.stringify(got.cache)!==JSON.stringify(want.cache))discrepancies.push({L:t.L,P:t.P,name:t.name,seed:t.seed,start:t.startName,mode,bad});else matches++;logical+=got.c.reads+got.c.writes+got.c.guardReads+got.c.conditionalScans+got.c.labelUpdates;randomWords+=got.c.randomWords}}
 let closure=0;
 for(const L of [15,31,63])for(let k=1;k<L;k++)for(let a=0;a<L;a++){let x=Array(L).fill(0);for(let j=0;j<k;j++)x[(a+2*j)%L]=1;const opt=[mod(a-1,L),mod(a+2*k-1,L)],core=new Set(Array.from({length:k-1},(_,j)=>mod(a+1+2*j,L)));for(let i=0;i<L;i++){const l=x[mod(i-1,L)],r=x[mod(i+1,L)];if(opt.includes(i)){if(l===r||x[i]!==Number(k>Math.floor(L/2)))throw Error("endpoint")}else if(l!==r||l!==Number(core.has(i)))throw Error("core");closure++}}
 return {matches,discrepancies,logical,randomWords,closureSiteChecks:closure,randomPlusLogical:logical+randomWords};
}
const expected=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));
console.log(JSON.stringify(compare(expected),null,2));
