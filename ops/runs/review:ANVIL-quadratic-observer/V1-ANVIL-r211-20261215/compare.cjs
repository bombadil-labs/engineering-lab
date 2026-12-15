function audit(reports){
 const out=[], bit=i=>1n<<BigInt(i), has=(x,i)=>!!(x&bit(i)), pop=x=>{let n=0;while(x){x&=x-1n;n++}return n},top=x=>x.toString(2).length-1;
 for(const a of reports){
  const r=a.r,small=r<=2,pairs=(l,h)=>{let p=[];for(let i=l;i<=h;i++)for(let j=i+1;j<=h;j++)p.push([i,j]);return p},P=pairs(-r,r),T=[...Array.from({length:2*r+3},(_,i)=>[i-r-1]),...pairs(-r-1,r+1)],S=P.length,W=T.length,tw=Math.ceil(W/64),sw=Math.ceil(S/64),idx=new Map(T.map((p,i)=>[p.join(","),i])),term=(i,j)=>idx.get(i===j?String(i):[Math.min(i,j),Math.max(i,j)].join(",")),outer=P.map(([i,j])=>term(i-1,j+1)),inner=P.map(([i,j])=>term(i+1,j-1)),cols=outer.map((o,k)=>bit(o)^bit(inner[k])),image=q=>{let v=0n;for(let k=0;k<S;k++)if(has(q,k))v^=cols[k];return v},order=P.map(([i,j],k)=>({k,span:j-i})).sort((a,b)=>b.span-a.span||a.k-b.k),outerIndex=new Map(outer.map((o,k)=>[o,k])),span=T.map(p=>p.length===2?p[1]-p[0]:0);
  const B=new Map();let setupX=0;for(let j=0;j<S;j++){let v=cols[j],q=bit(j);while(v){let h=top(v),p=B.get(h);if(!p){B.set(h,[v,q]);break}v^=p[0];q^=p[1];setupX+=tw+sw;}}const piv=[...B].sort((a,b)=>b[0]-a[0]);
  const schedule=[];if(small)for(let n=0;n<2**S;n++)schedule.push(["source-mask",n,image(BigInt(n))]);for(let i=0;i<W;i++){schedule.push(["single",i,bit(i)]);if(r<=4)for(let j=i+1;j<W;j++)schedule.push(["double",[i,j],bit(i)^bit(j)]);}
  let genX=0;if(!small){for(const n of [1,2,4,8,16,32].filter(n=>n<=S)){let p=bit(n)-1n,q=0n;for(let i=0;i<n;i++)q|=bit(Math.floor(i*S/n));schedule.push(["prefix",n,image(p)],["spaced",n,image(q)]);genX+=2*n*tw;}let dense=image(bit(S)-1n);genX+=(S+W)*tw;schedule.push(["dense","image",dense]);for(let i=0;i<W;i++)schedule.push(["dense-perturb",i,dense^bit(i)]);}
  let totals={rows:0,accepted:0,toggles:0,solveX:0,replayX:0,scans:0,authorScans:0,pivotChecks:0},kinds={},maxR=0,maxQ=0,smallTruthX=0;
  for(let z=0;z<a.rows.length;z++){const row=a.rows[z],[kind,label,t]=schedule[z];if(kind!==row[0]||JSON.stringify(label)!==JSON.stringify(row[1])||t!==BigInt("0x"+row[2]))throw Error("schedule");
   let v=t,q=0n,steps=0,scans=0;maxR=Math.max(maxR,pop(v));for(const {k} of order)if(has(v,outer[k])){scans+=pop(v);v^=cols[k];q^=bit(k);steps++;maxR=Math.max(maxR,pop(v));maxQ=Math.max(maxQ,pop(q));}scans+=pop(v);
   let u=t,p=0n,m=0;for(const [h,[c,w]] of piv)if(has(u,h)){u^=c;p^=w;m++}
   const ac=steps*3,bc=m*(tw+sw),got=[q,v,p,u].map(x=>x.toString(16));if(got.some((x,i)=>x!==row[i+3])||ac!==row[7]||bc!==row[8])throw Error("row "+r+" "+z);if((image(q)^v^t)!==0n||(image(p)^u^t)!==0n)throw Error("certificate");if((v===0n)!==(u===0n)||v===0n&&q!==p)throw Error("decision");
   // Post-reconstruction accounting control: reproduce submitted insertion-order tie policy using numeric coordinates.
   let R=new Set(T.map((_,i)=>i).filter(i=>has(t,i))),authorScans=0;while(true){authorScans+=R.size;let chosen=-1,best=2;for(const i of R)if(span[i]>best){chosen=i;best=span[i]}if(chosen<0)break;let k=outerIndex.get(chosen);R.delete(chosen);let j=inner[k];if(R.has(j))R.delete(j);else R.add(j)}
   const k=kinds[kind]??={n:0,accepted:0,peelToggles:0,eliminationXors:0,residualScans:0,pivotChecks:0};k.n++;k.accepted+=+(v===0n);k.peelToggles+=ac;k.eliminationXors+=bc;k.residualScans+=authorScans;k.pivotChecks+=W;totals.rows++;totals.accepted+=+(v===0n);totals.toggles+=ac;totals.solveX+=bc;totals.replayX+=(pop(q)+pop(p)+2)*tw;totals.scans+=scans;totals.authorScans+=authorScans;totals.pivotChecks+=W;
   if(small)smallTruthX+=(pop(t)+pop(q)+pop(v)+pop(p)+pop(u)+2)*Math.ceil(2**(2*r+3)/64);
  }
  if(!small)for(const [k,v] of Object.entries(kinds))for(const key of Object.keys(v))if(v[key]!==a.summary[k][key])throw Error("summary "+r+" "+k+" "+key);
  if(small){genX=(S*2**(S-1))*tw;smallTruthX+=cols.reduce((n,x)=>n+pop(x),0)*Math.ceil(2**(2*r+3)/64)}
  out.push({r,S,W,rank:B.size,scheduled:schedule.length,totals,maxR,maxQ,setupToggles:6*S,setupX,genX,smallTruthX,smallTruthEvaluations:small?(S+W)*2**(2*r+3):0,stop:a.stopped??null});
 }return out;
}
const fs=require('node:fs');const reports=process.argv.slice(2).flatMap(p=>{const j=JSON.parse(fs.readFileSync(p,'utf8'));return j.reports??[j]}); console.log(JSON.stringify(audit(reports),null,2));
