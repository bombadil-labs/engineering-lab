const fs=require('fs');
function audit(ds){
 const sum=o=>Object.values(o).reduce((s,x)=>s+x,0), errs=[],out=[];let count=0;
 function check(a,b,where){count++;if(a!==b)errs.push({where,a,b})}
 const bit=(x,i)=>Number((x>>BigInt(i))&1n);
 function factor(x,n,d){let k=BigInt(d%n),N=BigInt(n),mask=(1n<<N)-1n;return x^(((x<<k)|(x>>(N-k)))&mask)}
 function power(x,n,e){for(let d=1;e;e=Math.floor(e/2),d*=2)if(e%2)x=factor(x,n,d);return x}
 function readZero(x,n){if(!x)return n;let i=0;while(!bit(x,i))i++;return i+1}
 function calc(n,a,x){let y=x,h=0,A=3*n;while(true){A+=1+readZero(y,n);if(!y)break;y=power(y,n,a);A+=a*(6*n+1);h++}
 let B=3*n+1+readZero(x,n),lo=1,hi=Math.ceil(n/a);if(x)while(lo<hi){const m=Math.floor((lo+hi)/2);let e=a*m,z=x;B++;for(let d=1;e;e=Math.floor(e/2),d*=2){B++;if(e%2){B+=6*n+1;z=factor(z,n,d)}}B+=1+readZero(z,n);if(z)lo=m+1;else hi=m}
 let v=0;for(;v<n;v++){let p=0;for(let j=0;j<n;j++)if((v&j)===v)p^=bit(x,j);if(p)break}
 const C=5*n+2*n*Math.log2(n)+2*Math.min(v+1,n);
 return {h,A,B,C,D:5*n+1,formula:Math.ceil((n-v)/a),binary:x?lo:0}
 }
 function input(n,j){if(n<=8)return BigInt(j);if(j===0)return 0n;if(j===1)return (1n<<BigInt(n))-1n;if(j===2)return 1n;if(j===3)return 1n<<BigInt(n-1);if(j===4){let x=0n;for(let i=1;i<n;i+=2)x|=1n<<BigInt(i);return x}if(j<11)return power(1n,n,[0,1,2,3,n/2,n-1][j-5]);let s=j-10,x=0n;for(let i=0;i<n;i++){s=(s^(s<<13))>>>0;s=(s^(s>>>17))>>>0;s=(s^(s<<5))>>>0;x|=BigInt(s&1)<<BigInt(i)}return x}
 for(const d of ds){const rows=d.rows??d.rowsCompact.map(z=>({N:z[0],a:z[1],j:z[2],h:z[3],heights:{A:z[4],B:z[5],C:z[6],D:z[7]},costs:{A:z[8],B:z[9],C:z[10],D:z[11]},acquisition:z[12],oracle:z[13],verification:z[14]}));let total=0,ag={};for(const row of rows){let {N:n,a,j}=row,w=`${n}/${a}/${j}`,x=input(n,j),c=calc(n,a,x);check(c.h,c.formula,w+" formula");check(c.h,c.binary,w+" binary");check(c.h,row.h,w+" height");if(row.key!==undefined)check(Number(x),row.key,w+" input");const g=ag[n+"/"+a]??={n,a,rows:0,A:0,B:0,C:0,D:0,wins:{A:0,B:0,C:0,D:0}};g.rows++;let costs={};for(const k of Object.keys(row.costs)){const s=typeof row.costs[k]==="number"?row.costs[k]:sum(row.costs[k]);check(c[k],s,w+" "+k+" cost");check(k==="D"?c.h%2:c.h,row.heights[k],w+" "+k+" height");g[k]+=s;costs[k]=s}const min=Math.min(...Object.values(costs));for(const k in costs)if(costs[k]===min)g.wins[k]++;let q=Object.values(costs).reduce((s,v)=>s+v,0)+["acquisition","oracle","verification"].reduce((s,k)=>s+(typeof row[k]==="number"?row[k]:sum(row[k])),0);if(row.charged!==undefined)check(q,row.charged,w+" charge");total+=q}
 for(const g of d.groups){const a=ag[g.N+"/"+g.a];check(a.rows,g.rows,"group rows");let setup=g.setup?sum(g.setup):0;if(g.setup){let expected=0;for(let j=0;j<2**g.N;j++)expected+=calc(g.N,g.a,BigInt(j)).C-g.N+1;check(expected,setup,"table setup");check(g.tablePayloadBytes,2**g.N,"table bytes");check(setup,g.setupCharged,"setup total");total+=setup}for(const k in g.onePass){check(a[k]+(k==="D"?setup:0),g.onePass[k],"group "+g.N+"/"+g.a+" "+k);if(g.warmPass)check(a[k],g.warmPass[k],"warm "+k);check(a.wins[k],(g.warmWinsIncludingTies??g.winsIncludingTies)[k],"wins "+k)}}
 for(const c of d.collisions??[])total+=sum(c.cost);
 if(d.stopped){let p=d.stopped.partial;let s=sum(p.acquisition)+sum(p.oracle)+sum(p.verification)+Object.values(p.costs).reduce((v,o)=>v+sum(o),0);check(s,d.stopped.partialCharged,"partial");check(p.started+s,d.used,"partial cursor");total+=s}
 check(total,d.used,"all charges");check(sum(d.totals),d.used,"all named totals");out.push({rows:rows.length,used:d.used,reconstructedCharge:total,groups:ag})
 }return {checks:count,errors:errs,files:out}
}
console.log(JSON.stringify(audit(process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')))),null,2));
