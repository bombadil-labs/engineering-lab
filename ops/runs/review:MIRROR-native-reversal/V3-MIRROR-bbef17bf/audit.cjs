function audit(glue, lifts, conjugates, cyclic) {
  const assert = (value, label) => { if (!value) throw Error(label) }
  const mod = n => ((n % 5) + 5) % 5
  function put(p, k, v) {
    const residue = mod((p[k] || 0) + v)
    if (residue) p[k] = residue
    else delete p[k]
  }
  function shifted(p, scale, shift, out = {}) {
    for (const [k, v] of Object.entries(p)) put(out, Number(k) + shift, scale*v)
    return out
  }
  function product(a, b, out = {}) {
    for (const [k, v] of Object.entries(a)) shifted(b, v, Number(k), out)
    return out
  }
  const matrix = fn => Array.from({length:3}, (_,i) => Array.from({length:3}, (_,j) => fn(i,j)))
  const I = matrix((i,j) => i===j ? {0:1} : {})
  const multiply = (a,b) => matrix((i,j) => a[i].reduce((p,x,k) => product(x,b[k][j],p),{}))
  const equal = (a,b) => a.every((row,i) => row.every((p,j) => {
    const q=b[i][j]
    return Object.keys(p).length===Object.keys(q).length && Object.keys(p).every(k=>p[k]===q[k])
  }))
  const stats = m => {
    const keys=m.flat().flatMap(p=>Object.keys(p).map(Number))
    return {weight:keys.length, radius:Math.max(0,...keys.map(Math.abs))}
  }
  const sameStats = (m,s) => stats(m).weight===s.weight && stats(m).radius===s.radius
  const D={0:1,1:4,2:4,3:1}
  function divide(p) {
    const keys=Object.keys(p).map(Number)
    const out={}
    const lo=Math.min(...keys)
    for(let k=Math.max(...keys); k>=lo+3; k--) if(p[k]) {
      const v=p[k]
      put(out,k-3,v)
      shifted(D,-v,k-3,p)
    }
    assert(!Object.keys(p).length,"nonzero Laurent remainder")
    return out
  }
  const fixtures=[...lifts.result,...conjugates.result]
  const inverse=[0,1,3,2,4]
  const answers=[]
  for(const [index,f] of fixtures.entries()) {
    const P=matrix((i,j)=>({...I[i][j]}))
    if(index>0){
      P[0][1]=index===2 ? {1:1,2:3} : {1:4}
      P[1][1]={0:4,2:1}
    }
    if(index>=3){
      P[0][2]={0:1,1:3}; P[1][2]={1:4,2:1}; P[2][2]={0:1,1:3,2:1}
    }
    const base=glue.controls[Math.min(index,4)]
    const qSource=index>=5 ? glue.controls[3] : base
    let Q=qSource.Q.map(row=>row.map(arr=>Object.fromEntries(arr.map((v,k)=>[k,v]).filter(([,v])=>v))))
    if(index>=4){
      const u=index===4 ? {0:1,1:1} : {[f.k]:1}
      product(u,P[2][2],P[0][2])
      if(index>=5){
        const ui=matrix((i,j)=>i===0 && j===2 ? shifted(u,-1,0) : I[i][j])
        Q=multiply(Q,ui)
      }
    }
    const diagD=matrix((i,j)=>i===j?D:{})
    const eigen=matrix((i,j)=>i===j?{[ [1,-1,0][i] ]:1}:{})
    assert(equal(multiply(P,Q),diagD) && equal(multiply(f.F,P),multiply(P,eigen)),f.name+" basis")
    assert(equal(multiply(f.F,f.Fi),I) && equal(multiply(f.Fi,f.F),I),f.name+" inverse")
    assert(sameStats(f.F,f.forward) && sameStats(f.Fi,f.direct),f.name+" map size")
    // A candidate gives H = (a*A+b*B+c*C)/D. Divisibility uses the
    // value and derivative at +1 and the value at -1, including for negative powers.
    const parts=[[0,1],[1,0],[2,2]].map(([col,row])=>matrix((i,j)=>product(P[i][col],Q[row][j])).flat())
    const jets=parts.map(mat=>mat.map(p=>{
      let v=0,d=0,m=0
      for(const [k,x] of Object.entries(p)){v+=x; d+=Number(k)*x; m+=Number(k)%2 ? -x:x}
      return [mod(v),mod(d),mod(m)]
    }))
    function feasible(a,k,b,h,c){
      return jets[0].every(([v,d,m],i)=>{
        const [w,e,n]=jets[1][i], [u,g,s]=jets[2][i]
        return !mod(a*v+b*w+c*u) && !mod(a*(d+k*v)+b*(e+h*w)+c*g) &&
          !mod((k%2?-a:a)*m+(h%2?-b:b)*n+c*s)
      })
    }
    function lift(a,k,b,h,c){
      return matrix((i,j)=>{
        const idx=i*3+j
        const p=shifted(parts[0][idx],a,k)
        shifted(parts[1][idx],b,h,p); shifted(parts[2][idx],c,0,p)
        return divide(p)
      })
    }
    const ans={name:f.name}
    if(f.name==="coupled"){
      const at=slot=>jets[0].every((v,i)=>!mod(v[slot]+jets[1][i][slot]+jets[2][i][slot]))
      ans.pureSwap={plusValue:at(0),plusDerivative:at(1),minusValue:at(2)}
      assert(!feasible(1,0,1,0,1) && ans.pureSwap.minusValue,"coupled pure swap")
    }
    for(const mode of ["weak","strong"]){
      let residues=0, candidates=0, best=Infinity
      function scan(lo,hi,bounded){
        function count(a,k,b,h,c){
          if(!feasible(a,k,b,h,c)) return
          if(!bounded){residues++;return}
          candidates++
          best=Math.min(best,stats(lift(a,k,b,h,c)).weight)
        }
        for(let a=1;a<=4;a++) for(let k=lo;k<=hi;k++){
          if(mode==="strong") for(const c of [1,4]) count(a,k,inverse[a],-k,c)
          else for(let b=1;b<=4;b++) for(let h=lo;h<=hi;h++) count(a,k,b,h,1)
        }
      }
      scan(0,9,false); scan(-10,10,true)
      assert(residues===(f.glue || base)[mode+"_count"],f.name+" residue count")
      const arm=f[mode]
      if(!residues) assert(arm.absent && !candidates, f.name+" negative control")
      else{
        assert(candidates===arm.bounded.candidates && best===arm.bounded.selected.Hcost.weight,f.name+" minimum")
        for(const w of [arm.first,arm.bounded.selected]){
          assert(equal(lift(...w.a,...w.b,w.c),w.H),f.name+" witness represented")
          assert(equal(multiply(w.H,f.F),multiply(f.Fi,w.H)),f.name+" reversal")
          assert(equal(multiply(w.H,w.Hi),I) && equal(multiply(w.Hi,w.H),I),f.name+" inverse witness")
          assert(mode!=="strong" || equal(multiply(w.H,w.H),I),f.name+" involution")
          assert(sameStats(w.H,w.Hcost) && sameStats(w.Hi,w.Hicost),f.name+" witness size")
        }
      }
      ans[mode]=[residues,candidates,candidates ? best : null]
    }
    answers.push(ans)
  }
  assert(cyclic.prior===conjugates.charged,"phase handoff")
  const sum=o=>Object.values(o).reduce((x,y)=>x+y,0)
  const totals={}, tuples=[]
  for(const f of fixtures) for(const n of [16,64,256]) for(const t of [1,4,16])
    for(const kind of ["zero","hot0","hot1","hot2","ones","seed1","seed2","seed3","seed4"])
      tuples.push([f.name,n,t,kind].join("/"))
  const tuple=r=>[r.fixture,r.n,r.t,r.kind].join("/")
  let comparisons=0
  const ledger={}
  const addCounts=obj=>{for(const [k,v] of Object.entries(obj)) ledger[k]=(ledger[k]||0)+v}
  cyclic.setup.forEach(r=>addCounts(r.counts))
  for(const [i,r] of cyclic.rows.entries()){
    assert(tuples[i]===tuple(r),"prefix order")
    const f=fixtures.find(f=>f.name===r.fixture), n=r.n,t=r.t
    const step=m=>n*(4*stats(m).weight+3)
    const charges={direct:t*step(f.Fi)}
    for(const mode of ["weak","strong"]){
      const arm=f[mode]
      for(const [label,w] of [["first",arm.first],["bounded",arm.bounded.selected]]){
        if(label==="bounded" && stats(w.H).weight>=stats(arm.first.H).weight) continue
        charges[mode+"-"+label]=step(w.H)+t*step(f.F)+step(w.Hi)
      }
    }
    assert(Object.keys(charges).length===Object.keys(r.arms).length && Object.keys(charges).every(k=>charges[k]===r.arms[k]),"row arm cost")
    assert(r.checks===Object.keys(charges).length-1 && r.roundtrip===true && r.roundtripExecution===t*step(f.F),"row checks")
    assert(r.charged===sum(r.counts) && r.charged===r.input+sum(charges)+r.roundtripExecution+3*n*(r.checks+1),"row total")
    comparisons+=r.checks; addCounts(r.counts)
    const group=(totals[r.fixture]??={})
    for(const [k,v] of Object.entries(charges))group[k]=(group[k]||0)+v
  }
  assert(tuple(cyclic.partial)===tuples[cyclic.rows.length] && tuple(cyclic.cursor)===tuple(cyclic.partial),"partial cursor")
  assert(cyclic.partial.charged===sum(cyclic.partial.counts),"partial cost")
  addCounts(cyclic.partial.counts)
  assert(Object.keys(ledger).length===Object.keys(cyclic.ledger).length && Object.keys(ledger).every(k=>ledger[k]===cyclic.ledger[k]),"ledger")
  assert(cyclic.prior+sum(ledger)===cyclic.charged && cyclic.charged===cyclic.cap,"cap")
  assert(comparisons===cyclic.checkCount && cyclic.completed===cyclic.rows.length && cyclic.roundtrips===cyclic.completed && cyclic.expected===tuples.length,"coverage")
  return {fixtures:answers,totals,completed:cyclic.completed,expected:tuples.length,comparisons,partial:cyclic.partial.charged,total:cyclic.charged}
}

function replayPrefix(lifts,conjugates,cyclic) {
  const byName=new Map([...lifts.result,...conjugates.result].map(f=>[f.name,f]))
  const sparse=m=>m.flatMap((row,i)=>row.flatMap((p,j)=>Object.entries(p).map(([k,c])=>[i,j,Number(k),c])))
  // Source-oriented scatter convention on the cyclic module.
  function step(terms,x,n){
    const y=new Int32Array(3*n)
    for(const [i,j,k,c] of terms){
      for(let s=0;s<n;s++) y[i*n+((s+k)%n+n)%n]+=c*x[j*n+s]
    }
    return y.map(v=>v%5)
  }
  function times(op,x,n,t){
    const terms=sparse(op)
    for(let i=0;i<t;i++) x=step(terms,x,n)
    return x
  }
  function input(n,kind){
    const x=new Int32Array(3*n)
    if(kind==="ones") x.fill(1)
    if(kind.startsWith("hot")) x[Number(kind.slice(3))*n]=1
    if(kind.startsWith("seed")){
      let state=Number(kind.slice(4))
      for(let j=0;j<x.length;j++){
        state^=state<<13; state^=state>>>17; state^=state<<5
        x[j]=(state>>>0)%5
      }
    }
    return x
  }
  const same=(x,y)=>x.every((v,j)=>y[j]===v)
  let matches=0, roundtrips=0,partialMatches=0
  for(const row of [...cyclic.rows,cyclic.partial]){
    const {fixture,n,t,kind}=row,f=byName.get(fixture)
    const x=input(n,kind), direct=times(f.Fi,x,n,t)
    for(const label of Object.keys(row.arms).filter(s=>s!=="direct")){
      const [mode,variant]=label.split("-")
      const w=variant==="first" ? f[mode].first : f[mode].bounded.selected
      const pre=times(mode==="strong" ? w.H : w.Hi,x,n,1)
      const y=times(w.H,times(f.F,pre,n,t),n,1)
      if(!same(direct,y)) throw Error("cyclic mismatch "+fixture+" "+label)
      if(row===cyclic.partial)partialMatches++;else matches++
    }
    if(row!==cyclic.partial){
      if(!same(times(f.F,direct,n,t),x))throw Error("roundtrip mismatch")
      roundtrips++
    }
  }
  return {matches,roundtrips,partialMatches}
}

if (require.main === module) {
  const fs = require("node:fs")
  const path = require("node:path")
  const dir = process.argv[2]
  if (!dir) throw Error("Pass the directory of the four target JSON files")
  const read = name => JSON.parse(fs.readFileSync(path.join(dir, name+"-prefix.json"),"utf8"))
  const [g,l,c,y] = ["glue","lift","conjugate","cyclic"].map(read)
  console.log(JSON.stringify({audit:audit(g,l,c,y),replay:replayPrefix(l,c,y)},null,2))
}
