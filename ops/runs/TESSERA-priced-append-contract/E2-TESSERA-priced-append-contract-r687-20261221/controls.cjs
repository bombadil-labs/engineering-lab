function controls(){
  const cap=131072, perCase=4096, ledger={}, rows=[]; let total=0, begin=0, maxBits=0, current="";
  function tick(k,n){if(!Number.isSafeInteger(n)||n<0)throw Error("bad meter");ledger[k]=(ledger[k]||0)+n;total+=n;if(total>cap||current&&total-begin>perCase)throw Error("resource guard "+current);}
  function eq(a,b){let x=JSON.stringify(a),y=JSON.stringify(b);tick("serialization_comparison_bytes",x.length+y.length+2);return x===y;}
  function valid(s){tick("structural_validation",128);return s&&[1,2].includes(s.k)&&Number.isSafeInteger(s.n)&&s.n>=0&&s.n<=4&&typeof s.p==="string"&&typeof s.q==="string"&&/^[01]*$/.test(s.p)&&/^[01]*$/.test(s.q)&&s.p.length===Math.min(s.n,s.k)&&s.q.length===s.p.length&&(! (s.n<2*s.k) || s.p.slice(s.n-s.q.length)===s.q.slice(0,2*s.p.length-s.n))&&Array.isArray(s.c)&&s.c.length===s.k&&s.c.every((c,i)=>Array.isArray(c)&&c.length===4&&c.every(x=>Number.isSafeInteger(x)&&x>=0)&&c.reduce((a,b)=>a+b,0)===Math.max(0,s.n-i-1));}
  function make(w,k){tick("acquisition_bytes",w.length);tick("construction",20+8*k);let c=[];for(let l=1;l<=k;l++){let a=[0,0,0,0];for(let i=l;i<w.length;i++){tick("construction_pair",6);a[2*Number(w[i-l])+Number(w[i])]++;}c.push(a);}return {k,n:w.length,p:w.slice(0,k),q:w.slice(Math.max(0,w.length-k)),c};}
  function join(a,b){tick("join_header",32);if(!valid(a)||!valid(b)||a.k!==b.k||a.n+b.n>4)return null;let k=a.k,c=[];for(let l=1;l<=k;l++){tick("join_cells",12);let z=a.c[l-1].map((v,i)=>v+b.c[l-1][i]);for(let d=1;d<=l;d++){tick("boundary_guard",4);if(d<=a.n&&l-d<b.n){tick("boundary_reads_increment",6);z[2*Number(a.q[a.q.length-d])+Number(b.p[l-d])]++;}}c.push(z);}return {k,n:a.n+b.n,p:(a.p+b.p).slice(0,k),q:(a.q+b.q).slice(-k),c};}
  function mul(a,b){let wa=a.toString(2).length,wb=b.toString(2).length;tick("arithmetic_width",wa+wb);if(wa+wb>4096)throw Error("width");let z=a*b;maxBits=Math.max(maxBits,z.toString(2).length);return z;}
  function ratio(c){let p=1n,q=1n;for(let r=0;r<2;r++){tick("producer_row",4);let s=c[2*r]+c[2*r+1];for(let i=0;i<s;i++)p=mul(p,BigInt(s));}for(let v of c){tick("producer_cell",2);for(let i=0;i<v;i++)q=mul(q,BigInt(v));}return [p,q];}
  function query(s,l){tick("query_guard",8);if(!valid(s)||!Number.isInteger(l)||l<1||l>s.k)return {status:"refused"};let c=s.c[l-1];if(s.n<=l)return {status:"undefined",c};return {status:"ok",c,r:ratio(c)};}
  function oracle(w,l){tick("oracle_setup",24);let c=[0,0,0,0];for(let i=0;i+l<w.length;i++){tick("oracle_positional_pair",8);let x=w.charCodeAt(i)-48,y=w.charCodeAt(i+l)-48;c[x*2+y]++;}let ex={};function fact(v,sign){let a=v;for(let d=2;d<=a;d++){tick("oracle_trial_division",4);while(a%d===0){tick("oracle_factor_update",6);ex[d]=(ex[d]||0)+sign*v;a/=d;}}}for(let r=0;r<2;r++){tick("oracle_row",4);fact(c[r*2]+c[r*2+1],1);}for(let v of c){tick("oracle_cell",2);fact(v,-1);}let p=1n,q=1n;for(let d of Object.keys(ex)){tick("oracle_exponent",4);for(let i=0;i<Math.abs(ex[d]);i++)if(ex[d]>0)p=mul(p,BigInt(d));else q=mul(q,BigInt(d));}return {c,p,q};}
  function compare(s,w,l){let q=query(s,l),o=oracle(w,l);return eq(q.c,o.c)&&(w.length<=l?q.status==="undefined":q.status==="ok"&&mul(q.r[0],o.q)===mul(q.r[1],o.p));}
  function upgrade(s,source,version){tick("upgrade_gate",32);if(!valid(s)||s.k!==1||!source||source.version!==version||typeof source.word!=="string"||source.word.length!==s.n||!/^[01]*$/.test(source.word))return null;let check=make(source.word,1);if(!eq(check,s))return null;return make(source.word,2);}
  let tests=[
   ["empty",()=>compare(make("",1),"",1)],
   ["singleton",()=>compare(make("1",2),"1",2)],
   ["empty-left",()=>compare(join(make("",2),make("1",2)),"1",1)],
   ["empty-right",()=>compare(join(make("0",2),make("",2)),"0",2)],
   ["singleton-cross",()=>compare(join(make("0",2),make("1",2)),"01",1)],
   ["lag2-cross",()=>compare(join(make("00",2),make("10",2)),"0010",2)],
   ["lag-zero",()=>query(make("01",1),0).status==="refused"],
   ["lag-negative",()=>query(make("01",1),-1).status==="refused"],
   ["lag-unsupported",()=>query(make("01",1),2).status==="refused"],
   ["lag-fractional",()=>query(make("01",2),1.5).status==="refused"],
   ["mismatch-k",()=>join(make("0",1),make("1",2))===null],
   ["negative-count",()=>!valid({...make("01",1),c:[[-1,2,0,0]]})],
   ["fractional-count",()=>!valid({...make("01",1),c:[[0.5,0.5,0,0]]})],
   ["wrong-count-total",()=>!valid({...make("01",1),c:[[0,0,0,0]]})],
   ["wrong-count-shape",()=>!valid({...make("01",1),c:[[1]]})],
   ["negative-length",()=>!valid({...make("01",1),n:-1})],
   ["wrong-boundary-length",()=>!valid({...make("01",1),p:"01"})],
   ["wrong-boundary-symbol",()=>!valid({...make("01",1),q:"x"})],
   ["inconsistent-overlap",()=>!valid({...make("0",2),q:"1"})],
   ["collision",()=>{let a=make("0010",1),b=make("0100",1),x=make("0010",2),y=make("0100",2);return eq(a,b)&&compare(x,"0010",2)&&compare(y,"0100",2)&&!eq(x.c[1],y.c[1]);}],
   ["missing-source",()=>upgrade(make("0010",1),null,1)===null],
   ["stale-source",()=>upgrade(make("0010",1),{version:0,word:"0010"},1)===null],
   ["inconsistent-source",()=>upgrade(make("0010",1),{version:1,word:"0000"},1)===null],
   ["matching-source",()=>compare(upgrade(make("0010",1),{version:1,word:"0010"},1),"0010",2)],
   ["feasible-forgery-not-authenticated",()=>{let a=make("0000",1),b=make("0010",1);return valid(a)&&valid(b)&&a.n===b.n&&a.p===b.p&&a.q===b.q&&!eq(a.c,b.c);}],
   ["same-version-collision-not-authenticated",()=>{let s=make("0010",1),u=upgrade(s,{version:1,word:"0100"},1);return u!==null&&compare(u,"0100",2)&&!eq(u.c[1],make("0010",2).c[1]);}]
  ];
  // Conservative named model: max n=4,k=2; at most 12 routine calls per
  // case, worst fixed routine <=128 plus <=24 pair/boundary units per lag.
  // Worst arithmetic count <= 24 multiplications of <=16-bit operands;
  // allow 4096/case including small serialization, and 24 Ki units setup.
  // Explicit guard; no physical CPU/memory claim. Full reservation retained.
  if(tests.length*perCase+24576>cap)throw Error("preflight");
  tick("setup_and_source_serialization_reservation",24576);
  for(let [name,fn] of tests){current=name;begin=total;let pass=fn();tick("result_record_bytes",name.length+32);rows.push({name,pass,units:total-begin});if(!pass)break;}
  current="";tick("ledger_serialization_bytes",JSON.stringify(rows).length+JSON.stringify(ledger).length+512);
  return {cap,perCase,total,ledger,rows,maxBits,complete:rows.length===tests.length&&rows.every(x=>x.pass),next:"matched workloads, first n=16 chunk=1 all-zero stationary and changed, separately precharge each full group",storageEnvelopeBytes:1048576};
}
console.log(JSON.stringify(controls(),null,2));
