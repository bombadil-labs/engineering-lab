// node coordinate-n12-powers-suffix.cjs /directory/containing/frozen/source-and-ledger-pairs
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const pins=[
  {
    "stem": "path-n12-powers-merge",
    "sourceCommit": "1cc3787662d84e8dff0e5f633f2caa865351f7f8",
    "ledgerCommit": "ad0782bfe25a7928fc40b5f63764c0794872bd68",
    "sourceBlob": "4a07ff06ed9d5a365bfd697a900979385dce988d",
    "ledgerBlob": "5a9e97dd096c24cfd6ed1f5fb3100ab3c54ff70f"
  },
  {
    "stem": "path-n12-powers-second",
    "sourceCommit": "e332500657bc2b0ec0224e905b60e906b6d684cd",
    "ledgerCommit": "949c61a877a9fa88a0b3f0700d6b6a0d975ab989",
    "sourceBlob": "4456f37cbc5ab326a50d7bc1569c7d5fd5cf6223",
    "ledgerBlob": "135d9a6ee9051ccb89f7e8557c65c6fcad187229"
  }
];
function audit(inputs){
 const n=12,cap=100000;let visits=0,terms=0,planned=0,rows=[],controls=[],failure=null;
 const ck=(v,m)=>{if(!v)throw Error(m)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),decode=(x,o)=>Array.from({length:n},(_,i)=>(x>>(o==="MSB"?n-1-i:i))&1),encode=(a,o)=>a.reduce((s,v,i)=>s+v*2**(o==="MSB"?n-1-i:i),0),flip=x=>encode(decode(x,"MSB"),"LSB"),transport=r=>({...r,x:flip(r.x),y:flip(r.y),D:flip(r.D)});
 function validate(r,o,declared){ck(o===declared&&["MSB","LSB"].includes(o),"convention");ck(r.n===undefined||r.n===n,"width");ck([r.x,r.y,r.D].every(x=>Number.isInteger(x)&&x>=0&&x<4096),"range");ck((r.x^r.y)===r.D,"xor");ck(Array.isArray(r.E)&&r.E.every(e=>e.length===3&&e.every(Number.isSafeInteger)&&e[0]>=0&&e[1]>=0&&e[0]<n&&e[1]<n&&e[0]!==e[1]),"edge");}
 function energy(E,A,B){let s=0;for(const [u,v,w] of E){terms++;s+=w*((A[u]===A[v]?1:-1)+(B[u]===B[v]?1:-1));}return s;}
 function en(r,o){const X=decode(r.x,o),Y=decode(r.y,o),D=decode(r.D,o),ids=D.flatMap((v,i)=>v?[i]:[]),F=r.E.filter(([u,v])=>D[u]&&D[v]),N=2**ids.length,K=F.reduce((s,[u,v,w])=>s+w*(X[u]===X[v]?1:-1),0),initial=energy(r.E,X,Y),table=[],support=[];let geo=0;for(let q=0;q<N;q++){if(++visits>cap)throw Error("cap");const A=X.slice(),B=Y.slice(),m=Array(n).fill(0);for(let j=0;j<ids.length;j++)if((q>>j)&1){const i=ids[j];A[i]=Y[i];B[i]=X[i];m[i]=1;}const a=encode(A,o),b=encode(B,o),h=energy(r.E,A,B);ck((a^b)===r.D,"candidate XOR");table.push([a,b,h]);if(h===initial){support.push(a);if(F.every(([u,v])=>m[u]===m[v]))geo++;}}table.sort((a,b)=>a[0]-b[0]);support.sort((a,b)=>a-b);return {N,K,Z:support.length,geo,initial,table,support};}
 const compact=a=>({N:a.N,K:a.K,Z:a.Z,geo:a.geo,initial:a.initial});
 function compare(a,b,ctx){ck(eq(a.table,b.table.map(([x,y,h])=>[flip(x),flip(y),h]).sort((x,y)=>x[0]-y[0])),ctx+" table");ck(eq(a.support,b.support.map(flip).sort((x,y)=>x-y)),ctx+" support");ck(eq(compact(a),compact(b)),ctx+" aggregates");}
 try{
 for(const {pin,source,ledger} of inputs){ck(source.includes("bit=i=>1<<(n-1-i)"),"source convention");const j=JSON.parse(ledger);ck(j.failure===null&&j.rows.length===1,"frozen row");const r=j.rows[0];validate(r,"MSB","MSB");ck(r.N===2**decode(r.D,"MSB").filter(Boolean).length,"preflight N");planned+=3*r.N*(1+(r.B?.samples?.length??0)+(r.C?.samples?.length??0));}ck(planned<=cap,"preflight cap");
 for(const {pin,ledger} of inputs){const r=JSON.parse(ledger).rows[0],t=transport(r);validate(t,"LSB","LSB");const A=en(r,"MSB"),B=en(t,"LSB"),C=en(r,"LSB");compare(A,B,pin.stem);const expected={K:r.K,N:r.N,Z:r.Z,geo:r.metrics.geo};for(const [k,v] of Object.entries(expected))ck(A[k]===v&&B[k]===v,pin.stem+" ledger "+k);const samples=[];for(const arm of ["B","C"])for(const s of r[arm]?.samples??[]){const x=flip(s.a),y=flip(s.b),rs={...r,x:s.a,y:s.b},ts={...t,x,y};validate(rs,"MSB","MSB");validate(ts,"LSB","LSB");const a=en(rs,"MSB"),b=en(ts,"LSB"),c=en(rs,"LSB");compare(a,b,pin.stem+" sample "+s.r);const good={member:A.support.includes(s.a),energy:a.initial,reverseCount:a.Z,xor:(s.a^s.b)===r.D,returns:a.support.includes(r.x)},equiv={member:B.support.includes(x),energy:b.initial,reverseCount:b.Z,xor:(x^y)===t.D,returns:b.support.includes(t.x)},wrong={member:C.support.includes(s.a),energy:c.initial,reverseCount:c.Z,xor:(s.a^s.b)===r.D,returns:c.support.includes(r.x)};ck(good.member&&good.xor&&good.returns&&good.energy===s.fullEnergy&&good.energy===A.initial&&good.reverseCount===s.reverseCount&&eq(good,equiv),"sample ledger "+pin.stem);ck(eq(a.support,A.support),"reverse support");samples.push({arm,rank:s.r,original:{a:s.a,b:s.b},transported:{a:x,b:y},good,equiv,wrong,reverseMasks:a.N,wrongCandidateEnergyDifferences:a.table.filter((v,i)=>v[2]!==c.table[i][2]).length});}
 rows.push({pin,n,convention:"MSB",edgeOrder:r.E,original:{x:r.x,y:r.y,D:r.D},transported:{x:t.x,y:t.y,D:t.D},msb:compact(A),lsb:compact(B),wrong:compact(C),wrongFields:Object.keys(expected).filter(k=>C[k]!==expected[k]),wrongCandidateEnergyDifferences:A.table.filter((v,i)=>v[2]!==C.table[i][2]).length,energyPairsMatched:A.N,supportMatched:A.Z,samples});
 for(const [name,fn] of [["wrong convention",()=>validate(r,"LSB","MSB")],["wrong width",()=>validate({...r,n:11},"MSB","MSB")],["range",()=>validate({...r,x:4096},"MSB","MSB")]]){let reason=null;try{fn()}catch(e){reason=String(e)}ck(reason,"metadata negative "+name);controls.push({stem:pin.stem,name,reason});}}
 ck(visits===planned,"actual planned");}catch(e){failure=String(e);}
 const s=rows.flatMap(r=>r.samples);return {rows,controls,plannedVisits:planned,candidateVisits:visits,fullPairEdgeTerms:terms,failure,summary:{rows:rows.length,masks:rows.reduce((z,r)=>z+r.energyPairsMatched,0),samples:s.length,reverseMasks:s.reduce((z,r)=>z+r.reverseMasks,0),wrongCandidateEnergyDifferences:rows.reduce((z,r)=>z+r.wrongCandidateEnergyDifferences,0),wrongReverseEnergyDifferences:s.reduce((z,r)=>z+r.wrongCandidateEnergyDifferences,0)},limitations:"Contributor audit; no original compiler rerun or reverse draw; logical verification counts only."};
}
const blob=b=>crypto.createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex');
const inputs=pins.map(pin=>{const a=fs.readFileSync(path.join(process.argv[2],pin.stem+'.js')),b=fs.readFileSync(path.join(process.argv[2],pin.stem+'.json'));if(blob(a)!==pin.sourceBlob||blob(b)!==pin.ledgerBlob)throw Error('pin mismatch');return {pin,source:a.toString('utf8'),ledger:b.toString('utf8')}});const result=audit(inputs);console.log(JSON.stringify(result,null,2));if(result.failure)process.exitCode=1;
