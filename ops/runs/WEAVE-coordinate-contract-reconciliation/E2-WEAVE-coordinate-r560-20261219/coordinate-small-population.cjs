// node coordinate-small-population.cjs /directory/with/pinned/source-and-ledger-pairs
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const pins=[
  [
    "unit-n6",
    6,
    "7434539722b1b28bb2d7d212b7de9c58183de777",
    "b5627fd88a04ce12c9eeef1b0d1b74af27797584",
    "b31d14029295ab0552cb73f2ce0a892c36e8327e",
    "9563832a6b2aa1c222d11b0a416b984875c721d9"
  ],
  [
    "weighted-n6",
    6,
    "1e5e79947f25cd5040e02172f81981c2ecddf8a2",
    "ec563e98aca0f0afbb7b959e0859a2b912c89980",
    "0f87df40192f6267f6a591ea1ad8bc8865790b7a",
    "8a7bb86ad8d5e42c805a36e7525854b3039b1399"
  ],
  [
    "cycle-n6",
    6,
    "f239bb2d06182d798a32cf3d90cb2be5f908287e",
    "2e8ca0e97c2b81d281538cf42769673e4a5e4f92",
    "845181a537c4f173bf09a85c4c47b588d7667ade",
    "6fb0a646475fc172607595b524d9ed3c665921ad"
  ],
  [
    "path-n8",
    8,
    "a70694aa3cd5e27cf733861cd6dc46e1402d227f",
    "e27bd7e0f5e038fd64c63dafc7a1b430c8fc0356",
    "1d4493e8fae815b866ef772b4a43cb886c18d0a6",
    "cf35445e8598cb68c39bf5e0a73621bbc1bd40fc"
  ],
  [
    "cycle-n8",
    8,
    "624a8cd2c54a7172e95f65f63a1d182e0c43f215",
    "2248d3f6ff54abe79d5a45af6807daa4946efe5f",
    "43d8f847d28eda94ba057883ebf35364f0bab2d7",
    "eb87fb86ddc70c89ba14e3533a5c20bead7881bc"
  ]
];
const audit=function audit(pins,files){
 let visits=0,terms=0,rows=[],failure=null,controls=[];
 const check=(b,m)=>{if(!b)throw Error(m)};
 const decode=(x,n,o)=>Array.from({length:n},(_,i)=>Math.floor(x/2**(o==="MSB"?n-1-i:i))%2);
 const encode=(a,o)=>a.reduce((v,s,i)=>v+s*2**(o==="MSB"?a.length-1-i:i),0);
 const reverse=(x,n)=>encode(decode(x,n,"MSB"),"LSB");
 function validate(r,n,o,declared){
   check(o===declared&&["MSB","LSB"].includes(o),"convention mismatch");
   check(Number.isInteger(n)&&n>=1&&n<=8&&(r.n===undefined||r.n===n),"width mismatch");
   for(const v of [r.x,r.y,r.D])check(Number.isInteger(v)&&v>=0&&v<2**n,"width overflow");
   check((r.x^r.y)===r.D,"initial XOR");
   check(Array.isArray(r.E)&&r.E.every(e=>e.length===3&&e.every(Number.isSafeInteger)&&e[0]>=0&&e[1]>=0&&e[0]<n&&e[1]<n&&e[0]!==e[1]),"edge contract");
 }
 function energy(E,A,B){let s=0;for(const [u,v,w] of E){terms++;s+=w*((A[u]===A[v]?1:-1)+(B[u]===B[v]?1:-1))}return s}
 function enumerate(r,n,o){
   const X=decode(r.x,n,o),Y=decode(r.y,n,o),D=decode(r.D,n,o),ids=D.flatMap((d,i)=>d?[i]:[]),F=r.E.filter(([u,v])=>D[u]&&D[v]);
   check(X.every((v,i)=>(v^Y[i])===D[i]),"decoded XOR");
   const K=F.reduce((s,[u,v,w])=>s+w*(X[u]===X[v]?1:-1),0),initial=energy(r.E,X,Y),N=2**ids.length,table=[],support=[];let geo=0;
   for(let q=0;q<N;q++){
     if(++visits>100000)throw Error("candidate visit cap");
     const A=X.slice(),B=Y.slice(),m=Array(n).fill(0);
     ids.forEach((i,j)=>{if(Math.floor(q/2**j)%2){A[i]=Y[i];B[i]=X[i];m[i]=1}});
     const a=encode(A,o),b=encode(B,o),h=energy(r.E,A,B);
     check((a^b)===r.D,"candidate XOR");table.push([a,b,h]);
     if(h===initial){support.push(a);if(F.every(([u,v])=>m[u]===m[v]))geo++}
   }
   table.sort((a,b)=>a[0]-b[0]);support.sort((a,b)=>a-b);
   return {K,N,Z:support.length,geo,initial,table,support};
 }
 const compact=a=>({K:a.K,N:a.N,Z:a.Z,geo:a.geo,initial:a.initial});
 try{
  for(let f=0;f<pins.length;f++){
   const [stem,nominal]=pins[f],{sourceText,ledgerText}=files[f];
   check(stem==="cycle-n6"?sourceText.includes("bit=i=>1<<(5-i)"):stem==="unit-n6"?sourceText.includes("bit=(n,i)=>1<<(n-1-i)"):sourceText.includes("bit=i=>1<<(n-1-i)"),"source convention "+stem);
   const j=JSON.parse(ledgerText);
   check(!j.failure,"original ledger failure "+stem);
   for(let i=0;i<j.rows.length;i++){
    const r=j.rows[i],n=r.n??nominal,ctx=stem+":"+i;
    validate(r,n,"MSB","MSB");
    const t={...r,x:reverse(r.x,n),y:reverse(r.y,n),D:reverse(r.D,n)};
    validate(t,n,"LSB","LSB");
    const A=enumerate(r,n,"MSB"),B=enumerate(t,n,"LSB"),C=enumerate(r,n,"LSB");
    const BT=B.table.map(([a,b,h])=>[reverse(a,n),reverse(b,n),h]).sort((a,b)=>a[0]-b[0]);
    check(JSON.stringify(A.table)===JSON.stringify(BT),ctx+" per-candidate transport");
    check(JSON.stringify(A.support)===JSON.stringify(B.support.map(a=>reverse(a,n)).sort((a,b)=>a-b)),ctx+" support transport");
    const expected={K:r.K,N:r.N,Z:r.Z,geo:r.metrics.geo};
    for(const [k,v] of Object.entries(expected))check(A[k]===v&&B[k]===v,ctx+" ledger "+k);
    check((r.B?.samples??[]).length===0&&(r.C?.samples??[]).length===0,ctx+" unexpected sampled arm");
    rows.push({stem,index:i,n,label:r.label??null,regime:r.regime??null,convention:"MSB",edgeOrder:r.E,original:{x:r.x,y:r.y,D:r.D},transported:{x:t.x,y:t.y,D:t.D},msb:compact(A),lsb:compact(B),wrong:compact(C),wrongFields:Object.keys(expected).filter(k=>C[k]!==expected[k]),energyPairsMatched:A.N,supportMatched:A.Z});
    if(i===0||n!==nominal){
      for(const [name,fn] of [["wrong convention",()=>validate(r,n,"LSB","MSB")],["contradictory width",()=>validate({...r,n:n+1},n,"MSB","MSB")],["out of range coordinate",()=>validate({...r,x:2**n},n,"MSB","MSB")]]){
        let reason=null;try{fn()}catch(e){reason=String(e)}check(!!reason,ctx+" negative "+name);controls.push({stem,index:i,name,reason})
      }
    }
   }
  }
 }catch(e){failure=String(e)}
 const cohorts=pins.map(([stem])=>{const a=rows.filter(r=>r.stem===stem);return {stem,rows:a.length,masks:a.reduce((s,r)=>s+r.energyPairsMatched,0),support:a.reduce((s,r)=>s+r.supportMatched,0),wrong:Object.fromEntries(["K","N","Z","geo"].map(k=>[k,a.filter(r=>r.wrongFields.includes(k)).length])),wrongInitial:a.filter(r=>r.wrong.initial!==r.msb.initial).length,widths:[...new Set(a.map(r=>r.n))]}});
 return {pins,cohorts,rows,controls,candidateVisits:visits,fullPairEdgeTerms:terms,failure,limitations:"No author compiler replay this phase; array evaluator distinct from compiler but not independent contributor review. Counts are verification proxies, not construction tariffs; no sample rows in selected cohorts. Rechecks one prior cycle row; no new population."}
};
const dir=process.argv[2];if(!dir)throw Error("input directory required");
function blob(b){return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex")}
const files=pins.map(([stem,n,sref,lref,sblob,lblob])=>{const s=fs.readFileSync(path.join(dir,stem+".js")),l=fs.readFileSync(path.join(dir,stem+".json"));if(blob(s)!==sblob||blob(l)!==lblob)throw Error("pin mismatch "+stem);return {sourceText:s.toString("utf8"),ledgerText:l.toString("utf8")}});
const result=audit(pins,files);console.log(JSON.stringify(result,null,2));if(result.failure)process.exitCode=1;
