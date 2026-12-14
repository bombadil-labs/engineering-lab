function reconstruct(){
 const N=1024,E=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)E.push([i,j]);
 function partition(g){let r=[1,2,4,8,16];for(let e=0;e<10;e++)if(g>>e&1){let [i,j]=E[e];let u=r[i]|r[j];for(let v=0;v<5;v++)if(u>>v&1)r[v]=u;}return r;}
 function sat(p){return (p[0]&16)?'T':p.join(',');}
 const P=Array.from({length:N},(_,g)=>partition(g));
 const S=P.map(sat); const plain=P.map(p=>p.join(','));
 const bits=P.map(p=>Number(!!(p[0]&16)));
 const Q=bits.map((b,g)=>{let q=b;for(let e=0;e<10;e++)q|=bits[g&~(1<<e)]<<(e+1);return q;});
 const D=S.map((s,g)=>JSON.stringify([s,...E.map((_,e)=>S[g&~(1<<e)])]));
 const sig0=[],sig1=[];
 for(let g=0;g<N;g++){let a='',b='';for(let h=0;h<N;h++){a+=String.fromCharCode(bits[g|h]);b+=String.fromCharCode(Q[g|h]);}sig0.push(a);sig1.push(b);}
 function compare(rep,sig,query){const seen=new Map();let witness=null;for(let g=0;g<N;g++){const v=rep[g];if(!seen.has(v))seen.set(v,g);else {let k=seen.get(v);if(sig[k]!==sig[g]&&!witness){let h=0;while(sig[k][h]===sig[g][h])h++;const x=query[k|h],y=query[g|h];let d=0;while(((x^y)>>d&1)===0)d++;witness={g:k,g2:g,h,selector:d===0?'none':E[d-1],a:(x>>d)&1,b:(y>>d)&1};}}}return {classes:seen.size,adequate:!witness,witness};}
 const cnt=a=>new Set(a).size;
 const reps={current_bit:bits,current_vector:Q,partition:plain,saturated:S,deleted_saturated_vector:D};
 const checks=Object.fromEntries(Object.entries(reps).map(([k,a])=>[k,{Q0:compare(a,sig0,bits),Q1:compare(a,sig1,Q)}]));
 // Reverse comparison: whether the candidate representation is constant on continuation classes.
 function refines(a,b){let seen=new Map();for(let i=0;i<N;i++){if(seen.has(a[i])&&seen.get(a[i])!==b[i])return false;seen.set(a[i],b[i]);}return true;}
 // Independently verify connectivity with cut criterion, including every named removal.
 let cutChecks=0;
 for(let g=0;g<N;g++){for(let d=-1;d<10;d++){let m=d<0?g:g&~(1<<d);let ok=true;for(let cut=1;cut<16;cut+=2){let crosses=false;for(let e=0;e<10;e++){let [i,j]=E[e];if((m>>e&1)&&((cut>>i&1)!==(cut>>j&1))){crosses=true;break;}}if(!crosses){ok=false;break;}}if(Number(ok)!==(Q[g]>>(d+1)&1))throw Error('cut oracle disagreement');cutChecks++;}}
 // Constructive saturation join: top absorbs; otherwise join equivalence classes.
 function join(p,q){let r=p.slice();for(let i=0;i<5;i++){let u=0;for(let j=0;j<5;j++)if(q[i]>>j&1)u|=r[j];for(let j=0;j<5;j++)if(u>>j&1)r[j]=u;}return r;}
 let pairs=0;for(let g=0;g<N;g++)for(let h=0;h<N;h++){let p=join(P[g],P[h]);if(p.join(',')!==plain[g|h])throw Error('join disagreement');pairs++;}
 return {N,edges:E,counts:{Q0:cnt(sig0),Q1:cnt(sig1),...Object.fromEntries(Object.entries(reps).map(([k,a])=>[k,cnt(a)]))},checks,exact:{Q0_sat:refines(sig0,S)&&refines(S,sig0),Q1_deleted_sat:refines(sig1,D)&&refines(D,sig1)},cutChecks,pairs,signatureQueries:N*N*11};
}
console.log(JSON.stringify(reconstruct(),null,2));
