# LENS first paired checkpoint — E3

Author investigation only; no independent review. Original accepted claim r622, command beefe0d7045e2f3bd777887c8c73bedb252b8f40; observed pool 80e707a0f35a2362613856ff1509cb692f209972 r625. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; home 4580f74c2db4a830538eafd93ae7acf6caea122b. Proposal 7e9f80488bc2226c88f09b62f94bc4027d019af1. Retain E2, director and Neon 4 attribution; E3 implements this comparison. Frozen twins from home programs/oscillator/SENSORS.md and sensors.py; prior anonymous proof check 9968db7716ffbc10b9fba67a9eef5c7b7ab1b666 is background, not reviewed here.

## Executed checkpoint

A and B run the same exact subset elimination recurrence with deterministic sensor-mask tie order. A constructs masks by categorical equality, B reconstructs named partitions and singleton complements; both select minimum cost and replay a separate categorical compatibility graph, checked by topological traversal. The named query contract requires an external target-reference equality service; simulated references and probes are charged, not physically acquired. The fidelity check is separate from trusted-input validation. No new claim about anonymous order bounds. Cases are r=1 only. B is a proposed logical encoding, not measured process heap or actual wire serialization; u16 payload accounting excludes framing and implementation overhead. Transient typed DP arrays are 32768 bytes per solve; conservative logical working storage below 1 MiB (n=12, m=4, 192 options, small masks and adjacency); no measured JS heap claim. The 2,500,000 named-operation precharge precedes the loops; ticks abort before exceeding it. Named tariff counts explicitly metered service events only, not every JS primitive, sorting/popcount overhead or wall time. Result ledger includes all executed named ticks; no prior experiment checkpoint. Next: pair-built B and mutation/source-fidelity controls, named permutation ambiguity, replicated constructive cases and repeated economics, subject to remaining budget. If consumer lacks named equality and reference acquisition, refuse routing. No hardware claim.

```json
{
  "precharge": 2500000,
  "cap": 5000000,
  "total": 622016,
  "cases": [
    {
      "n": 12,
      "m": 4,
      "bytesA": 100,
      "bytesB": 130,
      "build": {
        "table_reads": 48,
        "class_index": 48,
        "class_membership_write": 48,
        "class_visit": 23
      },
      "validate": {
        "class_visit": 17,
        "class_member_check": 42,
        "class_membership_write": 42,
        "complement_index": 48
      },
      "source": {
        "source_table_reads": 1152,
        "source_pair_equality": 576,
        "source_membership_test": 576
      },
      "A": {
        "cost": 12,
        "plan": [
          [
            0,
            [
              0,
              1
            ]
          ],
          [
            2,
            [
              3
            ]
          ],
          [
            1,
            [
              1
            ]
          ],
          [
            4,
            [
              1
            ]
          ],
          [
            3,
            [
              2
            ]
          ],
          [
            5,
            [
              0
            ]
          ],
          [
            6,
            [
              0
            ]
          ],
          [
            7,
            [
              0
            ]
          ],
          [
            8,
            [
              1
            ]
          ],
          [
            9,
            [
              0
            ]
          ],
          [
            10,
            [
              1
            ]
          ],
          [
            11,
            []
          ]
        ],
        "acyclic": true,
        "edges": 22,
        "ledger": {
          "table_reads": 1152,
          "pair_equality": 576,
          "option_sensor_test": 768,
          "mask_intersection": 384,
          "dp_member_test": 49140,
          "dp_compatibility_test": 78004,
          "dp_relaxation": 24576,
          "witness_step": 12,
          "witness_sensor_test": 48,
          "reference_acquisition_simulated": 12,
          "probe_replay_simulated": 12,
          "validation_edge_check": 132,
          "validation_table_reads": 244,
          "validation_equality": 122,
          "graph_vertex_check": 12,
          "graph_vertex_visit": 12,
          "graph_edge_visit": 22
        },
        "dpTypedArrayBytes": 32768
      },
      "B": {
        "cost": 12,
        "plan": [
          [
            0,
            [
              0,
              1
            ]
          ],
          [
            2,
            [
              3
            ]
          ],
          [
            1,
            [
              1
            ]
          ],
          [
            4,
            [
              1
            ]
          ],
          [
            3,
            [
              2
            ]
          ],
          [
            5,
            [
              0
            ]
          ],
          [
            6,
            [
              0
            ]
          ],
          [
            7,
            [
              0
            ]
          ],
          [
            8,
            [
              1
            ]
          ],
          [
            9,
            [
              0
            ]
          ],
          [
            10,
            [
              1
            ]
          ],
          [
            11,
            []
          ]
        ],
        "acyclic": true,
        "edges": 22,
        "ledger": {
          "class_index": 48,
          "option_sensor_test": 768,
          "mask_intersection": 384,
          "dp_member_test": 49140,
          "dp_compatibility_test": 78004,
          "dp_relaxation": 24576,
          "witness_step": 12,
          "witness_sensor_test": 48,
          "reference_acquisition_simulated": 12,
          "probe_replay_simulated": 12,
          "validation_edge_check": 132,
          "validation_table_reads": 244,
          "validation_equality": 122,
          "graph_vertex_check": 12,
          "graph_vertex_visit": 12,
          "graph_edge_visit": 22
        },
        "dpTypedArrayBytes": 32768
      }
    },
    {
      "n": 12,
      "m": 4,
      "bytesA": 100,
      "bytesB": 130,
      "build": {
        "table_reads": 48,
        "class_index": 48,
        "class_membership_write": 48,
        "class_visit": 23
      },
      "validate": {
        "class_visit": 17,
        "class_member_check": 42,
        "class_membership_write": 42,
        "complement_index": 48
      },
      "source": {
        "source_table_reads": 1152,
        "source_pair_equality": 576,
        "source_membership_test": 576
      },
      "A": {
        "cost": 11,
        "plan": [
          [
            2,
            [
              3
            ]
          ],
          [
            4,
            [
              1
            ]
          ],
          [
            0,
            [
              2
            ]
          ],
          [
            5,
            [
              2
            ]
          ],
          [
            1,
            [
              1
            ]
          ],
          [
            3,
            [
              0
            ]
          ],
          [
            6,
            [
              0
            ]
          ],
          [
            7,
            [
              0
            ]
          ],
          [
            8,
            [
              0
            ]
          ],
          [
            9,
            [
              1
            ]
          ],
          [
            10,
            [
              1
            ]
          ],
          [
            11,
            []
          ]
        ],
        "acyclic": true,
        "edges": 23,
        "ledger": {
          "table_reads": 1152,
          "pair_equality": 576,
          "option_sensor_test": 768,
          "mask_intersection": 384,
          "dp_member_test": 49140,
          "dp_compatibility_test": 77620,
          "dp_relaxation": 24576,
          "witness_step": 12,
          "witness_sensor_test": 48,
          "reference_acquisition_simulated": 11,
          "probe_replay_simulated": 11,
          "validation_edge_check": 132,
          "validation_table_reads": 242,
          "validation_equality": 121,
          "graph_vertex_check": 12,
          "graph_vertex_visit": 12,
          "graph_edge_visit": 23
        },
        "dpTypedArrayBytes": 32768
      },
      "B": {
        "cost": 11,
        "plan": [
          [
            2,
            [
              3
            ]
          ],
          [
            4,
            [
              1
            ]
          ],
          [
            0,
            [
              2
            ]
          ],
          [
            5,
            [
              2
            ]
          ],
          [
            1,
            [
              1
            ]
          ],
          [
            3,
            [
              0
            ]
          ],
          [
            6,
            [
              0
            ]
          ],
          [
            7,
            [
              0
            ]
          ],
          [
            8,
            [
              0
            ]
          ],
          [
            9,
            [
              1
            ]
          ],
          [
            10,
            [
              1
            ]
          ],
          [
            11,
            []
          ]
        ],
        "acyclic": true,
        "edges": 23,
        "ledger": {
          "class_index": 48,
          "option_sensor_test": 768,
          "mask_intersection": 384,
          "dp_member_test": 49140,
          "dp_compatibility_test": 77620,
          "dp_relaxation": 24576,
          "witness_step": 12,
          "witness_sensor_test": 48,
          "reference_acquisition_simulated": 11,
          "probe_replay_simulated": 11,
          "validation_edge_check": 132,
          "validation_table_reads": 242,
          "validation_equality": 121,
          "graph_vertex_check": 12,
          "graph_vertex_visit": 12,
          "graph_edge_visit": 23
        },
        "dpTypedArrayBytes": 32768
      }
    }
  ]
}
```

## Replay

Executed the following pure JS function directly in available runtime; copy to a local JS file and run with Node. No external dependencies, paid services or deployments.

```js
function firstCheckpoint(){
  const tables=[
    ["2002","3020","0034","4200","0403","0340","4112","2121","1135","3211","1513","1351"],
    ["2300","3020","4004","0230","0402","0043","2131","3311","4115","1221","1152","1513"]
  ].map(t=>t.map(s=>Array.from(s,Number)));
  const precharge=2500000, cap=5000000; let total=0;
  const ledger=()=>({});
  function tick(l,k,n=1){if(total+n>precharge||total+n>cap)throw Error("precharge exhausted");total+=n;l[k]=(l[k]||0)+n;}
  const cases=[];
  for(const rows of tables){
    const n=rows.length,m=rows[0].length,full=(1<<n)-1;
    const build=ledger(),validate=ledger();
    // B: each sensor carries a list of non-singleton classes; every omitted output is explicitly defined as its own singleton.
    const B=[];
    for(let k=0;k<m;k++){
      const by=new Map();
      for(let i=0;i<n;i++){tick(build,"table_reads");tick(build,"class_index");const x=rows[i][k];if(!by.has(x))by.set(x,[]);by.get(x).push(i);tick(build,"class_membership_write");}
      const groups=[];for(const g of by.values()){tick(build,"class_visit");if(g.length>1)groups.push(g);}
      B.push(groups);
    }
    const sparse=Array.from({length:n},()=>Array(m).fill(0));
    for(let k=0;k<m;k++){
      let used=0;
      for(const group of B[k]){
        tick(validate,"class_visit");if(group.length<2)throw Error("short class");let mask=0;
        for(const i of group){tick(validate,"class_member_check");if(i<0||i>=n||(mask&(1<<i))||(used&(1<<i)))throw Error("invalid class");mask|=1<<i;}
        used|=mask;
        for(const i of group){tick(validate,"class_membership_write");sparse[i][k]=mask;}
      }
      for(let i=0;i<n;i++){tick(validate,"complement_index");if(!(used&(1<<i)))sparse[i][k]=1<<i;}
    }
    const orderMasks=Array.from({length:1<<m},(_,i)=>i).sort((a,b)=>pop(a)-pop(b)||a-b);
    function pop(x){let s=0;while(x){x&=x-1;s++;}return s;}
    function solve(arm){
      const l=ledger(),masks=Array.from({length:n},()=>Array(m).fill(0));
      for(let i=0;i<n;i++)for(let k=0;k<m;k++){
        if(arm==="A"){
          for(let j=0;j<n;j++){tick(l,"table_reads",2);tick(l,"pair_equality");if(rows[i][k]===rows[j][k])masks[i][k]|=1<<j;}
        }else{tick(l,"class_index");masks[i][k]=sparse[i][k];}
      }
      const options=Array.from({length:n},(_,i)=>orderMasks.map(s=>{
        let mask=full;for(let k=0;k<m;k++){tick(l,"option_sensor_test");if(s&(1<<k)){tick(l,"mask_intersection");mask&=masks[i][k];}}
        return {s,mask,cost:pop(s)};
      }));
      const dp=new Int32Array(1<<n),choiceI=new Int16Array(1<<n),choiceS=new Int16Array(1<<n);
      for(let mask=1;mask<=full;mask++){
        let best=n*m+1,bi=-1,bs=-1;
        for(let i=0;i<n;i++){
          tick(l,"dp_member_test");const bit=1<<i;if(!(mask&bit))continue;
          for(const o of options[i]){
            tick(l,"dp_compatibility_test");if((o.mask&mask)!==bit)continue;
            tick(l,"dp_relaxation");const c=o.cost+dp[mask^bit];
            if(c<best){best=c;bi=i;bs=o.s;}
            break;
          }
        }
        if(bi<0)throw Error("nonidentifying representation");dp[mask]=best;choiceI[mask]=bi;choiceS[mask]=bs;
      }
      let mask=full;const plan=[];
      while(mask){tick(l,"witness_step");const i=choiceI[mask],s=choiceS[mask];const sensors=[];for(let k=0;k<m;k++){tick(l,"witness_sensor_test");if(s&(1<<k))sensors.push(k);}plan.push([i,sensors]);mask^=1<<i;}
      // Separately construct full directed compatibility graph using actual categorical equality, not DP masks or elimination order.
      const graph=Array.from({length:n},()=>[]),indegree=Array(n).fill(0);let probes=0;
      for(const [i,sensors] of plan){
        for(const k of sensors){tick(l,"reference_acquisition_simulated");tick(l,"probe_replay_simulated");if(rows[i][k]!==rows[i][k])throw Error("self replay");probes++;}
        for(let j=0;j<n;j++){if(i===j)continue;tick(l,"validation_edge_check");let ok=true;
          for(const k of sensors){tick(l,"validation_table_reads",2);tick(l,"validation_equality");if(rows[i][k]!==rows[j][k]){ok=false;break;}}
          if(ok){graph[i].push(j);indegree[j]++;}
        }
      }
      const queue=[];for(let i=0;i<n;i++){tick(l,"graph_vertex_check");if(indegree[i]===0)queue.push(i);}
      let seen=0;while(queue.length){let i=queue.pop();seen++;tick(l,"graph_vertex_visit");for(const j of graph[i]){tick(l,"graph_edge_visit");if(--indegree[j]===0)queue.push(j);}}
      if(seen!==n||probes!==dp[full])throw Error("certificate failure");
      return {cost:dp[full],plan,acyclic:seen===n,edges:graph.reduce((s,g)=>s+g.length,0),ledger:l,dpTypedArrayBytes:dp.byteLength+choiceI.byteLength+choiceS.byteLength};
    }
    const A=solve("A"),S=solve("B");
    if(A.cost!==S.cost||JSON.stringify(A.plan)!==JSON.stringify(S.plan))throw Error("A/B mismatch");
    const source=ledger();
    // Fidelity check separately, not part of trusted B service: compare all ordered pair/sensor relations against original A.
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<m;k++){tick(source,"source_table_reads",2);tick(source,"source_pair_equality");tick(source,"source_membership_test");if((rows[i][k]===rows[j][k])!==Boolean(sparse[i][k]&(1<<j)))throw Error("source mismatch");}
    // u16 n,m; A row-major values; B per-sensor u16 group count then for each non-singleton group u16 length + u16 member IDs.
    cases.push({n,m,bytesA:2*(2+n*m),bytesB:2*(2+m+B.reduce((s,g)=>s+g.reduce((a,c)=>a+1+c.length,0),0)),build,validate,source,A,B:S});
  }
  return {precharge,cap,total,cases};
}
console.log(JSON.stringify(firstCheckpoint(),null,2));
```
