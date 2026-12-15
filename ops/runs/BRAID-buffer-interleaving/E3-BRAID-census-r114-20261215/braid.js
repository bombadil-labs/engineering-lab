function run(){
 const words=[""];for(let n=1;n<=6;n++)for(let k=0;k<2**n;k++)words.push(k.toString(2).padStart(n,"0").replaceAll("0","+").replaceAll("1","-"));
 const pref=w=>{let a=[0];for(let c of w)a.push(a.at(-1)+(c==="+"?1:-1));return a};
 const P=words.map(pref), ctx=[];for(let j=0;j<words.length;j++)for(let C=2;C<=4;C++)for(let b=0;b<=C;b++)ctx.push([j,C,b]);
 let cells=0,checks=0,shuffles=0,comparisons=0;
 function grid(i,j,C,b,detail=false){let x=P[i],y=P[j],r=Array.from(x,()=>Array(y.length).fill(false)),all=true;
 for(let a=0;a<x.length;a++)for(let d=0;d<y.length;d++){if(++cells>15e6)throw Error("grid cap");let ok=b+x[a]+y[d]>=0&&b+x[a]+y[d]<=C;all&&=ok;r[a][d]=ok&&((a===0&&d===0)||(a>0&&r[a-1][d])||(d>0&&r[a][d-1]));}
 let E=r.at(-1).at(-1),A=all;if(!detail)return [E,A];let schedule=null;
 if(E){let a=x.length-1,d=y.length-1,s=[];while(a||d){if(a>0&&r[a-1][d]){s.push("A");a--}else{if(!d||!r[a][d-1])throw Error("backtrack");s.push("B");d--}}schedule=s.reverse().join("");}
 return {E,A,schedule,reachable:r.map(row=>row.map(Number).join("")),occupancy:x.map(v=>y.map(z=>b+v+z))};}
 function brute(i,j,C,b){let E=false,A=true;function rec(a,d,z,ok){ok=ok&&z>=0&&z<=C;if(a===words[i].length&&d===words[j].length){shuffles++;E||=ok;A&&=ok;return}if(a<words[i].length)rec(a+1,d,z+(words[i][a]==="+"?1:-1),ok);if(d<words[j].length)rec(a,d+1,z+(words[j][d]==="+"?1:-1),ok)}rec(0,0,b,true);return [E,A]}
 let S=[[],[]],positive=[0,0],control=0;
 for(let i=0;i<words.length;i++){let rows=[[],[]];for(let [j,C,b] of ctx){let a=grid(i,j,C,b),x=P[i],y=P[j];let formula=b+Math.min(...x)+Math.min(...y)>=0&&b+Math.max(...x)+Math.max(...y)<=C;if(a[1]!==formula)throw Error("formula");checks++;if(i<15&&j<15){let q=brute(i,j,C,b);if(a.some((v,k)=>v!==q[k]))throw Error("brute");control++}for(let k=0;k<2;k++){rows[k].push(+a[k]);positive[k]+=+a[k]}}for(let k=0;k<2;k++)S[k].push(rows[k].join(""))}
 function cmp(a,b){for(let i=0;i<a.length;i++){if(++comparisons>5e6)throw Error("signature cap");if(a[i]!==b[i])return a[i]<b[i]?-1:1}return 0}
 function keys(i){let w=words[i],p=P[i],d=p.at(-1),m=Math.min(...p),M=Math.max(...p),runs=w.length?1:0;for(let k=1;k<w.length;k++)runs+=+(w[k]!==w[k-1]);let local=[];for(let C=2;C<=4;C++)for(let b=0;b<=C;b++)local.push(+(b+m>=0&&b+M<=C));return [w,`${w.length},${d}`,`${w.length},${d},${m},${M}`,`${w.length},${d},${m},${M},${runs}`,`${w.length},${d},${local.join("")}`]}
 let summaries=words.map((w,i)=>keys(i));let targets=S.map((sig,k)=>{let ix=words.map((w,i)=>i).sort((i,j)=>cmp(sig[i],sig[j])),classId=[],classes=0;for(let a=0;a<ix.length;a++){if(a===0||cmp(sig[ix[a-1]],sig[ix[a]])!==0)classes++;classId[ix[a]]=classes-1}
 let reps=[];for(let col=0;col<5;col++){let g=new Map,collision=null,equalClassPair=null;for(let i=0;i<words.length;i++){let key=summaries[i][col];if(g.has(key)){let a=g.get(key);if(classId[a]!==classId[i]&&!collision){let z=0;while(sig[a][z]===sig[i][z]){if(++comparisons>5e6)throw Error("signature cap");z++}comparisons++;let [j,C,b]=ctx[z];collision={words:[words[a],words[i]],partner:words[j],C,b,summary:key,first:grid(a,j,C,b,true),second:grid(i,j,C,b,true)}}else if(classId[a]===classId[i]&&!equalClassPair)equalClassPair=[words[a],words[i]];}else g.set(key,i)}
 reps.push({name:["raw","length-delta","extrema","runs","local-feasibility"][col],classes:g.size,bits:Math.ceil(Math.log2(g.size)),adequate:!collision,collision,equalClassPair})}
 return {target:k===0?"E":"A",classes,bits:Math.ceil(Math.log2(classes)),positive:positive[k],reps,quotient:words.map((w,i)=>[w,classId[i]])}});
 return {words:words.length,contexts:ctx.length,cases:checks,gridCells:cells,signatureComparisons:comparisons,controlCases:control,shuffles,targets};
}
console.log(JSON.stringify(run(),null,2));
