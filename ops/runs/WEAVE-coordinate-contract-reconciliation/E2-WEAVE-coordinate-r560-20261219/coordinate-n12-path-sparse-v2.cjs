// node coordinate-n12-path-sparse-v2.cjs /directory/with/pinned/source-and-ledger-pairs
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const pins=[
  [
    "path-n12",
    12,
    "99f9d8c1e20ba6331fcd1b289f05b4dab593ede4",
    "84a94113020d94054f16e39ba66cd0506546dd65",
    "d5ef01f3f4ee7d342fd2c2145a5d1f0e92afc75f",
    "f4e1bce335ebbfb9784f933a09a368544b305952",
    {
      "cursor": {
        "regime": "mixed",
        "D": 4095,
        "x": 2730
      },
      "error": "Error: whole-row preflight: need 3286982 remaining 2996110"
    }
  ],
  [
    "path-n12-sparse-powers",
    12,
    "c3c680409cf6698ecc63659dca38f245ceb1c883",
    "1c7d50ed49745b9ee4c5eb4cf47fd26537e8c463",
    "df9ec76838bae57d383039fa5b7084b6d16e42ad",
    "12998b445056b429afb59d12edf7ac5884b44be1",
    {
      "cursor": {
        "regime": "powers",
        "D": 4095,
        "x": 0
      },
      "error": "Error: whole-row preflight: need 8590441 remaining 1819862"
    }
  ]
];
function audit(pins,files){
 const cap=100000; let visits=0,terms=0,rows=[],controls=[],failure=null,planned=0,historicalStops=[];
 const check=(v,m)=>{if(!v)throw Error(m)};
 const decode=(x,n,o)=>Array.from({length:n},(_,i)=>Math.floor(x/2**(o==="MSB"?n-1-i:i))%2);
 const encode=(a,o)=>a.reduce((s,v,i)=>s+v*2**(o==="MSB"?a.length-1-i:i),0);
 const flip=(x,n)=>encode(decode(x,n,"MSB"),"LSB");
 const transfer=(r,n)=>({...r,x:flip(r.x,n),y:flip(r.y,n),D:flip(r.D,n)});
 function validate(r,n,o,declared){
  check(o===declared&&["MSB","LSB"].includes(o),"convention mismatch");
  check(Number.isInteger(n)&&n===12&&(r.n===undefined||r.n===n),"width mismatch");
  for(const x of [r.x,r.y,r.D])check(Number.isInteger(x)&&x>=0&&x<2**n,"coordinate width");
  check((r.x^r.y)===r.D,"input XOR");
  check(Array.isArray(r.E)&&r.E.every(e=>e.length===3&&e.every(Number.isSafeInteger)&&e[0]>=0&&e[1]>=0&&e[0]<n&&e[1]<n&&e[0]!==e[1]),"edge contract");
 }
 function energy(E,A,B){let s=0;for(const [u,v,w] of E){terms++;s+=w*((A[u]===A[v]?1:-1)+(B[u]===B[v]?1:-1))}return s}
 function enumerate(r,n,o){
  const X=decode(r.x,n,o),Y=decode(r.y,n,o),D=decode(r.D,n,o),ids=D.flatMap((d,i)=>d?[i]:[]),F=r.E.filter(([u,v])=>D[u]&&D[v]);
  check(X.every((v,i)=>(v^Y[i])===D[i]),"decoded XOR");
  const N=2**ids.length,K=F.reduce((s,[u,v,w])=>s+w*(X[u]===X[v]?1:-1),0),initial=energy(r.E,X,Y),table=[],support=[];let geo=0;
  for(let q=0;q<N;q++){
   if(++visits>cap)throw Error("candidate cap");
   const A=X.slice(),B=Y.slice(),m=Array(n).fill(0);
   for(let j=0;j<ids.length;j++)if(Math.floor(q/2**j)%2){const i=ids[j];A[i]=Y[i];B[i]=X[i];m[i]=1}
   const a=encode(A,o),b=encode(B,o),h=energy(r.E,A,B);
   check((a^b)===r.D,"candidate XOR");table.push([a,b,h]);
   if(h===initial){support.push(a);if(F.every(([u,v])=>m[u]===m[v]))geo++}
  }
  table.sort((a,b)=>a[0]-b[0]);support.sort((a,b)=>a-b);
  return {N,K,Z:support.length,geo,initial,table,support};
 }
 const compact=a=>({K:a.K,N:a.N,Z:a.Z,geo:a.geo,initial:a.initial});
 function compare(A,B,n,ctx){
  const mapped=B.table.map(([a,b,h])=>[flip(a,n),flip(b,n),h]).sort((a,b)=>a[0]-b[0]);
  check(JSON.stringify(A.table)===JSON.stringify(mapped),ctx+" full energy table transport");
  check(JSON.stringify(A.support)===JSON.stringify(B.support.map(a=>flip(a,n)).sort((a,b)=>a-b)),ctx+" support transport");
  check(JSON.stringify(compact(A))===JSON.stringify(compact(B)),ctx+" compact invariants");
 }
 try{
  for(let f=0;f<pins.length;f++){
   const [stem,n,,,,,stop]=pins[f],j=JSON.parse(files[f].ledgerText);
   check(files[f].sourceText.includes("bit=i=>1<<(n-1-i)"),stem+" source convention");
   check(j.failure?.error===stop.error&&Object.entries(stop.cursor).every(([k,v])=>j.failure?.cursor?.[k]===v),stem+" unexpected original stop");
   check(!j.rows.some(r=>Object.entries(stop.cursor).every(([k,v])=>r[k]===v)),stem+" historical failed row present");
   historicalStops.push({stem,stop:j.failure,rows:j.rows.length,used:j.used,cumulative:j.cumulative,cap:j.cap});
   for(const r of j.rows){validate(r,n,"MSB","MSB");const N=2**decode(r.D,n,"MSB").filter(Boolean).length;check(N===r.N,stem+" preflight N");planned+=3*N*(1+(r.B?.samples?.length??0)+(r.C?.samples?.length??0))}
  }
  check(planned<=cap,"preflight cap "+planned);
  for(let f=0;f<pins.length;f++){
   const [stem,n]=pins[f],j=JSON.parse(files[f].ledgerText);
   for(let i=0;i<j.rows.length;i++){
    const r=j.rows[i],t=transfer(r,n),ctx=stem+":"+i;
    validate(t,n,"LSB","LSB");
    const A=enumerate(r,n,"MSB"),B=enumerate(t,n,"LSB"),C=enumerate(r,n,"LSB");
    compare(A,B,n,ctx);
    const expected={K:r.K,N:r.N,Z:r.Z,geo:r.metrics.geo};
    for(const [k,v] of Object.entries(expected))check(A[k]===v&&B[k]===v,ctx+" ledger "+k);
    const samples=[];
    for(const arm of ["B","C"])for(const s of r[arm]?.samples??[]){
     const x=flip(s.a,n),y=flip(s.b,n),rS={...r,x:s.a,y:s.b},tS={...t,x,y};
     validate(rS,n,"MSB","MSB");validate(tS,n,"LSB","LSB");
     const a=enumerate(rS,n,"MSB"),b=enumerate(tS,n,"LSB"),c=enumerate(rS,n,"LSB");
     compare(a,b,n,ctx+" sample "+arm+":"+s.r);
     const good={member:A.support.includes(s.a),energy:a.initial,reverseCount:a.Z,xor:(s.a^s.b)===r.D,returns:a.support.includes(r.x)};
     const equiv={member:B.support.includes(x),energy:b.initial,reverseCount:b.Z,xor:(x^y)===t.D,returns:b.support.includes(t.x)};
     const wrong={member:C.support.includes(s.a),energy:c.initial,reverseCount:c.Z,xor:(s.a^s.b)===r.D,returns:c.support.includes(r.x)};
     check(good.member&&good.xor&&good.returns&&good.energy===s.fullEnergy&&good.energy===A.initial&&good.reverseCount===s.reverseCount&&JSON.stringify(good)===JSON.stringify(equiv),ctx+" sample ledger "+arm+":"+s.r);
     check(JSON.stringify(a.support)===JSON.stringify(A.support),ctx+" reverse shell");
     samples.push({arm,rank:s.r,original:{a:s.a,b:s.b},transported:{a:x,b:y},good,equiv,wrong,reverseMasks:a.N});
    }
    rows.push({stem,index:i,n,regime:r.regime??null,label:r.label??null,convention:"MSB",edgeOrder:r.E,original:{x:r.x,y:r.y,D:r.D},transported:{x:t.x,y:t.y,D:t.D},msb:compact(A),lsb:compact(B),wrong:compact(C),wrongFields:Object.keys(expected).filter(k=>C[k]!==expected[k]),energyPairsMatched:A.N,supportMatched:A.Z,samples});
    if(i===0)for(const [name,fn] of [["wrong convention",()=>validate(r,n,"LSB","MSB")],["contradictory width",()=>validate({...r,n:n-1},n,"MSB","MSB")],["out of range",()=>validate({...r,x:2**n},n,"MSB","MSB")]]){let reason=null;try{fn()}catch(e){reason=String(e)}check(!!reason,ctx+" negative "+name);controls.push({stem,index:i,name,reason})}
   }
  }
  check(visits===planned,"actual/planned visits mismatch");
 }catch(e){failure=String(e)}
 const cohorts=pins.map(([stem])=>{const a=rows.filter(r=>r.stem===stem),s=a.flatMap(r=>r.samples);return {stem,rows:a.length,masks:a.reduce((z,r)=>z+r.energyPairsMatched,0),support:a.reduce((z,r)=>z+r.supportMatched,0),wrong:Object.fromEntries(["K","N","Z","geo"].map(k=>[k,a.filter(r=>r.wrongFields.includes(k)).length])),wrongInitial:a.filter(r=>r.wrong.initial!==r.msb.initial).length,samples:s.length,reverseMasks:s.reduce((z,r)=>z+r.reverseMasks,0),wrongSample:Object.fromEntries(["member","energy","reverseCount","xor","returns"].map(k=>[k,s.filter(r=>r.wrong[k]!==r.good[k]).length]))}});
 return {pins,cohorts,rows,controls,historicalStops,plannedVisits:planned,candidateVisits:visits,fullPairEdgeTerms:terms,failure,limitations:"Contributor audit only; no new author replay or rank draw execution. Exact historical whole-row preflight stops retained; audit only emitted rows. Reverse shell enumeration checks feasibility and count, not actual compiler reverse transition. Logical verification counts not compiler tariffs. Stop at first unexplained mismatch."};
}
const dir=process.argv[2];if(!dir)throw Error("input directory required");
const blob=b=>crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");
const files=pins.map(([stem,n,sref,lref,sblob,lblob])=>{const s=fs.readFileSync(path.join(dir,stem+".js")),l=fs.readFileSync(path.join(dir,stem+".json"));if(blob(s)!==sblob||blob(l)!==lblob)throw Error("pin mismatch "+stem);return {sourceText:s.toString("utf8"),ledgerText:l.toString("utf8")}});
const result=audit(pins,files);console.log(JSON.stringify(result,null,2));if(result.failure)process.exitCode=1;
