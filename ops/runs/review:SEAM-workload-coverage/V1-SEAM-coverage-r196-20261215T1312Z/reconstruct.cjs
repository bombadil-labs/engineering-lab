// Independent SEAM structural reconstruction. No submitted implementation imported.
function run(n,kind) {
  let pairs=[],s=0x51EA2026;
  if(kind==="lcg") {
    const draw=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s%n;};
    for(let j=0;j<256;j++)pairs.push([draw(),draw()]);
  } else if(n===16) {
    for(let j=0;j<256;j++){let k=kind==="forward"?j:(73*j+19)%256;pairs.push([k>>4,k%16]);}
  } else {
    for(let j=0;j<256;j++){const len=1+j%n,l=(73*j+19)%(n-len+1);pairs.push([l,l+len-1]);}
    if(kind==="reverse")pairs.reverse();
  }
  const oracle=new Uint8Array(2*n+1), eager=oracle.slice(), tree=new Uint8Array(n+2), ends=[];
  const hist={},intervals=new Set(),ordered=new Set();
  let sum=0,peak=0,transient=0,shift=0,ins=0,ew=0,fw=0,inc=0,cmp=0;
  const prefix=t=>{let k=t+1,v=0;while(k){v^=tree[k];k-=k&-k;}return v;};
  const eq=(a,b,msg)=>{if(a!==b)throw Error(msg+": "+a+" != "+b);};
  for(const [a,b] of pairs){
    const l=Math.min(a,b),r=Math.max(a,b)+1,prev=oracle.slice();
    ordered.add(a+","+b);intervals.add(l+","+r);hist[r-l]=(hist[r-l]||0)+1;
    for(let f=l;f<r;f++){for(const e of [f,n+f,n+f+1]){oracle[e]^=1;inc++;}eager[f]^=1;ew++;}
    eager[n+l]^=1;eager[n+r]^=1;ew+=2;
    for(const t of [l,r]){
      for(let k=t+1;k<=n+1;k+=k&-k){tree[k]^=1;fw++;}
      let j=0;while(j<ends.length&&ends[j]<t)j++;
      if(ends[j]===t){shift+=ends.length-j-1;ends.splice(j,1);}
      else{shift+=ends.length-j;ins++;ends.splice(j,0,t);}
      transient=Math.max(transient,ends.length);
    }
    sum+=ends.length;peak=Math.max(peak,ends.length);
    const fen=new Uint8Array(2*n+1),run=new Uint8Array(2*n+1);
    let old=0,par=0;
    for(let i=0;i<=n;i++){
      const f=prefix(i),e=ends.includes(i)?1:0;par^=e;
      if(i<n){fen[i]=f;run[i]=par;}fen[n+i]=f^old;run[n+i]=e;old=f;
    }
    eq(old,0,"Fenwick terminal parity");eq(par,0,"run terminal parity");
    for(const x of [eager,fen,run]){
      let changed=0;
      for(let i=0;i<2*n+1;i++){eq(x[i],oracle[i],"canonical label");const k=(2*i+1)%(2*n+1);eq(x[k],oracle[k],"permuted label");changed+=x[i]!==prev[i];cmp+=2;}
      eq(changed,r-l+2,"changed output size");
    }
  }
  return {n,kind,ordered:ordered.size,intervals:intervals.size,hist,mean:sum/256,peak,transient,shift,ins,runWrites:shift+ins,eagerWrites:ew,fenwickWrites:fw,incidences:inc,comparisons:cmp};
}
const rows=[16,64,256].flatMap(n=>["lcg","forward","reverse"].map(k=>run(n,k)));
for(let i of [4,7])for(let k of ["eagerWrites","fenwickWrites"])if(rows[i][k]!==rows[i+1][k])throw Error("reorder changed "+k);
if(typeof module!=="undefined"&&module.exports)module.exports=rows;
if(typeof console!=="undefined")console.log(JSON.stringify(rows,null,2));
