function enumerate(){
 const pop=n=>((n&1)+((n>>1)&1));
 const parity=pop;
 const bit=(m,i)=>parity(m&i)%2;
 const xor=(m,a,b)=>((m&1)?a:0)^((m&2)?b:0);
 const kinds={A:4,B:16,C:2,D:4}, regimes=['nominal','central','blind','common','both'];
 const count={}, best={}, named={}, stats={upstream:0,joint:0,sink_pattern_input:0,representative_joint_pattern_input:0};
 const init=()=>Object.fromEntries(regimes.map(r=>[r,{all:0,upstream_forward:0,fully_forward:0}]));
 for(const k in kinds){count[k]=init();best[k]={};}
 for(const k of ['OR','XOR']){named[k]=init();}
 function upstream(z){let t=z;return [4,4,2,2,2,2,4,4].map(r=>{let p=t%r;t=Math.floor(t/r);return p;});}
 function rows(p){let u=p[0],v=p[1],w1=p[4]*u,w2=p[5]*v;return [p[2]*u,p[3]*v,xor(p[6],w1,w2),xor(p[7],w1,w2)];}
 function observation(k,o,d,a,b,f){
  if(k==='A')return d+2*xor(o,a,b);
  if(k==='B')return d+2*((o>>(a+2*b))&1);
  if(k==='C')return d+2*((f&(1<<o))?((f&(1<<(1-o)))?0:[a,b][1-o]):[a,b][o]);
  return d+2*((o&1)?a:0)+4*((o&2)?b:0);
 }
 function assess(k,o,d,q0,q1){
  let pass=[],global=Array(8).fill(-1),blind=true;
  for(let f=0;f<4;f++){let seen=Array(8).fill(-1),ok=true;
   for(let i=0;i<4;i++){
    let x=observation(k,o,bit(d,i),f&1?0:bit(q0,i),f&2?0:bit(q1,i),f);stats.sink_pattern_input++;
    if(seen[x]>=0&&seen[x]!==i)ok=false;seen[x]=i;
    if(f<3){if(global[x]>=0&&global[x]!==i)blind=false;global[x]=i;}
   }pass.push(ok);
  }return [pass[0],pass[0]&&pass[1]&&pass[2],blind,pass[0]&&pass[3],pass[3]];
 }
 const active=(k,o)=>k==='C'?1:k==='D'?pop(o):Number(o!==0);
 const gate=(k,o)=>k==='A'?Number(o===3):k==='B'?Number(![0,10,12].includes(o)):k==='C'?1:0;
 const forwarding=(k,o)=>k==='A'?o!==3:k==='B'?[0,10,12].includes(o):k==='D';
 function record(k,r,sub,p,o,v){
  const upstreamXor=[p[0],p[1],p[6],p[7]].filter(m=>m===3).length;
  const upstreamSites=Number(p[0]===3||p[1]===3)+Number(p[6]===3||p[7]===3);
  const xGates=o.reduce((s,x)=>s+gate(k,x),0),xActive=o.reduce((s,x)=>s+active(k,x),0);
  const w={slots:p.filter(Boolean).length+xActive,upstreamXor,upstreamSites,xGates,xSite:Number(xGates>0),centralSlots:p.slice(6).filter(Boolean).length,xActive,metadata:k==='C'?new Set(o).size:0,sinkReads:k==='D'?o.map(x=>1+pop(x)):[2,2],policy:p,options:o,rows:v};
  // Min slots, then fewer X gate outputs, fewer upstream XOR outputs, metadata, central slots.
  const key=[w.slots,w.xGates,w.upstreamXor,w.metadata,w.centralSlots];
  const slot=r+':'+sub;let old=best[k][slot];
  function less(a,b){for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]<b[i];}return false;}
  if(!old||less(key,old.key))best[k][slot]={key,...w};
 }
 for(let z=0;z<4096;z++){const p=upstream(z),v=rows(p);stats.upstream++;let fw=[p[0],p[1],p[6],p[7]].every(m=>m!==3);
  for(const k in kinds){let n=kinds[k],a=Array.from({length:n},(_,o)=>assess(k,o,v[0],v[2],v[3])),b=Array.from({length:n},(_,o)=>assess(k,o,v[1],v[2],v[3]));
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){stats.joint++;let full=fw&&forwarding(k,i)&&forwarding(k,j);
    for(let ri=0;ri<regimes.length;ri++)if(a[i][ri]&&b[j][ri]){let r=regimes[ri],c=count[k][r];c.all++;record(k,r,'all',p,[i,j],v);if(fw){c.upstream_forward++;record(k,r,'upstream_forward',p,[i,j],v);}if(full){c.fully_forward++;record(k,r,'fully_forward',p,[i,j],v);}
     if(k==='B'&&i===j&&(i===14||i===6)){let nc=named[i===14?'OR':'XOR'][r];nc.all++;if(fw)nc.upstream_forward++;}
    }
   }
  }
 }
 // Direct scalar payload replay from original source masks (not propagated rows),
 // with explicit observation fibers and cross-pattern witnesses for every selected optimum.
 function direct(k,w,f,i,corrupt=false){
  let p=w.policy,a=i&1,b=i>>1,u=xor(p[0],a,b),v=xor(p[1],a,b),d=[p[2]*u,p[3]*v],m=[p[4]*u,p[5]*v];
  let q=[xor(p[6],...m),xor(p[7],...m)];for(let j=0;j<2;j++)if(f&(1<<j))q[j]=corrupt?1:0;
  return w.options.map((o,s)=>observation(k,o,d[s],q[0],q[1],f));
 }
 function replay(k,w,corrupt=false){
  let first=[null,null],cross=[null,null],seen=[{},{}],per=[];
  for(let f=0;f<4;f++){let maps=[{},{}],coll=[null,null],vectors=[];
   for(let i=0;i<4;i++){let y=direct(k,w,f,i,corrupt);stats.representative_joint_pattern_input++;vectors.push(y);
    for(let s=0;s<2;s++){let x=y[s],m=maps[s];if(m[x]!==undefined&&m[x]!==i&&!coll[s])coll[s]=[m[x],i,x];m[x]=i;
     if(f<3){let prev=seen[s][x];if(prev&&prev.i!==i&&!cross[s])cross[s]=[prev,{f,i},x];if(!prev)seen[s][x]={f,i};}
    }
   }per.push({f,coll,vectors});
  }
  return {per,cross};
 }
 for(const k in best)for(const [label,w] of Object.entries(best[k])){
  let x=replay(k,w),r=label.split(':')[0],ok=f=>x.per[f].coll.every(c=>!c);
  if(!(r==='nominal'?ok(0):r==='central'?[0,1,2].every(ok):r==='blind'?x.cross.every(c=>!c):r==='common'?ok(0)&&ok(3):ok(3)))throw Error('replay mismatch '+k+label);
  w.replay=x;
 }
 if(stats.upstream!==4096||stats.joint!==1196032||count.A.nominal.all!==216||count.A.central.all!==0)throw Error('frozen control mismatch '+JSON.stringify({stats,count:count.A}));
 if(stats.sink_pattern_input+stats.representative_joint_pattern_input>20000000||stats.joint>1250000)throw Error('cap');
 // Named OR construction, duplicate a XOR b, direct a/b, all 10 slots.
 const or={policy:[1,2,1,1,1,1,3,3],options:[14,14]};
 const controls={or:{...or,zero_fill:replay('B',or),one_fill:replay('B',or,true)},xor:{...or,options:[6,6],zero_fill:replay('B',{...or,options:[6,6]})}};
 return {stats,count,named,best,controls,conventions:{table_index:'slot0+2*slot1',pattern:'0 normal,1 slot0 erased,2 slot1 erased,3 both erased',source_input:'a+2*b',output:'direct+2*x0+4*x1; fixed single outputs use direct+2*x',gate:'B nonzero tables except projections count one abstract gate output (constant 1 included); C one selector per sink; no technology cost',metadata:'C number of distinct priority orders; ideal receiver failure tag separate for central conditional',sinkReads:'D direct plus configured forwarded observations; disabled observations known zero',tie:'min slots then X gate outputs, upstream XOR outputs, relay flag bits, central slots; no weighted cross-resource objective'}};
}
console.log(JSON.stringify(enumerate(),null,2));
