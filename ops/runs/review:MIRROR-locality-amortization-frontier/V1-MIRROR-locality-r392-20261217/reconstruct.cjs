"use strict";
function audit(inputs){
 const mod=x=>((x%5)+5)%5, cap=10000000;
 let charged=0, ledger={};
 const ch=(k,n=1)=>{if(charged+n>cap)throw Error("budget");charged+=n;ledger[k]=(ledger[k]||0)+n};
 const entries=M=>M.flatMap((row,i)=>row.flatMap((p,j)=>Object.entries(p).map(([e,c])=>[i,j,Number(e),Number(c)]))).filter(t=>mod(t[3]));
 const canonical=M=>JSON.stringify(entries(M).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]));
 const I=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>i===j?{"0":1}:{}));
 const prod=(A,B)=>{const C=Array.from({length:3},()=>Array.from({length:3},()=>({})));for(const [i,j,e,a] of entries(A))for(const [k,l,f,b] of entries(B)){ch("laurent_pair");if(j!==k)continue;ch("laurent_accumulate");const p=C[i][l],s=e+f;p[s]=mod((p[s]||0)+a*b);if(!p[s])delete p[s]}return C};
 const eq=(A,B)=>canonical(A)===canonical(B);
 const metric=M=>{const t=entries(M);return {w:t.length,r:Math.max(0,...t.map(x=>Math.abs(x[2])))}};
 const seed=(n,kind)=>{const a=new Array(3*n).fill(0);if(kind==="impulse")a[0]=1;else{let u=1;for(let i=0;i<a.length;i++){ch("rng_step");u=(u^(u<<13))>>>0;u=(u^(u>>>17))>>>0;u=(u^(u<<5))>>>0;a[i]=u%5}}ch("input_slots",a.length);return a};
 const apply=(M,x,n)=>{const out=new Array(3*n).fill(0);ch("output_zero",3*n);for(const [i,j,e,c] of entries(M))for(let s=0;s<n;s++){ch("scatter_wrap_read_mul_add",4);const target=((s+e)%n+n)%n;out[i*n+target]=mod(out[i*n+target]+c*x[j*n+s])}return out};
 const evolve=(M,x,n,t)=>{for(let k=0;k<t;k++)x=apply(M,x,n);return x};
 const equalVec=(x,y)=>{for(let i=0;i<x.length;i++){ch("compare");if(x[i]!==y[i])return false}return true};
 const specs={"coupled":[13,14,17],"elementary-k1":[1,32],"elementary-k4":[17,18],"elementary-k16":[17,18],"block1":[1,32],"block4+2z":[1,32]};
 const out={schema:"V1-mirror-independent-reconstruction",cap,fixtures:[],rows:[],charged:0,ledger:null,partial:null};
 try{for(const [name,times] of Object.entries(specs)){const f=inputs.flatMap(x=>x.result).find(x=>x.name===name);if(!f)throw Error("missing "+name);const F=f.F,Fi=f.Fi;
 if(!eq(prod(F,Fi),I)||!eq(prod(Fi,F),I))throw Error("inverse guard "+name);
 const fm=metric(F),im=metric(Fi),arms=[],seen=new Map(),absent=[];
 for(const mode of ["weak","strong"]){const m=f[mode];if(!m?.first){absent.push(mode);continue}
 const choices=[["first",m.first]];if(metric(m.bounded.selected.H).w<metric(m.first.H).w)choices.push(["effective",m.bounded.selected]);
 for(const [label,w] of choices){const H=w.H,Hi=mode==="strong"?H:w.Hi,hm=metric(H),him=metric(Hi),key=canonical(H)+"|"+canonical(Hi);
 if(!eq(prod(H,Hi),I)||!eq(prod(Hi,H),I)||!eq(prod(prod(H,F),Hi),Fi))throw Error("conjugacy guard "+name+" "+mode+" "+label);
 const labelFull=mode+"-"+label, prev=seen.get(key);if(prev){prev.aliases.push(labelFull);continue;}
 const perF=4*fm.w+3,perI=4*im.w+3,setup=4*(hm.w+him.w)+6;const delta=perI-perF;
 const a={label:labelFull,aliases:[],H,Hi,hm,him,eligibility:[1,2,5,17,Infinity].map(c=>({cap:Number.isFinite(c)?c:"unrestricted",forwardOnly:Math.max(fm.r,hm.r,him.r)<=c,direct:im.r<=c,oracleRoundtrip:Math.max(fm.r,im.r)<=c})),firstStrictWarmWin:delta>0?Math.floor(setup/delta)+1:null,setupPerSite:setup};
 seen.set(key,a);arms.push(a)}}
 out.fixtures.push({name,F:fm,Fi:im,absent,arms:arms.map(({H,Hi,...a})=>a)});
 for(const t of times)for(const kind of ["impulse","seed1"]){const n=64;out.partial={name,t,kind};const x=seed(n,kind),start=charged,y=evolve(Fi,x,n,t),direct=charged-start;
 if(!equalVec(evolve(F,y,n,t),x))throw Error("roundtrip "+name);
 const row={name,n,t,kind,direct,arms:[]};
 for(const a of arms){const before=charged,z=apply(a.H,evolve(F,apply(a.Hi,x,n),n,t),n),cost=charged-before;
 if(!equalVec(y,z))throw Error("cyclic mismatch "+name+" "+a.label);
 const predicted=n*(t*(4*fm.w+3)+a.setupPerSite);
 if(predicted!==cost||direct!==n*t*(4*im.w+3))throw Error("ledger mismatch");
 row.arms.push({label:a.label,cost,difference:cost-direct,predicted});}
 out.rows.push(row);out.partial=null;
 }
 }}catch(e){out.stop=String(e.message)}
 out.charged=charged;out.ledger=ledger;out.stop=out.stop||"targeted cohort complete";return out;
}
const fs=require("fs");console.log(JSON.stringify(audit(process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,"utf8")))),null,2));
