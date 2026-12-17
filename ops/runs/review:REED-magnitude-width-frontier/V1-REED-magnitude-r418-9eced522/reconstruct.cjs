'use strict';
function reconstruct(expected) {
  const tables=[9,54,62,65,108,110,111,0,255,118]; let units=0;
  function charge(n=1){if(units+n>10000000)throw Error("review cap");units+=n}
  const sign=(g,i)=>((g>>i)&1)?1:-1;
  function graph(n,edges){
    charge(n*3+edges.length*3);const out=Array.from({length:n},()=>[]), inc=Array.from({length:n},()=>[]),deg=Array(n).fill(0),d=Array(n).fill(0),pred=Array(n).fill(-1),q=[];
    edges.forEach((e,i)=>{out[e[0]].push(i);inc[e[1]].push(i);deg[e[1]]++});
    for(let v=0;v<n;v++){charge();if(!deg[v])q.push(v)}
    for(let k=0;k<q.length;k++){charge();const u=q[k];for(const i of out[u]){charge(4);const v=edges[i][1];if(d[v]<d[u]+1){d[v]=d[u]+1;pred[v]=i}if(--deg[v]===0)q.push(v)}}
    if(q.length<n){
      let v=deg.findIndex(x=>x>0);charge(n);const seen=new Map(),back=[];
      while(!seen.has(v)){charge(2);seen.set(v,back.length);let e=-1;for(const i of inc[v]){charge();if(deg[edges[i][0]]>0){e=i;break}}if(e<0)throw Error("missing cycle edge");back.push(e);v=edges[e][0]}
      return {cycle:back.slice(seen.get(v)).reverse(),d:null,path:null}
    }
    let v=0;for(let i=1;i<n;i++){charge();if(d[i]>d[v])v=i}
    let path=[];while(pred[v]>=0){charge();let e=pred[v];path.push(e);v=edges[e][0]}path.reverse();
    return {cycle:null,d,path}
  }
  function verifyChain(edges,seq,closed){for(let i=0;i<seq.length;i++){charge(2);if(i+1<seq.length&&edges[seq[i]][1]!==edges[seq[i+1]][0])throw Error("broken certificate")}if(closed&&(!seq.length||edges[seq[0]][0]!==edges[seq.at(-1)][1]))throw Error("open cycle")}
  function classify(g){const es=[];for(let i=0;i<8;i++)for(let b=0;b<2;b++){charge();let j=((i*2)&7)|b;if(sign(g,i)!==sign(g,j))es.push([i,j])}const p=graph(8,es);if(p.cycle){verifyChain(es,p.cycle,true);return null}verifyChain(es,p.path,false);return p.path.length+1}
  function window(g,w,a){
    const n=2**w,mask=n-1,es=[],rows=[];
    for(let u=0;u<2*n;u++){charge(5);const l=u>>1,r=u&mask,c=sign(g,(u>>(a+w-2))&7);const neg=c===1?0:1,pos=1-neg;rows.push([l,r,c]);es.push([2*l+neg,2*r+pos,u],[2*r+neg,2*l+pos,u])}
    const p=graph(2*n,es);
    function checkEdge(i){charge(3);const [s,t,u]=es[i], [l,r,c]=rows[u];if(s%2!==(c===1?0:1)||t%2!==(c===1?1:0)||!((s>>1)===l&&(t>>1)===r||(s>>1)===r&&(t>>1)===l))throw Error("bad original row mapping")}
    if(p.cycle){verifyChain(es,p.cycle,true);p.cycle.forEach(checkEdge);return {w,a,feasible:false,cycle:p.cycle.map(i=>es[i])}}
    verifyChain(es,p.path,false);p.path.forEach(checkEdge);const H=p.path.length;let x=[],max=0;for(let i=0;i<n;i++){charge(3);x.push(p.d[2*i+1]-p.d[2*i]);max=Math.max(max,Math.abs(x[i]))}
    for(const [l,r,c] of rows){charge(3);if(c*(x[l]+x[r])<2)throw Error("bad doubled margin")}
    if(max!==H)throw Error("lower and upper disagree");
    return {w,a,feasible:true,H,rows:rows.length,path:p.path.map(i=>es[i]),x2:x}
  }
  function boundary(g,B){
    // x2 at bond i reads sites [i-B,i+2], length B+3. Evaluate neighboring bonds on B+4-bit union.
    const w=B+3,mask=2**w-1;function bond(word){charge(2);const at=pos=>{charge();return sign(g,(word>>(1-pos))&7)};const c=at(0),next=at(1);if(c===next)return c*B;let L=1;while(L<B&&at(-L)!==at(1-L)){charge();L++}return c*(2*L-B)}
    let max=0;for(let u=0;u<2**(w+1);u++){charge(4);const x=bond(u>>1),y=bond(u&mask);const c=sign(g,(u>>1)&7); // site i triple [-1,0,1], union ends i+2
      if(c*(x+y)<2)throw Error("bad boundary margin "+g+" "+u);max=Math.max(max,Math.abs(x),Math.abs(y))}
    if(max!==B)throw Error("boundary magnitude mismatch");
    return {w,rows:2**(w+1),max2:max}
  }
  const out=[];
  for(const g of tables){
    const B=classify(g);if(B!==expected[g])throw Error("classification mismatch "+g+" "+B);
    if(B===null){out.push({g,B,windows:[]});continue}
    let windows=[];for(let w=2;w<=Math.min(8,B+3);w++)for(let a=2-w;a<=0;a++)windows.push(window(g,w,a));
    let first=windows.find(x=>x.feasible),floor=windows.find(x=>x.feasible&&x.H===B);
    if(!first||!floor)throw Error("missing expected finite witness");
    let minAtFirst=Math.min(...windows.filter(x=>x.feasible&&x.w===first.w).map(x=>x.H));out.push({g,B,firstWidth:first.w,minAtFirst2:minAtFirst,floorWidth:floor.w,firstOffsets:windows.filter(x=>x.feasible&&x.w===first.w).map(x=>[x.a,x.H]),floorOffsets:windows.filter(x=>x.feasible&&x.w===floor.w&&x.H===B).map(x=>x.a),boundary:boundary(g,B),windows})
  }
  const summary=out.map(({windows,...x})=>({...x,windows:windows.length,feasible:windows.filter(w=>w.feasible).length,rows:windows.reduce((s,w)=>s+(w.rows||0),0)}));
  return {units,summary,out};
}
const expected={"0":1,"9":5,"54":5,"62":5,"65":5,"108":5,"110":5,"111":5,"118":5,"255":1};
console.log(JSON.stringify(reconstruct(expected),null,2));
