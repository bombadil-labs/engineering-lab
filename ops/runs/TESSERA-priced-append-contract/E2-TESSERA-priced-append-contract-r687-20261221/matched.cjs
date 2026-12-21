function matched(){
 const groupCap=200000, prior=131072, groups=[], n=16;let global=0,maxBits=0;
 for(const policy of ["stationary","changed"]){
  let total=0, ledger={}, rows=[], cursor=null, failure=null;
  const tick=(a,k,v)=>{if(!Number.isSafeInteger(v)||v<0)throw Error("meter");total+=v;global+=v;ledger[a]??={};ledger[a][k]=(ledger[a][k]||0)+v;if(total>groupCap)throw Error("cap");};
  const serial=(a,x)=>{const s=JSON.stringify(x);tick(a,"serialization_bytes",s.length);return s;};
  function mul(a,x,y){let w=x.toString(2).length+y.toString(2).length;tick(a,"arithmetic_width",w);if(w>4096)throw Error("width");let z=x*y;maxBits=Math.max(maxBits,z.toString(2).length);return z;}
  function make(a,w,k){tick(a,"construct",32+8*k);let c=[];for(let l=1;l<=k;l++){let z=[0,0,0,0];for(let i=l;i<w.length;i++){tick(a,"construct_pair",6);z[2*Number(w[i-l])+Number(w[i])]++;}c.push(z);}return {k,n:w.length,p:w.slice(0,k),q:w.slice(-k),c};}
  function valid(a,s){tick(a,"structural_validation",128);return s&&[1,2].includes(s.k)&&Number.isInteger(s.n)&&s.n>=0&&s.n<=16&&/^[01]*$/.test(s.p)&&/^[01]*$/.test(s.q)&&s.p.length===Math.min(s.n,s.k)&&s.q.length===s.p.length&&(s.n>=2*s.k||s.p.slice(s.n-s.q.length)===s.q.slice(0,2*s.p.length-s.n))&&s.c.length===s.k&&s.c.every((c,i)=>c.length===4&&c.every(x=>Number.isInteger(x)&&x>=0)&&c.reduce((a,b)=>a+b,0)===Math.max(0,s.n-i-1));}
  function join(a,x,y){tick(a,"join",32);if(!valid(a,x)||!valid(a,y)||x.k!==y.k||x.n+y.n>16)throw Error("join");let c=[];for(let l=1;l<=x.k;l++){tick(a,"join_cells",12);let z=x.c[l-1].map((v,i)=>v+y.c[l-1][i]);for(let d=1;d<=l;d++){tick(a,"boundary_guard",4);if(d<=x.n&&l-d<y.n){tick(a,"boundary_reads_increment",6);z[2*Number(x.q[x.q.length-d])+Number(y.p[l-d])]++;}}c.push(z);}return {k:x.k,n:x.n+y.n,p:(x.p+y.p).slice(0,x.k),q:(x.q+y.q).slice(-x.k),c};}
  function ratio(a,c){let p=1n,q=1n;for(let r=0;r<2;r++){tick(a,"producer_row",4);let s=c[2*r]+c[2*r+1];for(let i=0;i<s;i++)p=mul(a,p,BigInt(s));}for(let v of c){tick(a,"producer_cell",2);for(let i=0;i<v;i++)q=mul(a,q,BigInt(v));}return [p,q];}
  function oracle(w,l){let a="oracle",c=[0,0,0,0],ex={};tick(a,"setup",24);for(let i=0;i+l<w.length;i++){tick(a,"positional_pair",8);c[(w.charCodeAt(i)-48)*2+w.charCodeAt(i+l)-48]++;}
   function fact(v,sign){let x=v;for(let d=2;d<=x;d++){tick(a,"trial_division",4);while(x%d===0){tick(a,"factor_update",6);ex[d]=(ex[d]||0)+sign*v;x/=d;}}}for(let r=0;r<2;r++){tick(a,"row",4);fact(c[2*r]+c[2*r+1],1);}for(let v of c){tick(a,"cell",2);fact(v,-1);}let p=1n,q=1n;for(let d of Object.keys(ex)){tick(a,"exponent",4);for(let i=0;i<Math.abs(ex[d]);i++)if(ex[d]>0)p=mul(a,p,BigInt(d));else q=mul(a,q,BigInt(d));}return {c,p,q};}
  let arms=["raw","lag1","dual","upgrade"],state={},peak={},archive="",oracleWord="";
  try{
   // Conservative bound per group: 4 arms x sum(512+32*i+8*i*i)
   // + oracle sum(256+40*i+32*i*i) + 4096 upgrade + 24576 setup, recording,
   // serialization and extra fixed validation margin. 98,048+57,408+4,096+24,576=184,128 < 200,000.
   // Each count product <= i^i, bit width <= 4*i+1; oracle reconstructed
   // numerator/denominator each have <=4*i prime-factor multiplicities.
   // Reserve full group, not actual measured count. Storage envelope 1 MiB.
   tick("setup","source_and_group_setup",8192);
   for(let a of arms){state[a]=a==="raw"?"":make(a,"",a==="dual"?2:1);peak[a]=0;}
   for(let i=1;i<=n;i++){
    cursor={i,arm:null};const ch="0",l=policy==="changed"&&i>8&&i%2===1?2:1;
    oracleWord+=ch;archive+=ch;tick("archive","acquisition_and_append",2);tick("oracle","fixture_acquisition",1);
    let o=oracle(oracleWord,l);
    for(let a of arms){
     cursor.arm=a;tick(a,"acquisition",1);let s=state[a];let status="ok",c=null,r=null;
     if(a==="raw"){s+=ch;tick(a,"raw_append",1);let z=[0,0,0,0];for(let j=l;j<s.length;j++){tick(a,"raw_pair",6);z[2*Number(s[j-l])+Number(s[j])]++;}c=z;}
     else {s=join(a,s,make(a,ch,s.k));if(a==="upgrade"&&l>s.k){tick(a,"upgrade_gate",32);tick(a,"archive_reacquisition",archive.length);let v=make(a,archive,1);if(serial(a,v)!==serial(a,s))throw Error("upgrade mismatch");s=make(a,archive,2);}
      tick(a,"query_guard",8);if(!valid(a,s))throw Error("invalid");if(l>s.k)status="refused";else c=s.c[l-1];}
     state[a]=s;let bytes=serial(a,s).length;peak[a]=Math.max(peak[a],bytes);
     if(status!=="refused"){if(serial(a,c)!==serial(a,o.c))throw Error("count mismatch");if(i<=l)status="undefined";else {r=ratio(a,c);tick(a,"audit_setup",8);if(mul(a,r[0],o.q)!==mul(a,r[1],o.p))throw Error("ratio mismatch");}}
     else if(a!=="lag1"||l!==2)throw Error("unexpected refusal");
     rows.push({i,l,a,status,c,bytes,archiveBytes:a==="upgrade"?archive.length:0});tick("record","row_bytes",JSON.stringify(rows[rows.length-1]).length);
    }
   }
   tick("record","ledger_bytes",JSON.stringify(ledger).length+512);
  }catch(e){failure=String(e);}
  groups.push({policy,source:"available",reservation:groupCap,actual:total,ledger,rows,peak,archiveFinalBytes:archive.length,cursor,failure,complete:!failure&&rows.length===64});
  if(failure)break;
 }
 return {prior,groupCap,global,reserved:prior+groupCap*2,maxBits,groups,complete:groups.length===2&&groups.every(x=>x.complete),storageEnvelopeBytes:1048576,next:"source-unavailable groups; remaining reservation 218928"};
}
console.log(JSON.stringify(matched(),null,2));
