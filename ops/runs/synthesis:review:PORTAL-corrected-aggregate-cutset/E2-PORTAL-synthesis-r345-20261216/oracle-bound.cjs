// Node: node oracle-bound.cjs <directory containing frozen author ledgers>
const fs=require('node:fs'),path=require('node:path');
const files=['random-prefix80.json','random-n8.json','random-n10.json'];
const rows=files.flatMap(f=>JSON.parse(fs.readFileSync(path.join(process.argv[2],f),'utf8')).results);
const arms=['A','B','C','D','E'];
for(const inclusive of [false,true]) for(const n of [0,4,6,8,10]){
 const rs=rows.filter(x=>!n||x.n===n);
 const cost=(x,k)=>Object.entries(x.charges[k]).reduce((s,[key,v])=>s+((inclusive||key!=='conditional')?v:0),0);
 const totals=Object.fromEntries(arms.map(k=>[k,rs.reduce((s,x)=>s+cost(x,k),0)]));
 const oracle=rs.reduce((s,x)=>s+Math.min(cost(x,'D'),cost(x,'E')),0);
 const best=Math.min(totals.D,totals.E);
 const oracleAll=rs.reduce((s,x)=>s+Math.min(...arms.map(k=>cost(x,k))),0);
 console.log(JSON.stringify({inclusive,n,count:rs.length,totals,oracle,headroom:best-oracle,perLabel:(best-oracle)/rs.length,oracleAll,wins:rs.filter(x=>cost(x,'E')<cost(x,'D')).length,ties:rs.filter(x=>cost(x,'E')===cost(x,'D')).length}));
}
