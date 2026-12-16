"use strict";
function mirrorConjugates(glue,old){
 let cost=old.charged, cap=10000000;const ch=(n=1)=>{if(cost+n>cap)throw Error("budget");cost+=n};
 const mod=x=>(x%5+5)%5, inv=x=>{for(let y=1;y<5;y++){ch();if(mod(x*y)===1)return y}throw Error("zero inverse")};
 const es=p=>Object.entries(p).map(([k,v])=>[+k,v]), mono=(c=1,k=0)=>c?{[k]:c}:{}, from=a=>Object.fromEntries(a.map((v,i)=>[i,v]).filter(x=>x[1]));
 const put=(p,k,v)=>{ch();let w=mod((p[k]||0)+v);if(w)p[k]=w;else delete p[k]};
 const add=(a,b)=>{let p={...a};for(const [k,v] of es(b))put(p,k,v);return p};
 const sc=(a,c,k=0)=>{let p={};for(const [i,v] of es(a)){ch();let w=mod(c*v);if(w)p[i+k]=w}return p};
 const mul=(a,b)=>{let p={};for(const [i,v] of es(a))for(const [j,w] of es(b)){ch();put(p,i+j,v*w)}return p};
 const eq=(a,b)=>{for(const k of new Set([...Object.keys(a),...Object.keys(b)])){ch();if(a[k]!==b[k])return false}return true};
 const Z=()=>Array.from({length:3},()=>Array.from({length:3},()=>({}))), I=()=>Z().map((r,i)=>r.map((_,j)=>i===j?mono():{}));
 const mm=(a,b)=>Z().map((r,i)=>r.map((_,j)=>a[i].reduce((s,p,k)=>add(s,mul(p,b[k][j])),{})));
 const meq=(a,b)=>a.every((r,i)=>r.every((p,j)=>eq(p,b[i][j])));
 const verify=(ok,msg)=>{ch();if(!ok)throw Error(msg)};
 const D=from([1,4,4,1]), DI=I().map(r=>r.map(p=>mul(p,D)));
 const deg=p=>Math.max(...Object.keys(p).map(Number));
 const divide=(a)=>{let rem={...a},q={};if(!Object.keys(rem).length)return q;let min=Math.min(...Object.keys(rem).map(Number));while(Object.keys(rem).length&&deg(rem)-3>=min){let d=deg(rem),k=d-3,c=rem[d];ch();q[k]=c;for(const [i,v] of es(D)){ch();put(rem,i+k,-c*v)}}verify(!Object.keys(rem).length,"non-native division");return q};
 const wt=A=>{let weight=0,radius=0;for(const p of A.flat())for(const [k] of es(p)){ch();weight++;radius=Math.max(radius,Math.abs(k))}return {weight,radius}};
 const P=[[mono(),mono(4,1),from([1,3])],[{},from([4,0,1]),from([0,4,1])],[{},{},from([1,3,1])]];
 const L=Z();L[0][0]=mono(1,1);L[1][1]=mono(1,-1);L[2][2]=mono();
 const gr=glue.controls.find(r=>r.name==="coupled"),Q=gr.Q.map(r=>r.map(from)),base=old.result.find(r=>r.name==="coupled");
 const T=(a,b,c)=>{let t=Z();t[0][1]=mono(...a);t[1][0]=mono(...b);t[2][2]=mono(c);return t}, iu=([c,k])=>[inv(c),-k], mod10=k=>(k%10+10)%10;
 const units=[];for(let c=1;c<5;c++)for(let k=-10;k<=10;k++)units.push([c,k]);
 let result=[],cursor="start";
 try{
 for(const k of [1,4,16]){
   let start=cost;cursor="k"+k+":guard";
   let U=I(),Ui=I();U[0][2]=mono(1,k);Ui[0][2]=mono(4,k);
   let Pk=mm(U,P),Qk=mm(Q,Ui),F=mm(mm(U,base.F),Ui),Fi=mm(mm(U,base.Fi),Ui);
   verify(meq(mm(U,Ui),I())&&meq(mm(Ui,U),I()),"unimodular guard");
   verify(meq(mm(Pk,Qk),DI)&&meq(mm(Qk,Pk),DI)&&meq(mm(F,Pk),mm(Pk,L)),"spectral guard");
   verify(meq(mm(F,Fi),I())&&meq(mm(Fi,F),I()),"inverse guard");
   // Qk = Q Ui and Qk U = Q prove both inclusions before reduction modulo D; hence exactly same finite glue.
   verify(meq(mm(Qk,U),Q)&&meq(mm(Ui,Pk),P),"transport guard");
   const row={name:"elementary-k"+k,k,F,Fi,forward:wt(F),direct:wt(Fi),glue:{dimension:gr.dimension,weak_count:gr.weak_count,strong_count:gr.strong_count,proof:"Qk=Q Ui; Qk U=Q, U and Ui mutually inverse over Laurent ring; primitive eigenbasis transported by unimodular U"}};
   result.push(row);
   function witness(a,b,c,strong){let H=mm(mm(Pk,T(a,b,c)),Qk).map(r=>r.map(divide)),Hi=mm(mm(Pk,T(iu(b),iu(a),inv(c))),Qk).map(r=>r.map(divide));verify(meq(mm(H,Hi),I())&&meq(mm(Hi,H),I())&&meq(mm(H,F),mm(Fi,H))&&(!strong||meq(mm(H,H),I())),"witness guard");return {a,b,c,H,Hi,Hcost:wt(H),Hicost:wt(Hi)}}
   const outer=(i,j)=>Z().map((r,x)=>r.map((_,y)=>mul(Pk[x][i],Qk[j][y])));
   const A=outer(0,1),B=outer(1,0),C=outer(2,2);
   for(const strong of [false,true]){
     const mode=strong?"strong":"weak",res=gr[mode],v=res[0],a=v.slice(0,2),b=strong?iu(a):v.slice(2,4),c=strong?v[2]:1;cursor=row.name+":"+mode;
     const first=witness(a,b,c,strong), keys=new Set(res.map(x=>x.join(",")));
     let scan=cost,n=0,screened=0,best=null;
     const matsA=units.map(([c,k])=>A.map(r=>r.map(p=>sc(p,c,k)))),matsB=units.map(([c,k])=>B.map(r=>r.map(p=>sc(p,c,k)))),index=new Map(units.map((u,i)=>[u.join(","),i]));
     for(let i=0;i<units.length;i++){
       let a=units[i],as=[a[0],mod10(a[1])],js=strong?[index.get(iu(a).join(","))]:units.map((_,j)=>j);
       for(const j of js){let b=units[j];for(const c of strong?[1,4]:[1]){
         ch();screened++;if(!keys.has((strong?[...as,c]:[...as,b[0],mod10(b[1]),1]).join(",")))continue;
         ch();n++;let H=Z().map((r,x)=>r.map((_,y)=>divide(add(add(matsA[i][x][y],matsB[j][x][y]),sc(C[x][y],c)))));let w=wt(H);
         if(!best||w.weight<best.weight)best={a,b,c,...w};
       }}
     }
     const selected=witness(best.a,best.b,best.c,strong);verify(selected.Hcost.weight===best.weight,"candidate replay");
     row[mode]={first,bounded:{selected,screened,candidates:n,charged:cost-scan},effective:selected.Hcost.weight<first.Hcost.weight?"bounded":"first"};
   }
   row.charged=cost-start;cursor=row.name+":done";
 }
 }catch(e){return {result,charged:cost,cap,cursor,stop:String(e.message)}}
 return {schema:"mirror-conjugate-prefix-v1",result,charged:cost,cap,cursor:"all eight lift fixtures complete; cyclic rows next",stop:"checkpoint"};
}
const fs=require("fs");console.log(JSON.stringify(mirrorConjugates(JSON.parse(fs.readFileSync(process.argv[2]||"glue-prefix.json","utf8")),JSON.parse(fs.readFileSync(process.argv[3]||"lift-prefix.json","utf8"))),null,2));
