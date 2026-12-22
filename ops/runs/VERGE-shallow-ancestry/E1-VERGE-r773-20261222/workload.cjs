const fs=require('fs');
function run(spec){
 const rows=[];let oracleOps=0;const t=spec.tariff;
 for(const f of spec.fixtures){
  const n=f.parents.length, closure=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j||f.parents[i].includes(j)));
  oracleOps+=n*n;for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){closure[i][j]=closure[i][j]||(closure[i][k]&&closure[k][j]);oracleOps++}
  for(const workload of ["stationary","switching"])for(const source of ["valid","unavailable","malformed","mismatch","untrusted"])for(const arm of spec.arms){
   let cache=new Map(f.keep.map(i=>[i,f.parents[i]])),c={retention:cache.size,reads:0,requests:0,verify:0,denial:0,invalidation:0,endpoints:0},answers=[],peak=cache.size;
   const acquire=(i)=>{
    c.requests++;c.verify++;
    const packet=source==="unavailable"?null:{id:source==="mismatch"?((i+1)%n):i,parents:source==="malformed"?[n]:f.parents[i].slice(),trusted:source!=="untrusted"};
    if(!packet||!packet.trusted||packet.id!==i||!Array.isArray(packet.parents)||packet.parents.some(p=>!Number.isInteger(p)||p<0||p>=i)){c.denial++;return false}
    cache.set(i,packet.parents);peak=Math.max(peak,cache.size);return true
   };
   for(let q=0;q<8;q++){
    if(q===4){for(const i of [...cache.keys()])if(!f.keep.includes(i)){cache.delete(i);c.invalidation++}}
    if(arm==="full"&&(q===0||q===4))for(let i=0;i<n;i++)if(!cache.has(i))acquire(i);
    const [a,b]=f.pairs[workload==="stationary"?0:q%2];c.endpoints+=2;
    if(!cache.has(a)||!cache.has(b))throw Error("endpoint");
    let stack=[b],seen=new Set(),unknown=false,yes=false;
    while(stack.length){const v=stack.pop();if(v===a){yes=true;break}if(seen.has(v))continue;seen.add(v);
     if(!cache.has(v)&&arm==="targeted")acquire(v);
     if(!cache.has(v)){unknown=true;continue}
     for(const p of cache.get(v)){c.reads++;stack.push(p)}
    }
    const answer=yes?"yes":unknown?"unknown":"no",truth=closure[b][a];
    if(answer!=="unknown"&&(answer==="yes")!==truth)throw Error("definitive error "+f.name);
    answers.push({a,b,answer,truth});c.retention+=cache.size
   }
   const cost=c.retention*t.initial_and_per_query_retained_object+c.reads*t.parent_read+c.requests*t.request+c.verify*t.verification+c.denial*t.denial+c.invalidation*t.invalidation_per_acquired_object+c.endpoints;
   rows.push({fixture:f.name,workload,source,arm,answers,cost,counts:c,peak,exact:answers.filter(x=>x.answer!=="unknown").length})
  }
 }
 return {rows,oracleOps,tariffTotal:rows.reduce((s,r)=>s+r.cost,0),queries:rows.reduce((s,r)=>s+r.answers.length,0),maxRowCost:Math.max(...rows.map(r=>r.cost)),definitiveErrors:0}
}
console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(__dirname+'/RESERVATION-02.json','utf8'))),null,2));
