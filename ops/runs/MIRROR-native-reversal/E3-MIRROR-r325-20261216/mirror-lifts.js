"use strict";
function mirrorLifts(input){
 let cost=input.charged; const cap=10000000; const charge=(n=1)=>{if(cost+n>cap)throw Error("budget");cost+=n};
 const mod=x=>(x%5+5)%5, inv=a=>{for(let b=1;b<5;b++){charge();if(mod(a*b)===1)return b}throw Error("zero inverse")};
 const mono=(c=1,k=0)=>c?{[k]:c}:{}, from=a=>Object.fromEntries(a.map((v,i)=>[i,v]).filter(x=>x[1]));
 const entries=a=>Object.entries(a).map(([k,v])=>[+k,v]);
 const put=(a,k,v)=>{charge();let w=mod((a[k]||0)+v);if(w)a[k]=w;else delete a[k]};
 const add=(a,b)=>{let c={...a};for(const [k,v] of entries(b))put(c,k,v);return c};
 const scale=(a,c,k=0)=>{let b={};for(const [i,v] of entries(a)){charge();let w=mod(v*c);if(w)b[i+k]=w}return b};
 const mul=(a,b)=>{let c={};for(const [i,v] of entries(a))for(const [j,w] of entries(b)){charge();put(c,i+j,v*w)}return c};
 const eq=(a,b)=>{let ks=new Set([...Object.keys(a),...Object.keys(b)]);for(const k of ks){charge();if(a[k]!==b[k])return false}return true};
 const deg=a=>Math.max(...Object.keys(a).map(Number));
 const divide=(a,b,exact=true)=>{let rem={...a},q={};if(!Object.keys(rem).length)return [q,rem];let min=exact?Math.min(...Object.keys(rem).map(Number)):0;const db=deg(b), ib=inv(b[db]);while(Object.keys(rem).length&&deg(rem)-db>=min){let dr=deg(rem),k=dr-db;charge();let c=mod(rem[dr]*ib);q[k]=c;for(const [i,v] of entries(b)){charge();put(rem,i+k,-c*v)}}if(exact&&Object.keys(rem).length)throw Error("non-native division");return [q,rem]};
 const gcd=(a,b)=>{while(Object.keys(b).length){let rem=divide(a,b,false)[1];a=b;b=rem}return a};
 const Z=()=>Array.from({length:3},()=>Array.from({length:3},()=>({})));
 const I=()=>Z().map((r,i)=>r.map((_,j)=>i===j?mono():{}));
 const mm=(a,b)=>Z().map((r,i)=>r.map((_,j)=>a[i].reduce((acc,v,k)=>add(acc,mul(v,b[k][j])),{})));
 const meq=(a,b)=>a.every((r,i)=>r.every((v,j)=>eq(v,b[i][j])));
 const D=from([1,4,4,1]), diag=I(), P1=[[mono(),mono(4,1),{}],[{},from([4,0,1]),{}],[{},{},mono()]], P2=[[mono(),from([0,1,3]),{}],[{},from([4,0,1]),{}],[{},{},mono()]], Pc=[[mono(),mono(4,1),from([1,3])],[{},from([4,0,1]),from([0,4,1])],[{},{},from([1,3,1])]];
 const C=I();C[0][2]=from([1,1]);const Ci=I();Ci[0][2]=scale(C[0][2],4);
 const Fd=Z();Fd[0][0]=mono(1,1);Fd[1][1]=mono(1,-1);Fd[2][2]=mono();
 const F1=Fd.map(r=>r.slice());F1[0][1]=mono();const F2=Fd.map(r=>r.slice());F2[0][1]=from([4,2]);const Fc=F1.map(r=>r.slice());Fc[0][2]=Fc[1][2]=mono();
 const fixtures=[[diag,Fd],[P1,F1],[P2,F2],[Pc,Fc],[mm(C,Pc),mm(mm(C,Fc),Ci)]];
 const weights=h=>{let weight=0,radius=0;for(const p of h.flat())for(const [k,v] of entries(p)){charge();weight++;radius=Math.max(radius,Math.abs(k))}return {weight,radius}};
 const exactMat=(P,T,Q)=>mm(mm(P,T),Q).map(r=>r.map(p=>divide(p,D)[0]));
 const T=(a,b,c)=>{let t=Z();t[0][1]=mono(a[0],a[1]);t[1][0]=mono(b[0],b[1]);t[2][2]=mono(c);return t};
 const inverseUnit=([c,k])=>[inv(c),-k];
 const ld=Z();ld[0][0]=mono(1,-1);ld[1][1]=mono(1,1);ld[2][2]=mono();
 const result=[];let cursor="start";
 try{
 for(let f=0;f<fixtures.length;f++){
   let start=cost, [P,F]=fixtures[f], row=input.controls[f], Q=row.Q.map(r=>r.map(from));cursor=row.name+":guard";
   if(!meq(mm(P,Q),I().map(r=>r.map(p=>mul(p,D))))||!meq(mm(F,P),mm(P,Fd)))throw Error("spectral or Q guard");
   for(let j=0;j<3;j++){let g=P.map(r=>r[j]).reduce(gcd,{});charge();if(Object.keys(g).length!==1)throw Error("nonprimitive");}
   const Fi=exactMat(P,ld,Q);if(!meq(mm(F,Fi),I())||!meq(mm(Fi,F),I()))throw Error("F inverse");
   const base={name:row.name,F,Fi,forward:weights(F),direct:weights(Fi),guards:"FP=PΛ; PQ=DI; primitive columns by gcd; FF^-1=F^-1F=I; diagonal triangular F has determinant 1 for first four; conjugate determinant preserved"};
   result.push(base);
   function verify(a,b,c,strong){const H=exactMat(P,T(a,b,c),Q), Hi=exactMat(P,T(inverseUnit(b),inverseUnit(a),inv(c)),Q);if(!meq(mm(H,Hi),I())||!meq(mm(Hi,H),I())||!meq(mm(H,F),mm(Fi,H))||(strong&&!meq(mm(H,H),I())))throw Error("reversal guard");return {a,b,c,H,Hi,Hcost:weights(H),Hicost:weights(Hi)}}
   // First residue in original coefficient/exponent ordering, using canonical exponent 0..9.
   for(const strong of [false,true]){
     const mode=strong?"strong":"weak",res=row[mode];cursor=row.name+":"+mode+":first";if(!res.length){base[mode]={absent:true};continue}
     const v=res[0],a=v.slice(0,2),b=strong?inverseUnit(a):v.slice(2,4),c=strong?v[2]:1;
     const first=verify(a,b,c,strong);base[mode]={first};
   }
   // Precompute three numerator summands from the primitive columns and rows of Q.
   const outer=(i,j)=>Z().map((r,x)=>r.map((_,y)=>mul(P[x][i],Q[j][y])));
   const A=outer(0,1), B=outer(1,0), C=outer(2,2);
   const units=[];for(let c=1;c<5;c++)for(let k=-10;k<=10;k++)units.push([c,k]);
   const mod10=k=>(k%10+10)%10;
   // Charge candidate screening as well as native polynomial computation; H only objective.
   for(const strong of [false,true]){
     const mode=strong?"strong":"weak",res=row[mode];if(!res.length)continue;
     cursor=row.name+":"+mode+":bounded";let scanStart=cost,n=0,screened=0,best=null;
     const keys=new Set(res.map(x=>x.join(",")));
     const matsA=units.map(([c,k])=>A.map(r=>r.map(p=>scale(p,c,k))));
     const matsB=units.map(([c,k])=>B.map(r=>r.map(p=>scale(p,c,k))));
     const index=new Map(units.map((u,i)=>[u.join(","),i]));
     for(let i=0;i<units.length;i++){
       let a=units[i],as=[a[0],mod10(a[1])];
       const js=strong?[index.get(inverseUnit(a).join(","))]:units.map((_,j)=>j);
       for(const j of js){let b=units[j];for(const c of strong?[1,4]:[1]){
         charge();screened++;const key=(strong?[...as,c]:[...as,b[0],mod10(b[1]),1]).join(",");
         if(!keys.has(key))continue;
         charge();n++;let H=Z().map((r,x)=>r.map((_,y)=>divide(add(add(matsA[i][x][y],matsB[j][x][y]),scale(C[x][y],c)),D)[0]));
         let w=weights(H);if(!best||w.weight<best.weight)best={a,b,c,...w};
       }}
     }
     const selected=verify(best.a,best.b,best.c,strong);
     if(selected.Hcost.weight!==best.weight)throw Error("bounded candidate replay");
     base[mode].bounded={screened,candidates:n,charged:cost-scanStart,selected,objective:"minimize H nonzero Laurent coefficients; ties first coefficient/exponent enumeration; inverse weight recorded separately"};
   }
   base.charged=cost-start;cursor=row.name+":done";
 }
 }catch(e){if(String(e.message)!=="budget")throw e;return {result,charged:cost,cap,cursor,stop:"budget"}}
 return {result,charged:cost,cap,cursor:"five source fixtures complete; extra three conjugates and cyclic benchmark next",stop:"checkpoint"};
}
const fs=require("fs");const input=JSON.parse(fs.readFileSync(process.argv[2]||"glue-prefix.json","utf8"));console.log(JSON.stringify(mirrorLifts(input),null,2));
