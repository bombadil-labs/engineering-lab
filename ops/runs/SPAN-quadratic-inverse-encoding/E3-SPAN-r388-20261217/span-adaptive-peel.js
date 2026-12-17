// Replay: node span-adaptive-peel.js large-prefix.json adaptive-prefix.json
function compareDirectPeel(ledger,adaptive){
 const prior=adaptive.resource.cost,cap=10000000;let cost=prior;const charge=(n=1)=>{if(cost+n>cap)throw Error("cap");cost+=n};const parse=k=>k.split(",").map(BigInt),key=(a,b)=>(a<=b?[a,b]:[b,a]).join(",");
 const toggle=(s,k)=>{charge();s.has(k)?s.delete(k):s.add(k)};
 const rows=[];
 for(const row of ledger.rows.filter(x=>x.k>=16&&x.label==="same-center")){
   const start=cost,res=new Set(row.target),out=new Set;let iterations=0;
   while(true){let best=null,gap=2n;for(const k of res){charge();const [a,b]=parse(k);if(b-a>gap){gap=b-a;best=k}}if(best===null)break;const [a,b]=parse(best);charge();iterations++;toggle(out,key(a+1n,b-1n));toggle(res,best);toggle(res,key(a+2n,b-2n));}
   const expected=adaptive.rows.find(x=>x.arm==="adaptive-single"&&x.k===row.k&&x.r===row.r);charge();
   if(res.size||out.size!==1||!out.has(expected.pair.join(","))||iterations!==1)throw Error("combined peel mismatch");
   rows.push({k:row.k,r:row.r,iterations,peelingCost:cost-start,rawIndependentChainTerms:row.raw,compactConstructionCost:row.construction,serializedBytes:JSON.stringify([...out]).length});
 }
 return {schema:"span-adaptive-peeling-correction-v1",corrects:"adaptive-prefix.json rawPeelingLowerBound field is INVALID as a lower bound on combined descending peeling; raw is only independent unmerged chain expansion count.",resource:{prior,cost,increment:cost-prior,cap},rows,summary:{cases:rows.length,oneIteration:rows.filter(x=>x.iterations===1).length,peelingCostMin:Math.min(...rows.map(x=>x.peelingCost)),peelingCostMax:Math.max(...rows.map(x=>x.peelingCost)),compactConstructionCostMin:Math.min(...rows.map(x=>x.compactConstructionCost)),compactConstructionCostMax:Math.max(...rows.map(x=>x.compactConstructionCost))}};
}
const fs=require("node:fs");console.log(JSON.stringify(compareDirectPeel(JSON.parse(fs.readFileSync(process.argv[2],"utf8")),JSON.parse(fs.readFileSync(process.argv[3],"utf8"))),null,2));
