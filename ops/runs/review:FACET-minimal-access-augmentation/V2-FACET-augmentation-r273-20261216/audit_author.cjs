function audit(rows,ledger,verification,prior){
 let units=prior.agg.units;const start=units,counts={},result={common:[],certificateRows:0,certificates:0,fronts:0,policyLawVisits:0,conditionalLawVisits:0,unitControls:0,invalid:null,prepaid:{commStrictlyWorse:0,lawStrictlyWorse:0},ledgerSums:[]};
 function tick(k,n=1){if(units+n>10000000)throw Error("review cap");units+=n;counts[k]=(counts[k]??0)+n}
 function ck(v,msg){tick("assert");if(!v)throw Error(msg)}
 const key=x=>[x.n,x.s,x.m].join(":");
 const pairsByOrder={};
 for(const f of rows){const {n,F,comm}=f,q=(i,a,b)=>{tick("product");return (a+F[i][a]*b)%n},aRow=ledger.rows.find(x=>key(x)===key(f)),pRow=prior.report.find(x=>key(x)===key(f));
 for(const target of ["comm","law"]){const labels=F.map((_,i)=>target==="comm"?+comm[i]:i),a=aRow.targets[target],p=pRow.targets[target],res=[];
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){tick("pair");if(labels[i]!==labels[j]&&F[i].every((v,k)=>{tick("evenResidue");return v%(n/2)===F[j][k]%(n/2)}))res.push([i,j]);}
 function conflict(i,j,S){tick("conflict");return res.some(([x,y])=>x===i&&y===j)&&S.every(k=>q(i,k,1)===q(j,k,1));}
 const cover=S=>res.every(([i,j])=>{tick("cover");return S.some(k=>F[i][k]!==F[j][k]);});
 const candidates=[[]];for(let i=0;i<n;i++)candidates.push([i]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)candidates.push([i,j]);
 const good=candidates.filter(cover),min=good[0].length,ties=good.filter(x=>x.length===min);ck(min===a.minimum&&ties.length===p.ties&&JSON.stringify(ties)===JSON.stringify(a.ties),"minimum ties "+key(f)+target);ck(res.length===a.residualPairs&&res.length===p.pairs,"residual count");
 if(a.uncoveredAtEmpty){ck(conflict(...a.uncoveredAtEmpty,[]),"empty certificate");result.certificates++;}
 for(const [k,i,j] of a.rejectedSingletons){ck(conflict(i,j,[k]),"singleton certificate");result.certificates++;}
 const k=n+":"+target;if(!pairsByOrder[k])pairsByOrder[k]=new Set(good.map(JSON.stringify));else{const s=new Set(good.map(JSON.stringify));pairsByOrder[k]=new Set([...pairsByOrder[k]].filter(v=>s.has(v)));}result.certificateRows++;
 const r=ledger.runtime.find(x=>key(x)===key(f)&&x.target===target);
 function replay(t,i,group,allowed){let total=0,odd=0,even=0,remaining=group.slice();while(t.depth){ck(t.a>=0&&t.a<n&&[1,2,4].includes(t.b),"query domain");if(t.b===1){ck(!allowed||allowed.includes(t.a),"permission");odd++;}else even++;total++;ck(total<=n,"tree termination");const v=q(i,t.a,t.b);remaining=remaining.filter(j=>q(j,t.a,t.b)===v);const child=t.children.find(c=>c.response===v);ck(!!child,"missing branch");t=child.t;}ck(remaining.every(j=>labels[j]===labels[i]),"leaf nonhomogeneous");return {total,odd,even};}
 function max(v){return Object.fromEntries(["total","odd","even"].map(k=>[k,Math.max(...v.map(x=>x[k]))]));}
 for(const [field,ref] of [["unrestricted","all"],["minimumPermission","fixed"]]){for(const entry of r[field]){const expected=p[ref][entry.budget];ck((entry.impossible?null:entry.actual.total)===expected,"front mismatch");if(entry.impossible)continue;const stats=F.map((_,i)=>replay(entry.tree,i,F.map((_,j)=>j),field==="minimumPermission"?r.chosen:null));result.policyLawVisits+=stats.length;const m=max(stats);ck(m.odd<=entry.budget&&["total","odd","even"].every(k=>m[k]===entry.actual[k]),"reported policy charges");}result.fronts++;}
 const condStats=[];for(let i=0;i<F.length;i++){const g=F.map((_,j)=>j).filter(j=>q(i,1,2)===q(j,1,2)&&q(i,2,2)===q(j,2,2));const branch=r.conditional.find(x=>JSON.stringify(x.laws)===JSON.stringify(g));ck(!!branch,"conditional group");condStats.push(replay(branch.tree,i,g,r.chosen));result.conditionalLawVisits++;const fixed=F.map((_,j)=>j).filter(j=>q(i,1,1)===q(j,1,1)&&q(i,2,1)===q(j,2,1));ck(fixed.length===1,"two odd generators");}
 const m=max(condStats),v=verification.runtime.find(x=>key(x)===key(f)&&x.target===target);ck(m.total+2===v.twoEven.worstTotal&&m.total+n===v.fullEven.worstTotal,"prepaid totals");ck(m.total+2===r.twoEven.total&&m.total+n===r.fullSignature.total,"prepaid ledger totals");const opt=Math.min(...p.all.filter(x=>x!==null));if(m.total+2>opt)result.prepaid[target+"StrictlyWorse"]++;
 }}
 for(const a of ledger.common){const good=[...pairsByOrder[a.n+":"+a.target]].map(JSON.parse),min=Math.min(...good.map(x=>x.length)),ties=good.filter(x=>x.length===min);ck(min===a.minimum&&JSON.stringify(ties)===JSON.stringify(a.ties),"common ties");result.common.push({n:a.n,target:a.target,min,ties:ties.length});}
 for(const n of [8,16,32,64])for(let m=3;m<n;m+=2){const F=a=>(1+(m-1)*a)%n;for(let a=0;a<n;a++)for(let b=0;b<n;b++){tick("unit");const x=(a+F(a)*b)%n,y=(b+F(b)*a)%n;ck(x===y&&F(x)===F(a)*F(b)%n,"unit law");}result.unitControls++;}
 const F=Array.from({length:16},(_,a)=>(1+2*a)%16);F[4]^=8;ck(F.every((v,a)=>(2*(v-1)-4*a)%16===0),"invalid observer");const actual=F[(1+F[1])%16],required=F[1]*F[1]%16;ck(actual!==required,"invalid cocycle");result.invalid={actual,required};
 for(const x of [ledger,verification]){const sum=Object.values(x.charges).reduce((a,b)=>a+b,0);ck(sum===(x.additional??x.total),"ledger sum");result.ledgerSums.push(sum)}ck(ledger.total+verification.additional===verification.total,"cumulative");
 return {...result,additionalUnits:units-start,cumulativeUnits:units,counts};
}
const fs=require('fs');const [s,l,a,v,p]=process.argv.slice(2).map(x=>JSON.parse(fs.readFileSync(x,'utf8')));console.log(JSON.stringify(audit([...s.rows,...l.rows],a,v,p),null,2));
