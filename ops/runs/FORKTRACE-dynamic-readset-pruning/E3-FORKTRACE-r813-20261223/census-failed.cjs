// G1 failed attempt: archived source, not rerun. Replay: node census-failed.cjs
const run = function(){
  // G1 frozen protocol: all 16 bit states × ordered two-toggle sequences; initial u,v then u,v after each edit.
  // 1024 arm traces; 125 named operations maximum per trace, reserved 128000.
  const keys=["s","a","b","c"], arms=["A","B","C","D"], rows=[], totals={}, firstWrong={}, explicit=[];
  for(const arm of arms) totals[arm]={exact:0,wrong:0,ops:{},maxTrace:0};
  for(let n=0;n<16;n++)for(const e1 of keys)for(const e2 of keys)for(const arm of arms){
    let x=Object.fromEntries(keys.map((k,i)=>[k,(n>>i)&1])),u=null,v=null,du=true,dv=true,deps=[],ops={},cnt=0;
    function tick(k,m=1){ops[k]=(ops[k]||0)+m;cnt+=m}
    tick("initial_cell_acquisition",4);
    function read(k){tick("cell_read");return x[k]}
    function cleanU(){let sel=read("s");return read(sel?"a":"b")}
    function ensureU(){
      tick("cache_dirty_test");if(!du)return u;
      const sel=read("s"),branch=sel?"a":"b",next=read(branch),newDeps=arm==="B"?["s","a","b"]:["s",branch];
      tick("value_compare");let changed=u===null||next!==u;
      if(arm!=="D"||changed){
        for(const k of deps){tick("dependency_membership");if(!newDeps.includes(k))tick("edge_delete")}
        for(const k of newDeps){tick("dependency_membership");if(!deps.includes(k))tick("edge_insert")}
        deps=newDeps;
      }
      tick("cache_store",2);u=next;du=false;
      if(changed){tick("invalidation");dv=true}
      return u;
    }
    function query(root){
      tick("query");tick("snapshot_contract_check");
      let y;
      if(arm==="A"){y=cleanU();if(root==="v"){y^=read("c");tick("xor")}}
      else {let z=ensureU();if(root==="u")y=z;else{tick("cache_dirty_test");if(dv){v=z^read("c");tick("xor");tick("cache_store",2);dv=false}y=v}}
      // Distinct direct Boolean expression, not the cached evaluator or its dependency data.
      const o=((x.s & x.a)|((1-x.s)&x.b))^(root==="v"?x.c:0);
      tick("independent_oracle",root==="v"?7:6);tick("oracle_compare");
      return [y,o];
    }
    function edit(k){
      tick("edit_delivery_check");tick("edit_apply");x[k]^=1;
      if(arm!=="A"){tick("dependency_membership");if(deps.includes(k)){du=true;tick("invalidation")}if(k==="c"){dv=true;tick("invalidation")}}
    }
    for(let stage=0;stage<3;stage++){
      if(stage)edit(stage===1?e1:e2);
      for(const root of ["u","v"]){
        const [actual,oracle]=query(root), good=actual===oracle;
        const row=[arm,n,e1,e2,stage,root,actual,oracle,arm==="A"?["s",x.s?"a":"b"]:deps.slice(),root==="v"?["u","c"]:[]];
        rows.push(row);totals[arm][good?"exact":"wrong"]++;
        if(!good&&!firstWrong[arm])firstWrong[arm]=row;
        if(n===0&&e1==="s"&&e2==="a")explicit.push(row)
      }
    }
    if(cnt>125)throw Error("trace exceeds frozen 125 operation bound: "+cnt);
    totals[arm].maxTrace=Math.max(totals[arm].maxTrace,cnt);
    for(const [k,v] of Object.entries(ops))totals[arm].ops[k]=(totals[arm].ops[k]||0)+v;
  }
  const totalNamedOps=Object.values(totals).flatMap(a=>Object.values(a.ops)).reduce((a,b)=>a+b,0);
  return {protocol:"G1 census; all initial states and ordered toggle pairs, initial and post-edit u then v; lazy rebuild on root demand; dirty v on c or changed u; D keeps old readset on equal u; all edit delivery and snapshots trusted in this group.",rowSchema:["arm","initial_bits_s_a_b_c_lsb_first","edit1","edit2","stage","root","answer","oracle","u_readset","v_readset"],reserved:128000,totalNamedOps,totals,firstWrong,explicit,rows};
};
console.log(JSON.stringify(run()));
