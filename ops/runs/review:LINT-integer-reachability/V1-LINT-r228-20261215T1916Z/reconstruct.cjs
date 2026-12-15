function reconstruct(){
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
 const det=(a,b)=>a[0]*b[1]-a[1]*b[0];
 const sig=a=>{let d=0,h=0;for(let i=0;i<a.length;i++){h=gcd(h,a[i][0]);h=gcd(h,a[i][1]);for(let j=0;j<i;j++)d=gcd(d,det(a[j],a[i]))}return d?[2,d]:h?[1,h]:[0,1]};
 const mod=(a,m)=>(a%m+m)%m;
 function oracle(a){
  let pair;for(let i=0;i<a.length&&!pair;i++)for(let j=i+1;j<a.length;j++)if(det(a[i],a[j])){pair=[i,j];break}
  if(pair){const [i,j]=pair,u=a[i],v=a[j],d=det(u,v),m=Math.abs(d);const key=b=>[mod(det(b,v),m),mod(det(u,b),m)].join(",");
   const z=Array(a.length).fill(0), queue=[{b:[0,0],z}], seen=new Map([[key([0,0]),queue[0]]]);
   for(let q=0;q<queue.length;q++)for(let k=0;k<a.length;k++){const p=queue[q],b=[p.b[0]+a[k][0],p.b[1]+a[k][1]],s=key(b);if(!seen.has(s)){const z=p.z.slice();z[k]++;const e={b,z};seen.set(s,e);queue.push(e)}}
   return b=>{const p=seen.get(key(b));if(!p)return null;const r=[b[0]-p.b[0],b[1]-p.b[1]],z=p.z.slice();z[i]+=det(r,v)/d;z[j]+=det(u,r)/d;return z};
  }
  const u=a.find(c=>c[0]||c[1]);if(!u)return b=>b[0]||b[1]?null:Array(a.length).fill(0);
  const g=gcd(...u), p=u.map(x=>x/g), k=p[0]?0:1, t=a.map(c=>c[k]/p[k]);const j=t.findIndex(x=>x),m=Math.abs(t[j]);const q=[{v:0,z:Array(a.length).fill(0)}],seen=new Map([[0,q[0]]]);
  for(let i=0;i<q.length;i++)for(let l=0;l<t.length;l++){const v=q[i].v+t[l],r=mod(v,m);if(!seen.has(r)){const z=q[i].z.slice();z[l]++;const e={v,z};seen.set(r,e);q.push(e)}}
  return b=>{if(det(p,b)||b[k]%p[k])return null;const n=b[k]/p[k],e=seen.get(mod(n,m));if(!e)return null;const z=e.z.slice();z[j]+=(n-e.v)/t[j];return z};
 }
 const stats={matrices:0,queries:0,positive:0,rationalFalsePositive:0,rankMatrices:[0,0,0],rankQueries:[0,0,0],rankPositives:[0,0,0],rankFalsePositives:[0,0,0],boundedControls:0,boundedWitnesses:0,boundedMisses:0,boundedAssignments:0,maxWitnessAbs:0,firstBoundedMiss:null,firstRationalFalsePositive:null};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 function check(a,index,width){let [r,d]=sig(a),solve=oracle(a);stats.matrices++;stats.rankMatrices[r]++;
  let bounded=null;if(index%Math.floor((width===2?625:3125)/25)===0 && index/Math.floor((width===2?625:3125)/25)<25){bounded=new Set();stats.boundedControls++;function rec(i,x,y){if(i===a.length){stats.boundedAssignments++;bounded.add(x+","+y);return}for(let z=-3;z<=3;z++)rec(i+1,x+z*a[i][0],y+z*a[i][1])}rec(0,0,0)}
  for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){const b=[x,y],z=solve(b),[s,e]=sig([...a,b]),expected=r===s&&d===e;stats.queries++;stats.rankQueries[r]++;assert((z!==null)===expected,JSON.stringify({a,b,z,r,d,s,e}));if(z){stats.positive++;stats.rankPositives[r]++;assert(z.every(Number.isInteger)&&a.reduce((s,c,i)=>s+c[0]*z[i],0)===x&&a.reduce((s,c,i)=>s+c[1]*z[i],0)===y,"witness");stats.maxWitnessAbs=Math.max(stats.maxWitnessAbs,...z.map(Math.abs))}else if(r===s){stats.rationalFalsePositive++;stats.rankFalsePositives[r]++;stats.firstRationalFalsePositive??={a,b,r,d,e}}
   if(bounded){const hit=bounded.has(b.join(","));assert(!hit||expected,"bounded positive");if(hit)stats.boundedWitnesses++;else if(expected){stats.boundedMisses++;stats.firstBoundedMiss??={a,b,z}}}
  }
 }
 const tails=[[0,0],[1,0],[0,1],[1,1],[2,-1]];let i=0;for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){let a=[[x,y],[u,v]];check(a,i,2);tails.forEach((c,j)=>check([...a,c],i*5+j,3));i++}
 const gramA=[[5,0],[0,0]],gramB=[[3,0],[4,0]];stats.gram={A:oracle(gramA)([1,0]),B:oracle(gramB)([1,0]),A5:oracle(gramA)([5,0]),B5:oracle(gramB)([5,0])};
 return stats;
}
console.log(JSON.stringify(reconstruct(),null,2));
