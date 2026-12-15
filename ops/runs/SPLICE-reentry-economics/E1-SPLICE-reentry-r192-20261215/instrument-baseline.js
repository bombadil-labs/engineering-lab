const fs=require('node:fs');
function instrument(source, expected) {
  const head=source.slice(source.indexOf("  const mod="),source.indexOf("  let terms="));
  const tail=source.slice(source.indexOf("  function rng("),source.indexOf("  let trajectories="));
  let body=head+tail;
  const changes=[
    ["Number((x>>BigInt(i))&1n)","Number(op('and',op('shr',x,BigInt(i)),1n))"],
    ["(1n<<BigInt(L))-1n","op('sub',op('shl',1n,BigInt(L)),1n)"],
    ["x|=1n<<BigInt(mod(r.a+2*j,L))","x=op('or',x,op('shl',1n,BigInt(mod(r.a+2*j,L))))"],
    ["d>0n","op('gt',d,0n)"],
    ["d===1n","op('eq',d,1n)"],
    ["(d-1n).toString(2).length","op('sub',d,1n).toString(2).length"],
    ["(1n<<BigInt(bits))-1n","op('sub',op('shl',1n,BigInt(bits)),1n)"],
    ["for(;;){let x=0n;","for(;;){extra.rejectionIterations++;let x=0n;"],
    ["x=(x<<32n)|word()","x=op('or',op('shl',x,32n),word())"],
    ["x&=m;if(x<d)return x","x=op('and',x,m);if(op('lt',x,d))return x"],
    ["q=d-BigInt(eN),den=d**BigInt(L),zero=q**BigInt(L)","q=op('sub',d,BigInt(eN)),den=op('pow',d,BigInt(L)),zero=op('pow',q,BigInt(L))"],
    ["q**BigInt(i)*BigInt(eN)*d**BigInt(L-i-1)","op('mul',op('mul',op('pow',q,BigInt(i)),BigInt(eN)),op('pow',d,BigInt(L-i-1)))"],
    ["w.reduce((a,b)=>a+b,0n)===den-zero","op('eq',w.reduce((a,b)=>op('add',a,b),0n),op('sub',den,zero))"],
    ["nonzero:den-zero","nonzero:op('sub',den,zero)"],
    ["function setup(L,eN,eD){","function setup(L,eN,eD){extra.cacheBuilds++;extra.cachePeakEntries=Math.max(extra.cachePeakEntries,L+4);"],
    ["draw(4n)<BigInt(b)","op('lt',draw(4n),BigInt(b))"],
    ["draw(BigInt(eD))<BigInt(eN)","op('lt',draw(BigInt(eD),),BigInt(eN))"],
    ["if(v)z|=1n<<BigInt(i)","if(v)z=op('or',z,op('shl',1n,BigInt(i)))"],
    ["r=fast?guard(x,L,c):null","r=fast?probe(x,L,c):null"],
    ["r=guard(x,L,c)","r=probe(x,L,c)"],
    ["draw(4n)<BigInt(q)","op('lt',draw(4n),BigInt(q))"],
    ["draw(cache.den)>=cache.zero","op('ge',draw(cache.den),cache.zero)"],
    ["while(v>=cache.w[i]){v-=cache.w[i]","while(op('ge',v,cache.w[i])){v=op('sub',v,cache.w[i])"],
    ["x^=1n<<BigInt(i)","x=op('xor',x,op('shl',1n,BigInt(i)))"],
    ["draw(cache.d)<BigInt(eN)","op('lt',draw(cache.d),BigInt(eN))"],
    ["x^=1n<<BigInt(j)","x=op('xor',x,op('shl',1n,BigInt(j)))"]
  ];
  for(const [a,b] of changes){if(!body.includes(a))throw Error("missing source anchor "+a);body=body.split(a).join(b)}
  const runner=new Function("op","extra",body+`\nfunction probe(x,L,c){extra.probes++;let r=guard(x,L,c);if(r)extra.successfulProbes++;return r}\nreturn trajectory;`);
  const prior=8737732, cap=40000000, reserve=0;
  let cost=prior, results=[], stop=null;
  const bitLength=x=>x===0n?1:x.toString(2).length;
  for(const row of expected.trajectories){
    for(const arm of ["raw","fast"]){
      const extra={bigIntOps:0,buckets:{},maxOperandBits:0,maxResultBits:0,rejectionIterations:0,cacheBuilds:0,cachePeakEntries:0,probes:0,successfulProbes:0};
      const op=(k,a,b)=>{
        let n=Math.max(bitLength(a),bitLength(b));extra.maxOperandBits=Math.max(extra.maxOperandBits,n);let bucket=n<=32?"1-32":n<=64?"33-64":n<=128?"65-128":n<=256?"129-256":n<=512?"257-512":n<=1024?"513-1024":">1024";let key=k+"/"+bucket;extra.buckets[key]=(extra.buckets[key]||0)+1;extra.bigIntOps++;
        let z;switch(k){case"add":z=a+b;break;case"sub":z=a-b;break;case"mul":z=a*b;break;case"pow":z=a**b;break;case"shl":z=a<<b;break;case"shr":z=a>>b;break;case"and":z=a&b;break;case"or":z=a|b;break;case"xor":z=a^b;break;case"eq":z=a===b;break;case"gt":z=a>b;break;case"lt":z=a<b;break;case"ge":z=a>=b;break;default:throw Error(k)}if(typeof z==="bigint")extra.maxResultBits=Math.max(extra.maxResultBits,bitLength(z));return z
      };
      // Conservative per-fixture preflight: bound the nonrandom work, then
      // enforce the remaining total with an operation counter during execution.
      if(cost+500000>cap){stop="500000-operation preflight reserve reached";return {prior,cap,cost,results,stop}}
      const {L,P,name,startName,seed}=row;const eN=name==="zero"?0:1,eD=name==="zero"?1:name==="rare"?32*L:4;
      let start=1n;if(startName!=="singleton"){start=0n;for(let j=0;j<L;j+=2)start|=1n<<BigInt(2*j%L)}
      const actual=runner(op,extra)(L,P,eN,eD,seed,start,arm==="fast");
      const same=JSON.stringify(actual)===JSON.stringify(row[arm]);
      const c=actual.c, logical=c.reads+c.writes+c.guardReads+c.conditionalScans+c.labelUpdates;
      const charge=logical+c.randomWords+extra.bigIntOps+extra.rejectionIterations+extra.cacheBuilds+extra.probes+extra.successfulProbes;
      cost+=charge;results.push({L,P,name,startName,seed,arm,same,logical,randomWords:c.randomWords,charge,extra});
      if(!same||cost>cap){stop=!same?"baseline mismatch":"budget exceeded";return {prior,cap,cost,results,stop}}
    }
  }
  return {prior,cap,cost,results,stop};
}
console.log(JSON.stringify(instrument(fs.readFileSync(process.argv[2],'utf8'),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
