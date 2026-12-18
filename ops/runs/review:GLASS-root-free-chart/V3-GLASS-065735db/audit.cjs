function audit(ledgers) {
  const mod=x=>(x%11+11)%11, pair=(a,b)=>mod(a)+11*mod(b), im=z=>Math.floor(z/11)
  const add=(x,y)=>pair(x%11+y%11,im(x)+im(y)), neg=x=>pair(-x%11,-im(x)), sub=(x,y)=>add(x,neg(y))
  const mul=(x,y)=>pair((x%11)*(y%11)+2*im(x)*im(y),(x%11)*im(y)+(y%11)*im(x))
  const elements=Array.from({length:121},(_,i)=>i)
  const inv=x=>{const v=elements.find(y=>mul(x,y)===1);if(v===undefined)throw Error("zero denominator");return v}
  const pow=(x,n)=>Array(n).fill(x).reduce(mul,1), evalAt=(poly,x)=>poly.reduceRight((s,c)=>add(mul(s,x),c),0)
  const six=elements.slice(0,6), sum=xs=>xs.reduce(add,0)
  const matrix=f=>six.map(i=>six.map(j=>f(i,j))), mm=(a,b)=>matrix((i,j)=>sum(six.map(k=>mul(a[i][k],b[k][j]))))
  const det=a=>a.length===0?1:sum(a[0].map((v,j)=>mul(j%2?neg(v):v,det(a.slice(1).map(row=>row.filter((_,k)=>k!==j))))))
  const pf=a=>a.length===0?1:sum(a[0].slice(1).map((v,k)=>{const rest=a.map((_,i)=>i).filter(i=>i!==0&&i!==k+1);return mul(k%2?neg(v):v,pf(rest.map(i=>rest.map(j=>a[i][j]))))}))
  const trim=a=>{while(a.length&&a[a.length-1]===0)a.pop();return a}
  function gcdDegree(a,b){a=a.slice();b=b.slice();while(b.length){while(a.length>=b.length){const off=a.length-b.length, q=mul(a.at(-1),inv(b.at(-1)));b.forEach((v,i)=>a[off+i]=sub(a[off+i],mul(v,q)));trim(a)}[a,b]=[b,a]}return a.length-1}
  function translateOne(poly){return poly.reduceRight((c,a)=>{const v=[a,...c];c.forEach((x,i)=>v[i]=add(v[i],x));return trim(v)},[])}
  let out=[]
  function check(i,w,c,group){
    const f=w.f,g=(c.A||c.a).result.g,rows=elements.filter(x=>evalAt(f,x)===0)
    const eq=(s,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(`${group} ${i+1} ${s}: ${JSON.stringify([a,b])}`)}
    eq("root count",rows.length,6)
    const V=matrix((i,j)=>pow(rows[i],j)),L=matrix((i,j)=>i===j?0:inv(sub(rows[i],rows[j])))
    eq("forward A",mm(V,w.a.result),mm(L,V));eq("forward B",mm(V,w.b.result),mm(L,V))
    const M=matrix((i,j)=>mul(L[i][j],rows[j]))
    for(let x=0;x<=6;x++)eq("characteristic polynomial",det(matrix((i,j)=>sub(i===j?x:0,M[i][j]))),evalAt(g,x))
    const m2=mm(M,M),m4=mm(m2,m2),b=[sum(rows),...([m2,m4].map(N=>sum(six.map(i=>mul(rows[i],N[i][i])))))]
    const Vand=det(V),disc=mul(Vand,Vand),q=mul(Vand,pf(matrix((i,j)=>add(mul(2,M[i][j]),i===j?0:1))))
    const spec=det(matrix((i,j)=>sub(i===j?1:0,mul(2,M[i][j]))))
    for(const arm of [c.A||c.a,c.B||c.b]){let z=arm.result;eq("chart",[z.g,z.b,z.disc,z.pf,z.spec],[g,b,disc,q,spec])}
    // The kernel intertwines two cyclic companion modules differing by translation.
    const rank=36-gcdDegree(g,translateOne(g)),guard=(c.guard||c.v).result
    eq("guard rank",rank,guard.rank);if(rank===36)eq("accepted polynomial",guard.f,f)
    const localDs=[c.d.result,neg(c.d.result)],os=localDs.map(d=>mul(sub(mul(q,inv(d)),1),6))
    eq("discriminant of recorded witness",mul(localDs[0],localDs[0]),disc)
    const encodedOrient=c.oa?c.oa.result.map(([u,v])=>add(u,mul(v,localDs[0]))):(c.A||c.a).result.orient
    eq("orientations",encodedOrient,os)
    if(rank===36){
      // Build the linear map on individual matrix units in column-major order.
      // The right-hand side encodes the three recorded trace coordinates.
      const tupleG=g.slice();const T=matrix((i,j)=>j===5?neg(tupleG[i]):Number(i===j+1))
      const idx=(i,j)=>i+6*j
      const system=Array.from({length:36},()=>Array(37).fill(0))
      for(const i of six)for(const j of six){
        const u=matrix((h,k)=>Number(h===i&&k===j)),left=mm(u,T),right=mm(T,u)
        for(const h of six)for(const k of six)system[idx(h,k)][idx(i,j)]=add(u[h][k],sub(left[h][k],right[h][k]))
        system[idx(i,j)][36]=(i===0&&j%2===0)?b[j/2]:0
      }
      for(let p=0;p<36;p++){
        const h=system.findIndex((row,i)=>i>=p&&row[p]!==0);if(h<0)throw Error("missing pivot")
        ;[system[p],system[h]]=[system[h],system[p]]
        const scale=inv(system[p][p]);system[p]=system[p].map(v=>mul(v,scale))
        for(let i=0;i<36;i++)if(i!==p){const v=system[i][p];system[i]=system[i].map((x,j)=>sub(x,mul(v,system[p][j])))}
      }
      const xr=matrix((i,j)=>system[idx(i,j)][36])
      for(let x=0;x<=6;x++)eq("inverse polynomial",det(matrix((i,j)=>sub(i===j?x:0,xr[i][j]))),evalAt(f,x))
      for(let i=0;i<2;i++){
        const orient=encodedOrient[i],dRecovered=mul(q,inv(add(1,mul(2,orient))))
        eq("recovered orientation",dRecovered,localDs[i])
        eq("assembled missing chart coefficient",sub(add(mul(orient,orient),orient),add(mul(4,g[2]),mul(5,g[0]))),g[4])
      }
    }
    const costs=c.matchedRootFreeTotals||{A:c.matchedA,B:c.matchedB}
    out.push({group,row:i+1,f,rank,collapse:os[0]===os[1],costs})
  }
  ledgers[0].rows.forEach((w,i)=>check(i,w,ledgers[1].rows[i],"split"))
  for(const k of [2,3])ledgers[k].rows.forEach((r,i)=>check(i+4*(k-1),r.forward.rows[0],r.chart.rows[0],"split"))
  for(const k of [4,5,6,7,8])ledgers[k].rows.forEach((r,i)=>check(i+(k===8?3:k>=7?0:4*(k-4)),r.fw.rows[0],r,k>=7?"triple":"mixed"))
  return out
}

const fs = require('node:fs')
const path = require('node:path')
const names = ["FORWARD-PREFIX","CHART-PREFIX","DECODE-FIRST-PREFIX","SPLIT-SUFFIX-RESULTS","MIXED-PREFIX-RESULTS","MIXED-MIDDLE-RESULTS","MIXED-SUFFIX-RESULTS","NONSPLIT-PREFIX-RESULTS","NONSPLIT-FOURTH-RESULTS"]
const ledgers = names.map(name => JSON.parse(fs.readFileSync(path.join(process.argv[2], name + '.json'), 'utf8')))
console.log(JSON.stringify(audit(ledgers), null, 2))
