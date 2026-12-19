// Replay from exact pinned .js/.json pairs, named by stem, in input directory.
// node coordinate-prefix.cjs /path/to/pinned-files
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const pins=[
  {
    "stem": "cycle-n6",
    "n": 6,
    "source": "f239bb2d06182d798a32cf3d90cb2be5f908287e",
    "ledger": "2e8ca0e97c2b81d281538cf42769673e4a5e4f92",
    "sourceBlob": "845181a537c4f173bf09a85c4c47b588d7667ade",
    "ledgerBlob": "6fb0a646475fc172607595b524d9ed3c665921ad",
    "selector": {
      "regime": "unit",
      "D": 56,
      "x": 0,
      "y": 56
    }
  },
  {
    "stem": "path-n12-mixed-sampled",
    "n": 12,
    "source": "8ca1ba02311f4de1352d2f4d39e597e511a4ae12",
    "ledger": "706d42281e15c46456e75937f59a4ae8bbcd2884",
    "sourceBlob": "dffd2708ed577d5332c651e3eb456314cbbed392",
    "ledgerBlob": "aafdcf352b7384a69b5603ece7f1b5cb80a1151d",
    "selector": {
      "regime": "mixed",
      "D": 4095,
      "x": 3639,
      "y": 456
    }
  }
];
const audit=function audit(pins, files){
  let candidateVisits=0, edgeTerms=0;
  function check(ok,msg){if(!ok)throw Error(msg)}
  function valid(r,n,convention,expected){
    check(Number.isInteger(n)&&n>=1&&n<=12,"invalid width");
    check(convention===expected&&["MSB","LSB"].includes(convention),"convention mismatch");
    check(r.n===undefined||r.n===n,"explicit row width mismatch");
    for(const k of ["x","y","D"])check(Number.isInteger(r[k])&&r[k]>=0&&r[k]<2**n,"coordinate out of width: "+k);
    check((r.x^r.y)===r.D,"replica XOR mismatch");
    check(r.E.every(e=>e.length===3&&e.every(Number.isSafeInteger)&&e[0]>=0&&e[0]<n&&e[1]>=0&&e[1]<n&&e[0]!==e[1]),"edge contract");
  }
  function decode(a,n,order){return Array.from({length:n},(_,i)=>Math.floor(a/2**(order==="MSB"?n-1-i:i))%2)}
  function encode(v,order){return v.reduce((s,x,i)=>s+x*2**(order==="MSB"?v.length-1-i:i),0)}
  function transport(a,n){return encode(decode(a,n,"MSB"),"LSB")}
  function energy(E,a,b){let s=0;for(const [u,v,w] of E){edgeTerms++;s+=w*((a[u]===a[v]?1:-1)+(b[u]===b[v]?1:-1))}return s}
  function enumerate(r,n,order,x=r.x,y=r.y){
    const X=decode(x,n,order),Y=decode(y,n,order),D=decode(r.D,n,order),ids=D.flatMap((d,i)=>d?[i]:[]),E=r.E,F=E.filter(([u,v])=>D[u]&&D[v]);check(X.every((v,i)=>(v^Y[i])===D[i]),"array XOR");
    const K=F.reduce((s,[u,v,w])=>s+w*(X[u]===X[v]?1:-1),0), initial=energy(E,X,Y), support=[], all=[],N=2**ids.length;let geo=0;
    for(let q=0;q<N;q++){if(++candidateVisits>100000)throw Error("candidate cap");const A=X.slice(),B=Y.slice(),m=Array(n).fill(0);ids.forEach((i,j)=>{if(Math.floor(q/2**j)%2){A[i]=Y[i];B[i]=X[i];m[i]=1}});
      const h=energy(E,A,B),a=encode(A,order),b=encode(B,order);all.push([a,h]);if(h===initial){support.push(a);if(F.every(([u,v])=>m[u]===m[v]))geo++;check((a^b)===r.D,"enumerated XOR")}}
    support.sort((a,b)=>a-b);all.sort((a,b)=>a[0]-b[0]);return {K,N,Z:support.length,geo,initial,support,all};
  }
  const output=[];
  for(let k=0;k<pins.length;k++){const p=pins[k],f=files[k],j=JSON.parse(f.ledgerText);
    const r=j.rows.find(r=>Object.entries(p.selector).every(([k,v])=>r[k]===v));check(!!r,"missing selected row");const n=p.n;valid(r,n,"MSB","MSB");
    let log=[];new Function("console",f.sourceText)({log:v=>log.push(v)});check(log.length===1,"stdout arity");check(log[0]+"\n"===f.ledgerText,"author output not byte exact");
    const replay=JSON.parse(log[0]);check(!replay.failure,"author replay failure");
    const rL={...r,x:transport(r.x,n),y:transport(r.y,n),D:transport(r.D,n)};valid(rL,n,"LSB","LSB");
    const A=enumerate(r,n,"MSB"),B=enumerate(rL,n,"LSB"),C=enumerate(r,n,"LSB");
    const mapB=B.all.map(([a,h])=>[transport(a,n),h]).sort((a,b)=>a[0]-b[0]);check(JSON.stringify(mapB)===JSON.stringify(A.all),"per-mask energy transport");
    check(JSON.stringify(B.support.map(a=>transport(a,n)).sort((a,b)=>a-b))===JSON.stringify(A.support),"support transport");
    for(const [field,v] of Object.entries({K:r.K,N:r.N,Z:r.Z,geo:r.metrics.geo})){check(A[field]===v&&B[field]===v,"record mismatch "+field)}
    const samples=[];
    for(const s of [...(r.B?.samples??[]),...(r.C?.samples??[])]){const x=transport(s.a,n),y=transport(s.b,n);const ar=enumerate(r,n,"MSB",s.a,s.b),br=enumerate(rL,n,"LSB",x,y),cr=enumerate(r,n,"LSB",s.a,s.b);const good={member:A.support.includes(s.a),energy:ar.initial,reverseCount:ar.Z,xor:(s.a^s.b)===r.D},equiv={member:B.support.includes(x),energy:br.initial,reverseCount:br.Z,xor:(x^y)===rL.D},wrong={member:C.support.includes(s.a),energy:cr.initial,reverseCount:cr.Z,xor:(s.a^s.b)===r.D};check(good.member&&good.xor&&good.energy===s.fullEnergy&&good.reverseCount===s.reverseCount&&JSON.stringify(good)===JSON.stringify(equiv),"sample record or transport mismatch");samples.push({rank:s.r,a:s.a,b:s.b,transportedA:x,transportedB:y,good,equiv,wrong})}
    function compact(a){return {K:a.K,N:a.N,Z:a.Z,geo:a.geo,initial:a.initial}}
    const controls=[];for(const [name,fn] of [["wrong-declared-convention",()=>valid(r,n,"LSB","MSB")],["too-small-width",()=>valid(r,n-1,"MSB","MSB")],["explicit-row-width-mismatch",()=>valid({...r,n:n-1},n,"MSB","MSB")]]){let reason=null;try{fn()}catch(e){reason=String(e)}check(!!reason,"negative accepted "+name);controls.push({name,reason})}
    check(C.K!==A.K||C.Z!==A.Z||C.initial!==A.initial,"reflection negative did not discriminate");
    output.push({pin:p,sourceConvention:"vertex i -> bit n-1-i",edgeOrder:r.E,original:{x:r.x,y:r.y,D:r.D},transported:{x:rL.x,y:rL.y,D:rL.D},replay:{byteExactWithLF:true,rows:replay.rows.length,authorNamedOps:replay.used,failure:replay.failure},msb:compact(A),transportedLSB:compact(B),mismatchedLSB:compact(C),allCandidateEnergiesMatch:A.all.length,supportMatch:A.support.length,samples,controls,cycleEnergies:n===6?{msb:A.all,wrong:C.all}:undefined})
  }
  return {output,candidateVisits,fullPairEdgeTerms:edgeTerms,authorNamedOps:output.reduce((a,x)=>a+x.replay.authorNamedOps,0),limitations:"Two selected ledger rows, full original program replay of their cohorts; array oracle independent implementation but author E2 is not independent reviewer; no price or mixing claim; replay source is explicitly inspected and hash-bound."}
};
const dir=process.argv[2];if(!dir)throw Error("pass input directory");
function gitBlob(b){return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex")}
const files=pins.map(p=>{const s=fs.readFileSync(path.join(dir,p.stem+".js")),l=fs.readFileSync(path.join(dir,p.stem+".json"));if(gitBlob(s)!==p.sourceBlob||gitBlob(l)!==p.ledgerBlob)throw Error("pin mismatch");return {sourceText:s.toString("utf8"),ledgerText:l.toString("utf8")}});
console.log(JSON.stringify(audit(pins,files),null,2));
