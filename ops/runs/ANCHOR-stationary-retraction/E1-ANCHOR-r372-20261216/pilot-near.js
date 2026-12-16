function anchorPilot(){
  const prior=158532,cap=10000000-prior;let total=0,ledger={},peakBits=0;const rows=[];let cursor="";
  function tick(k,n=1){if(total+n>cap)throw Error("cap at "+cursor+" "+k);total+=n;ledger[k]=(ledger[k]||0)+n}
  function bits(a){return (a<0n?-a:a).toString(2).length}
  function guard(...a){if(a.some(x=>x>8192))throw Error("bit bound at "+cursor)}
  function rat(a,b=1n){a=BigInt(a);b=BigInt(b);if(!b)throw Error("division zero");if(b<0n){a=-a;b=-b}let x=a<0n?-a:a,y=b;while(y){tick("gcd_remainder");[x,y]=[y,x%y]}a/=x;b/=x;peakBits=Math.max(peakBits,bits(a),bits(b));return [a,b]}
  const Z=[0n,1n],O=[1n,1n];
  function add(a,b){tick("add");guard(Math.max(bits(a[0])+bits(b[1]),bits(b[0])+bits(a[1]))+1,bits(a[1])+bits(b[1]));return rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1])}
  function neg(a){tick("neg");return [-a[0],a[1]]}
  function sub(a,b){return add(a,neg(b))}
  function mul(a,b){tick("mul");guard(bits(a[0])+bits(b[0]),bits(a[1])+bits(b[1]));return rat(a[0]*b[0],a[1]*b[1])}
  function div(a,b){tick("div");guard(bits(a[0])+bits(b[1]),bits(a[1])+bits(b[0]));return rat(a[0]*b[1],a[1]*b[0])}
  function eq(a,b){tick("compare");return a[0]===b[0]&&a[1]===b[1]}
  function pos(a){tick("compare");return a[0]>0n}
  function abs(a){tick("compare");return a[0]<0n?neg(a):a}
  function arr(n,f){return Array.from({length:n},(_,i)=>{tick("coefficient_visit");return f(i)})}
  function mat(n,m,f){return arr(n,i=>arr(m,j=>{tick("materialize");return f(i,j)}))}
  function eye(n){return mat(n,n,(i,j)=>i===j?O:Z)}
  function sum(a){return a.reduce(add,Z)}
  function mm(a,b){return mat(a.length,b[0].length,(i,j)=>sum(arr(b.length,k=>mul(a[i][k],b[k][j]))))}
  function same(a,b){return a.length===b.length&&a.every((r,i)=>r.length===b[i].length&&r.every((v,j)=>eq(v,b[i][j])))}
  function assert(x,s){tick("validation");if(!x)throw Error("mismatch "+cursor+" "+s)}
  function trans(a){return mat(a[0].length,a.length,(i,j)=>a[j][i])}
  function rref(a,limit=a[0].length){let b=mat(a.length,a[0].length,(i,j)=>a[i][j]),piv=[],r=0;for(let c=0;c<limit&&r<b.length;c++){let k=r;while(k<b.length&&eq(b[k][c],Z))k++;if(k===b.length)continue;[b[k],b[r]]=[b[r],b[k]];let p=b[r][c];b[r]=arr(b[r].length,j=>div(b[r][j],p));for(let i=0;i<b.length;i++)if(i!==r){let d=b[i][c];if(!eq(d,Z))b[i]=arr(b[i].length,j=>sub(b[i][j],mul(d,b[r][j])))}piv.push(c);r++}return {b,piv}}
  function inv(a){let n=a.length,id=eye(n);let {b,piv}=rref(mat(n,2*n,(i,j)=>j<n?a[i][j]:id[i][j-n]),n);assert(piv.length===n,"singular");return mat(n,n,(i,j)=>b[i][j+n])}
  function nullcols(a){let {b,piv}=rref(a),n=a[0].length,free=arr(n,i=>i).filter(i=>!piv.includes(i));return mat(n,free.length,(i,j)=>i===free[j]?O:piv.includes(i)?neg(b[piv.indexOf(i)][free[j]]):Z)}
  function det(a){let n=a.length;if(!n)return O;let b=mat(n,n,(i,j)=>a[i][j]),d=O;for(let j=0;j<n;j++){let k=j;while(k<n&&eq(b[k][j],Z))k++;if(k===n)return Z;if(k!==j){[b[k],b[j]]=[b[j],b[k]];d=neg(d)}let p=b[j][j];d=mul(d,p);for(let i=j+1;i<n;i++){let q=div(b[i][j],p);for(let l=j+1;l<n;l++){tick("coefficient_visit");b[i][l]=sub(b[i][l],mul(q,b[j][l]))}b[i][j]=Z}}return d}
  function minor(a,i,j){return a.filter((_,k)=>k!==i).map(r=>r.filter((_,k)=>{tick("coefficient_visit");return k!==j}))}
  function interp(xs,ys){let n=xs.length,out=arr(n,()=>Z);for(let i=0;i<n;i++){let p=[O],d=O;for(let j=0;j<n;j++)if(i!==j){let q=arr(p.length+1,()=>Z);for(let k=0;k<p.length;k++){tick("coefficient_visit");q[k]=sub(q[k],mul(p[k],xs[j]));q[k+1]=add(q[k+1],p[k])}p=q;d=mul(d,sub(xs[i],xs[j]))}let c=div(ys[i],d);out=arr(n,k=>add(out[k],mul(c,p[k])))}return out}
  function A(P){let n=P.length,xs=arr(n+1,i=>rat(i+1,n+2)),Ds=[],Ns=[];for(const z of xs){let M=mat(n,n,(i,j)=>sub(i===j?O:Z,mul(sub(O,z),P[i][j])));Ds.push(det(M));Ns.push(mat(n,n,(i,j)=>mul(z,(i+j)%2?neg(det(minor(M,j,i))):det(minor(M,j,i)))))}let d=interp(xs,Ds),k=d.findIndex(v=>!eq(v,Z));assert(k>=0,"denominator");return {R:mat(n,n,(i,j)=>{let c=interp(xs,arr(xs.length,l=>Ns[l][i][j]));assert(c.slice(0,k).every(v=>eq(v,Z)),"numerator lower degree");return div(c[k],d[k])}),k}}
  function B(P){let n=P.length,L=mat(n,n,(i,j)=>sub(i===j?O:Z,P[i][j])),U=nullcols(L),d=U[0].length,cols=rref(L).piv,M=mat(n,n,(i,j)=>j<d?U[i][j]:L[i][cols[j-d]]),Mi=inv(M),V=mat(d,n,(i,j)=>Mi[i][j]);return {R:mm(U,V),U,V,d,rank:cols.length}}
  function C(P){let n=P.length,G=mat(n,n,(i,j)=>{tick("graph_traversal");return pos(P[j][i])||i===j});for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){tick("graph_traversal");G[i][j]=G[i][j]||(G[i][k]&&G[k][j])}let used=new Set(),classes=[];for(let i=0;i<n;i++)if(!used.has(i)){let c=arr(n,j=>j).filter(j=>{tick("graph_traversal");return G[i][j]&&G[j][i]});c.forEach(j=>used.add(j));if(c.every(j=>G[j].every((v,k)=>{tick("graph_traversal");return !v||c.includes(k)})))classes.push(c)}let tr=arr(n,i=>i).filter(i=>!classes.some(c=>c.includes(i))),d=classes.length,U=mat(n,d,()=>Z),V=mat(d,n,()=>Z);classes.forEach((c,l)=>{let m=c.length,L=mat(m,m,(i,j)=>i===m-1?O:sub(i===j?O:Z,P[c[i]][c[j]])),s=mm(inv(L),mat(m,1,i=>i===m-1?O:Z));c.forEach((v,i)=>{tick("materialize",2);U[v][l]=s[i][0];V[l][v]=O})});if(tr.length){let m=tr.length,Q=mat(m,m,(i,j)=>sub(i===j?O:Z,P[tr[i]][tr[j]])),H=mat(d,m,(i,j)=>sum(arr(classes[i].length,k=>P[classes[i][k]][tr[j]]))),X=mm(H,inv(Q));for(let i=0;i<d;i++)for(let j=0;j<m;j++){tick("materialize");V[i][tr[j]]=X[i][j]}}return {R:mm(U,V),U,V,classes,tr}}
  function fmt(a){return a[1]===1n?String(a[0]):a[0]+"/"+a[1]}
  function repr(a){return a.map(r=>r.map(fmt))}
  function size(a){let slots=0,bitPayload=0;for(const r of a)for(const v of r){tick("coefficient_visit");slots++;bitPayload+=bits(v[0])+bits(v[1])}return {slots,bitPayload}}
  function maxcol(a,b){let cols=arr(a[0].length,j=>sum(arr(a.length,i=>abs(sub(a[i][j],b[i][j])))));return cols.reduce((x,y)=>{tick("compare");guard(bits(x[0])+bits(y[1]),bits(y[0])+bits(x[1]));return x[0]*y[1]>=y[0]*x[1]?x:y},Z)}
  function snapshot(){return {total,ledger:{...ledger}}}
  function delta(s){return {total:total-s.total,ledger:Object.fromEntries(Object.entries(ledger).map(([k,v])=>[k,v-(s.ledger[k]||0)]).filter(([k,v])=>v))}}
  function timed(fn){let s=snapshot(),v=fn();return [v,delta(s)]}
  function test(name,P){cursor=name;let start=snapshot(),n=P.length;assert(P.every(r=>r.every(v=>!pos(neg(v))))&&trans(P).every(r=>eq(sum(r),O)),"stochastic");
    cursor=name+"/A";let [a,ca]=timed(()=>A(P));cursor=name+"/B";let [b,cb]=timed(()=>B(P));cursor=name+"/C";let [c,cc]=timed(()=>C(P)),R=a.R;cursor=name+"/verify";
    let [_,verify]=timed(()=>{assert(same(R,b.R)&&same(R,c.R),"agreement");assert(R.every(r=>r.every(v=>!pos(neg(v))))&&trans(R).every(r=>eq(sum(r),O)),"R stochastic");assert(same(mm(P,R),R)&&same(mm(R,P),R)&&same(mm(R,R),R)&&same(mm(R,b.U),b.U),"retraction");assert(a.k===b.d&&b.d===c.classes.length&&b.rank+b.d===n,"dimensions")});
    cursor=name+"/application";let applications=[];for(const reps of [1,4,16]){let cols=mat(n,n+1,(i,j)=>j===n?rat(1,n):i===j?O:Z);let ac={reps};for(const [key,f] of [["matrix",()=>mm(R,cols)],["Bfactored",()=>mm(b.U,mm(b.V,cols))],["Cfactored",()=>mm(c.U,mm(c.V,cols))]]){let [v,cost]=timed(()=>{let v;for(let k=0;k<reps;k++)v=f();return v});assert(same(v,mm(R,cols)),"application");ac[key]=cost}applications.push(ac)}
    let D=[],power=eye(n),acc=mat(n,n,()=>Z);for(let t=1;t<=128;t++){cursor=name+"/D/t="+t;let s=snapshot();acc=mat(n,n,(i,j)=>add(acc[i][j],power[i][j]));power=mm(P,power);let step=delta(s);if(!D.length||D[D.length-1].T===t-1){};if((t&(t-1))===0){let [m,avgCost]=timed(()=>mat(n,n,(i,j)=>div(acc[i][j],rat(t))));let [diag,diagnosticCost]=timed(()=>({distance:fmt(maxcol(m,R)),residual:fmt(maxcol(mm(P,m),m)),powerDistance:fmt(maxcol(power,R))}));D.push({T:t,...diag,avgCost,diagnosticCost,step})}else{D[D.length-1].followingSteps=(D[D.length-1].followingSteps||0)+step.total}}
    cursor=name+"/storage";let storage={matrix:size(R),B:[size(b.U),size(b.V)],C:[size(c.U),size(c.V)]};rows.push({name,n,R:repr(R),rank:b.rank,fixedDimension:b.d,classes:c.classes,transients:c.tr,construction:{A:ca,B:cb,C:cc},verify,applications,D,storage,total:delta(start)});
  }
  let stop=null,partial=null,fixtureStart=null;
  try {for(const b of [2,4,8,16,32])for(const swapped of [false,true]){
    const name="near-b"+b+(swapped?"-swapped":"");
    cursor=name+"/input";fixtureStart=snapshot();const den=2n**BigInt(b),eps=rat(1n,den),stay=rat(den-1n,den);
    const P=mat(2,2,(i,j)=>swapped?([[O,eps],[Z,stay]][i][j]):([[stay,Z],[eps,O]][i][j]));
    test(name,P);
  }}catch(e){stop=String(e.message);partial=fixtureStart?delta(fixtureStart):null;}
  return {rows,total,ledger,peakBits,cap,prior,cumulative:prior+total,stop,partial,cursor:stop?cursor:"next: deterministic successor n=4",limitations:["same dense rational arithmetic and instrumentation as small pilot","D uses maximum basis-column L1, not individual cohort diagnostics","D repeated-batch amortization and factored-only construction not yet isolated","storage reduced rational payload and slots, not RSS","no larger fixtures or negative input executed in this checkpoint"]};
}
if(typeof require!=='undefined'&&require.main===module) console.log(JSON.stringify(anchorPilot(),null,2));
