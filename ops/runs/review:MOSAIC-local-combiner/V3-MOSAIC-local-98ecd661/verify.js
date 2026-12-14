// Each mask is a linear form on the two source bits.
const dot = (m,x) => ((m & x & 1) ^ ((m & x) >> 1));
const combine = (m,u,v) => (m&1 ? u : 0) ^ (m&2 ? v : 0);
const pop = m => (m&1) + ((m>>1)&1);
const counts = {};
for (const [kind, options] of Object.entries({A:4,B:16,C:2,D:4})) {
  const sums = {};
  for (let u=0;u<4;u++) for(let v=0;v<4;v++)
  for(let links=0;links<16;links++) for(let m=0;m<4;m++) for(let n=0;n<4;n++) {
    const upstream = Number(!!u)+Number(!!v)+pop(links)+pop(links>>2)+Number(!!m)+Number(!!n);
    const fw = [u,v,m,n].every(x=>pop(x)<=1);
    const p = links&4 ? u : 0, q = links&8 ? v : 0;
    const c0=combine(m,p,q), c1=combine(n,p,q);
    const bySink = [links&1 ? u:0, links&2 ? v:0].map(d=>{
      const good = {nominal:[],central:[],blind:[],both:[]};
      for(let fn=0;fn<options;fn++){
        const patterns=[];
        for(let fail=0;fail<4;fail++){
          const obs=[];
          for(let x=0;x<4;x++){
            const a= fail&1 ? 0:dot(c0,x), b=fail&2 ? 0:dot(c1,x);
            let y;
            if(kind==='A') y=combine(fn,a,b);
            if(kind==='B') y=(fn>>(a+2*b))&1;
            if(kind==='C') y=fn===0 ? (fail&1 ? b:a) : (fail&2 ? a:b);
            if(kind==='D') y=(fn&1 ? a:0)+(fn&2 ? 2*b:0);
            obs.push(2*y+dot(d,x));
          }
          patterns.push(obs);
        }
        const injective = patterns.map(obs=>new Set(obs).size===4);
        const cost=kind==='D'?pop(fn):Number(kind==='C'||fn!==0);
        if(injective[0]) good.nominal.push(cost);
        if(injective[3]) good.both.push(cost);
        if(injective.slice(0,3).every(Boolean)){
          good.central.push(cost);
          const fibers=new Map();let blind=true;
          for(const obs of patterns.slice(0,3))obs.forEach((y,x)=>{
            if(fibers.has(y)&&fibers.get(y)!==x)blind=false;
            fibers.set(y,x);
          });
          if(blind)good.blind.push(cost);
        }
      }
      return good;
    });
    for(const key of Object.keys(bySink[0])){
      const [left,right]=bySink.map(g=>g[key]);
      for(const subset of fw?['all','forwardUpstream']:['all']){
        const row=sums[key+'_'+subset]??={count:0,min:null};
        row.count+=left.length*right.length;
        if(left.length && right.length)row.min=Math.min(row.min??Infinity,upstream+Math.min(...left)+Math.min(...right));
      }
    }
  }
  counts[kind]=sums;
}
console.log(JSON.stringify(counts));
const pairs=[0,1,2,3];
for(const fault of ['none','slot0','slot1','both','slot0-stuck-high']){
  const rows=pairs.map(x=>{
    const a=x&1,b=x>>1,z=a^b;
    const p=fault==='slot0-stuck-high'?1:['slot0','both'].includes(fault)?0:z;
    const q=['slot1','both'].includes(fault)?0:z;
    return [a+2*(p|q), b+2*(p|q)];
  });
  console.log(fault,JSON.stringify(rows));
}
