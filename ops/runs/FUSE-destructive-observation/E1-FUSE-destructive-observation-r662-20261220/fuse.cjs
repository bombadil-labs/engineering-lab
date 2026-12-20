function experiment(pairs){
 const maps=[[0,1,2,3],[0,0,2,2],[0,1,0,1],[0,0,0,0],[1,0,3,2],[2,3,0,1],[0,2,1,3],[0,0,1,1]],masks=[1,2,3,5,6,7];
 const rows=[],ledger=[];let used=0,cursor=0;
 for(const ids of pairs){
  const counts={acquisition:0,validation:0,setup:0,word:0,raw_read:0,raw_transition:0,decode:0,search_state:0,search_read:0,search_transition:0,search_branch:0,audit_node:0,audit_read:0,audit_transition:0,oracle_tree:0,oracle_read:0,oracle_transition:0,serialize_byte:0,control:0,denied:0};let local=0;
  const tick=(k,n=1)=>{if(local+n>25000){counts.denied+=n;throw Error("reserved bound exceeded");}counts[k]+=n;local+=n;};
  try{
   tick("setup");const actions=ids.map(id=>{tick("acquisition");let map=maps[Math.floor(id/6)],mask=masks[id%6];for(const v of map){tick("validation");if(v<0||v>3||!Number.isInteger(v))throw Error("invalid map");}tick("validation");if(!Number.isInteger(mask)||mask<1||mask>7)throw Error("invalid mask");return {map,mask};});
   function world(acts){
    const initial=[0,1,2,3].map(x=>[x,x]);tick("setup",4);
    function traces(word){let out=[];for(let h=0;h<4;h++){let s=h,t="";for(const a of word){tick("raw_read");t+=String((acts[a].mask>>s)&1);tick("raw_transition");s=acts[a].map[s];}tick("decode");out.push([h,t,s]);}return out;}
    function distinct(xs){let seen=new Set();for(const x of xs){tick("decode");seen.add(x);}return seen.size===4;}
    let fixed=null;for(let d=0;d<=4&&!fixed;d++){for(let k=0;k<2**d;k++){tick("word");let w=Array.from({length:d},(_,i)=>(k>>(d-i-1))&1);let tr=traces(w);if(distinct(tr.map(x=>x[1]))){fixed={depth:d,word:w,traces:tr};break;}}}
    function solve(ps,d){tick("search_state");if(ps.length===0)return ["E"];if(ps.length===1)return ["L",ps[0][0]];if(d===0)return undefined;
      for(let a=0;a<2;a++){tick("search_branch");let bins=[[],[]];for(const [h,s] of ps){tick("search_read");let b=(acts[a].mask>>s)&1;tick("search_transition");bins[b].push([h,acts[a].map[s]]);}let l=solve(bins[0],d-1);if(l===undefined)continue;let r=solve(bins[1],d-1);if(r!==undefined)return ["Q",a,l,r];}return undefined;}
    function audit(tree){let out=[];for(let h=0;h<4;h++){let s=h,t="",calls=0,node=tree;while(node[0]==="Q"){tick("audit_node");let a=acts[node[1]];tick("audit_read");let b=Math.floor(a.mask/2**s)%2;tick("audit_transition");s=a.map[s];t+=b;calls++;node=node[b+2];}tick("audit_node");if(node[0]!=="L"||node[1]!==h)throw Error("raw audit disagreement");out.push([h,t,s,calls,node[1]]);}return out;}
    let adaptive=null;for(let d=0;d<=4;d++){let tree=solve(initial,d);if(tree!==undefined){let raw=audit(tree),bytes=JSON.stringify(tree).length;tick("serialize_byte",bytes);adaptive={depth:d,tree,raw,bytes,calls:Math.max(...raw.map(x=>x[3]))};break;}}
    let oracle=null;for(let d=0;d<=2&&oracle===null;d++){const n=2**d-1;for(let k=0;k<2**n;k++){tick("oracle_tree");let paths=[];for(let h=0;h<4;h++){let s=h,idx=0,code="";for(let j=0;j<d;j++){let a=acts[(k>>idx)&1];tick("oracle_read");let b=Math.floor(a.mask/2**s)%2;tick("oracle_transition");s=a.map[s];code+=b;idx=2*idx+1+b;}paths.push(code);}if(distinct(paths)){oracle=d;break;}}}
    if(oracle!==(adaptive&&adaptive.depth<=2?adaptive.depth:null))throw Error("depth<=2 oracle disagreement");
    let collisions=[],sameReadoutPairs=[];for(let a=0;a<2;a++){const tr=traces([a]);for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){tick("control");if(tr[i][1]===tr[j][1]&&tr[i][2]===tr[j][2])collisions.push({action:a,origins:[i,j],transcript:tr[i][1],current:tr[i][2]});if(tr[i][1]===tr[j][1]&&tr[i][2]!==tr[j][2])sameReadoutPairs.push({action:a,origins:[i,j],currents:[tr[i][2],tr[j][2]]});}}
    return {fixed,adaptive,oracleDepth2:oracle,collisions,sameReadoutPairs};
   }
   const actual=world(actions);tick("setup",2);const control=world(actions.map(a=>({mask:a.mask,map:maps[0]})));
   rows.push({ids,actual,control});ledger.push({cursor,ids,counts,observed:local,reserved:25000});used+=local;cursor++;
  }catch(e){return {rows,ledger,cursor,observed:used+local,failed:{ids,counts,observed:local,error:String(e)},reserved:25000*pairs.length};}
 }
 return {rows,ledger,cursor,observed:used,reserved:25000*pairs.length};
}
const pairs=[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9],[0,10],[0,11],[0,12],[2,3],[20,21],[0,24],[2,20],[8,15],[26,39],[21,20],[15,8]];
console.log(JSON.stringify(experiment(pairs),null,2));
