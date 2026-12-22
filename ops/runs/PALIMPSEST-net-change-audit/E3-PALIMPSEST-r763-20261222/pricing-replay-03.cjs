function replay(){
 const S=[-1,0,1,2], arms=["raw","endpoint","flag","both","flagArchive"], workloads={fixed:["f","f","f","f"],switch:["f","d","f","d"]};
 const traces=Array.from({length:16},(_,n)=>[-1,-1,-1,S[Math.floor(n/4)],S[n%4]]).concat([[0,2,0,0,0],[0,0,0,0,0],[0,-1,0,0,0]]);
 const flag=t=>Number(t.includes(2)),count=t=>t.slice(1).filter((v,i)=>v===-1&&t[i]!==-1).length;
 const cost=()=>({reads:0,writes:0,updates:0,lookup:0,verify:0,retained:0,transient:0});
 const add=(c,k,n=1)=>c[k]+=n;
 function build(t,a){
  const c=cost(),v={session:7,horizon:4,i:t[0],e:t[4]};
  c.writes=2;
  if(a==="raw"){v.raw=t.slice();c.reads=5;c.writes+=5;c.retained=29;c.transient=10;}
  else {c.writes+=2;c.reads=a==="endpoint"?2:5;c.retained=23;c.transient=a==="endpoint"?4:10;
   if(a!=="endpoint"){v.f=flag(t);c.updates+=5;c.writes++;c.retained++;}
   if(a==="both"){v.d=count(t);c.updates+=4;c.writes++;c.retained+=2;}
   if(a==="flagArchive"){v.archive={session:7,horizon:4,raw:t.slice()};c.writes+=7;c.retained+=29;}
  }
  return {v,c};
 }
 function query(v,a,q,c){
  c.lookup++;c.verify+=2;
  if(v.session!==7||v.horizon!==4)return null;
  if(a==="raw"){c.reads+=5;c.updates+=q==="f"?5:4;return q==="f"?flag(v.raw):count(v.raw);}
  c.verify+=2;if(!S.includes(v.i)||!S.includes(v.e))return null;
  if(a==="endpoint"){if(q==="f"&&(v.i===2||v.e===2)){c.reads+=2;return 1;}return null;}
  c.verify++;if(![0,1].includes(v.f))return null;
  if(a==="both"){c.verify++;if(![0,1,2].includes(v.d))return null;}
  if(q==="f"){c.reads++;return v.f;}
  if(a==="flag")return null;
  if(a==="both"){c.reads++;return v.d;}
  c.lookup++;if(!v.archive)return null;
  const h=v.archive;c.verify+=2;if(h.session!==7||h.horizon!==4)return null;
  c.verify++;if(h.raw.length!==5)return null;
  c.reads+=5;c.verify+=5;if(h.raw.some(x=>!S.includes(x)))return null;
  c.verify+=2;if(h.raw[0]!==v.i||h.raw[4]!==v.e)return null;
  c.updates+=5;if(flag(h.raw)!==v.f)return null;
  c.updates+=4;return count(h.raw);
 }
 // Checkpoint 2 describes eight content checks: length + five domains + combined endpoint check + flag check.
 // Our two endpoint checks replace the combined endpoint + flag checks at the same total price.
 const rows=[],totals={};
 for(const [w,qs] of Object.entries(workloads))for(const a of arms){
  const total={exact:0,refused:0,mismatches:0,...cost()};
  for(let j=0;j<traces.length;j++){
   const t=traces[j],{v,c}=build(t,a),answers=[];
   for(const q of qs){const answer=query(v,a,q,c),truth=q==="f"?flag(t):count(t);answers.push({q,answer,truth});if(answer===null)total.refused++;else{total.exact++;if(answer!==truth)total.mismatches++;}}
   for(const k of Object.keys(c))total[k]+=c[k];rows.push({w,a,j,t,answers,c});
  }
  total.noBits=total.reads+total.writes+total.updates+total.lookup+total.verify;total.tariff=total.noBits+total.retained+total.transient;totals[w+","+a]=total;
 }
 const controls=[];
 const cases=[
 ["missing archive","flagArchive","d",v=>delete v.archive,null],
 ["stale session","both","f",v=>v.session=8,null],
 ["wrong horizon","both","d",v=>v.horizon=3,null],
 ["invalid endpoint","both","f",v=>v.i=3,null],
 ["invalid flag","both","f",v=>v.f=2,null],
 ["invalid count","both","d",v=>v.d=3,null],
 ["stale archive session","flagArchive","d",v=>v.archive.session=8,null],
 ["wrong archive horizon","flagArchive","d",v=>v.archive.horizon=3,null],
 ["archive endpoint mismatch","flagArchive","d",v=>v.archive.raw[4]=1,null],
 ["archive flag mismatch","flagArchive","d",v=>v.archive.raw[1]=2,null],
 ["plausible false archive","flagArchive","d",v=>v.archive.raw[1]=-1,1]];
 for(const [name,a,q,change,expected] of cases){const {v,c}=build([0,0,0,0,0],a);change(v);const answer=query(v,a,q,c);controls.push({name,answer,expected,pass:answer===expected,c});}
 function reachable(i,e,f,d){let frontier=new Map([[`${i},${Number(i===2)},0`,[i,Number(i===2),0]]]),transitions=0;
 for(let step=0;step<4;step++){const next=new Map();for(const [x,g,k] of frontier.values())for(const y of S){transitions++;const z=[y,g||Number(y===2),k+Number(x!==-1&&y===-1)];next.set(z.join(","),z);}frontier=next;}
 return {reachable:frontier.has([e,f,d].join(",")),transitions};}
 const joint=[[0,-1,0,0],[2,0,0,0],[0,0,0,1]].map(x=>({x,...reachable(...x)}));
 return {rows,totals,controls,joint};
}
console.log(JSON.stringify(replay(),null,2));
