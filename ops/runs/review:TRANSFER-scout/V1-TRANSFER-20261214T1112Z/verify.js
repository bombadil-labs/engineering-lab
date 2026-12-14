// V1 direct distance and ball overlap reconstruction.
function verify(){
 const seeds="001001110101 000100101111 001100110011 000101001111 000101010111 001011001011 000111010101 001001110011 001010100111 000010111101".split(" ");
 const rules=[30,45,110], configs=[[18,8,0],[18,7,0],[18,7,1],[18,8,1]];
 const N=12;function evolve(s,r){let next=0;for(let i=0;i<N;i++){let n=4*((s>>>((i+11)%12))&1)+2*((s>>>i)&1)+((s>>>((i+1)%12))&1);next|=((r>>>n)&1)<<i;}return next;}
 function bitpack(s){return [...s].reduce((a,c,i)=>a|(+c<<i),0);}
 function pop(n){let k=0;for(;n;n&=n-1)k++;return k;}
 function fmt(n,len){return n.toString(2).padStart(len,"0");}
 let results=[];for(const [a,b,g] of configs){let rows=[],len=a+b;
  for(let seed of seeds)for(let rule of rules){let orbit=[bitpack(seed)];for(let t=1;t<=4+len+g;t++)orbit.push(evolve(orbit[t-1],rule));
   for(let start=1;start<=4;start++)for(let site=0;site<N;site++){let word=0;for(let j=0;j<len;j++){let s=j<a?site:(site+11)%12;let time=start+j+(j<a?0:g);word=2*word+((orbit[time]>>>s)&1);}
    rows.push({seed,rule,start,site,word});}}
  let minJoint=len+1,minMessage=len+1,pairs=0,jointBad=0,messageBad=0,witness=null;
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){let x=rows[i],y=rows[j],msg=x.seed!==y.seed;if(!msg&&x.rule===y.rule)continue;pairs++;let d=pop(x.word^y.word);minJoint=Math.min(minJoint,d);if(msg)minMessage=Math.min(minMessage,d);if(d<=2){jointBad++;if(msg){messageBad++;if(!witness){let diff=x.word^y.word;let recv=d===2?x.word^(diff&-diff):x.word;witness={left:{...x,word:fmt(x.word,len)},right:{...y,word:fmt(y.word,len)},distance:d,received:fmt(recv,len),errors:[pop(recv^x.word),pop(recv^y.word)]};}}}}
  let table=new Map(),scenarios=0;for(let x of rows)for(let flip=-1;flip<len;flip++){let rec=flip===-1?x.word:x.word^(1<<flip);let q=table.get(rec);if(!q){q=new Map();table.set(rec,q);}let label=x.seed+"/"+x.rule;q.set(label,(q.get(label)||0)+1);scenarios++;}
  let ambiguousJoint=0,ambiguousMessage=0,ambiguousScenarioJoint=0;for(let q of table.values()){if(q.size>1){ambiguousJoint++;ambiguousScenarioJoint+=[...q.values()].reduce((a,b)=>a+b,0);}if(new Set([...q.keys()].map(s=>s.split("/")[0])).size>1)ambiguousMessage++;}
  results.push({first:a,second:b,gap:g,readings:len,elapsed:len+g,cleanCases:rows.length,pairs,minJoint,minMessage,jointBad,messageBad,scenarios,distinctReceived:table.size,ambiguousJoint,ambiguousMessage,ambiguousScenarioJoint,witness});}
 return results;
}
console.log(JSON.stringify(verify(),null,2));
