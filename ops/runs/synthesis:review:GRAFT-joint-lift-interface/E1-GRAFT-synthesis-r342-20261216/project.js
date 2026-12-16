// Analytical projection only; no new solver or protocol benchmark.
function project(rows) {
  let sum=0,win=0,tie=0,lose=0;
  const detail=rows.map(r=>{
    const saved=2*r.syndromeDim*r.actualPositive;
    const old=r.Csetup+r.Cdecision+r.Cwitness-r.Dsetup-r.Ddecision-r.Dwitness;
    const projected=old+saved;
    sum+=saved; if(projected>0)win++;else if(projected===0)tie++;else lose++;
    return {name:r.name,q:r.syndromeDim,positives:r.actualPositive,saved,old,projected};
  });
  return {sum,win,tie,lose,projectedD:17138-sum,netSavings:334+sum,detail};
}
if(typeof module!=="undefined"){module.exports=project;if(require.main===module)console.log(JSON.stringify(project(JSON.parse(require("fs").readFileSync(process.argv[2],"utf8")).rows),null,2));}
