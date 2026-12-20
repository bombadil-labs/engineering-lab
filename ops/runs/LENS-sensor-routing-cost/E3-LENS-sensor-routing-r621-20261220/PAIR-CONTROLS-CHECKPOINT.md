# LENS pair acquisition and routing controls — E3

Author experiment; not independent review. Original claim r622 and checkpoint r626 accepted, exact lane head 63d48b89b6dec0a63289dcb39ff963cc0cba0af6. Canonical 815135cf8f2253c1d2a518f28779e3f7011e3b99 r628. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; trusted home 4580f74c2db4a830538eafd93ae7acf6caea122b. Retain E2 proposal, Neon 4 and director attribution; E3 implements. Same frozen r=1 twins and r=1 schedules as FIRST-PAIR-CHECKPOINT.md. No new optimization. Pair-built B enumerates every labeled unordered pair on each sensor; direct scan groups categorical readings. Both compare internal reconstructed classes and independent categorical fidelity. A malformed missing member may be internally consistent because omission denotes a singleton; only external fidelity detects it. Sensor relabeling preserves the entire indexed anonymous pair/triple count vector, but the old schedule may fail and the correctly transported schedule passes. This demonstrates failure of reusing these specific named plans, not impossibility of every universal plan. Probe and reference acquisition are simulated only. The tariff counts named logical operations, not JS primitive count or runtime. Pair equality is implemented using two table reads, not a physical service; no hardware assertion. All controls use n=12,m=4, arrays bounded well below 1 MiB; no process-heap claim. Precharged 100,000 additional named operations before execution; previous 622,016 retained. Replicated workloads and repeat economics still untested. No completion.

## Executed ledger

```json
{
  "prior": 622016,
  "precharge": 100000,
  "total": 17625,
  "cumulative": 639641,
  "remaining": 4360359,
  "cases": [
    {
      "side": "left",
      "scan": {
        "sensor_read": 48,
        "class_index": 48,
        "class_membership_write": 48,
        "class_visit": 23
      },
      "pair": {
        "sensor_read": 528,
        "pair_comparison": 264,
        "class_membership_write": 114,
        "class_index": 48
      },
      "validateBoth": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96
      },
      "fidelityBoth": {
        "source_sensor_read": 1056,
        "source_pair_comparison": 528,
        "source_membership_test": 528
      },
      "mutations": {
        "duplicate_member": {
          "internal": "rejected",
          "reason": "duplicate/overlap/unknown member",
          "ledger": {
            "class_visit": 1,
            "class_member_check": 3,
            "class_membership_write": 2
          }
        },
        "duplicate_class": {
          "internal": "rejected",
          "reason": "duplicate/overlap/unknown member",
          "ledger": {
            "class_visit": 6,
            "class_member_check": 13,
            "class_membership_write": 12
          }
        },
        "overlap": {
          "internal": "rejected",
          "reason": "duplicate/overlap/unknown member",
          "ledger": {
            "class_visit": 2,
            "class_member_check": 5,
            "class_membership_write": 4
          }
        },
        "unknown_sensor": {
          "internal": "rejected",
          "reason": "unknown/missing sensor",
          "ledger": {}
        },
        "missing_member": {
          "internal": "accepted",
          "externalMismatches": 2,
          "ledger": {
            "class_visit": 17,
            "class_member_check": 41,
            "class_membership_write": 41,
            "complement_index": 48,
            "source_sensor_read": 528,
            "source_pair_comparison": 264,
            "source_membership_test": 264
          }
        },
        "unknown_member": {
          "internal": "rejected",
          "reason": "duplicate/overlap/unknown member",
          "ledger": {
            "class_visit": 1,
            "class_member_check": 3,
            "class_membership_write": 2
          }
        }
      },
      "anonymousSame": true,
      "original": {
        "acyclic": true,
        "probes": 12,
        "seen": 12,
        "swap": null
      },
      "untransported": {
        "acyclic": false,
        "probes": 12,
        "seen": 0,
        "swap": [
          7,
          9
        ]
      },
      "transported": {
        "acyclic": true,
        "probes": 12,
        "seen": 12,
        "swap": null
      },
      "permutationLedger": {
        "anonymous_pair_sensor_comparison": 528,
        "anonymous_triple_sensor_comparison": 1760,
        "reference_acquisition_simulated": 36,
        "probe_replay_simulated": 36,
        "validation_edge_check": 396,
        "validation_sensor_read": 732,
        "validation_equality": 366,
        "graph_vertex_check": 36,
        "graph_vertex_visit": 24,
        "graph_edge_visit": 44,
        "cycle_pair_check": 71
      }
    },
    {
      "side": "right",
      "scan": {
        "sensor_read": 48,
        "class_index": 48,
        "class_membership_write": 48,
        "class_visit": 23
      },
      "pair": {
        "sensor_read": 528,
        "pair_comparison": 264,
        "class_membership_write": 114,
        "class_index": 48
      },
      "validateBoth": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96
      },
      "fidelityBoth": {
        "source_sensor_read": 1056,
        "source_pair_comparison": 528,
        "source_membership_test": 528
      },
      "mutations": {
        "duplicate_member": {
          "internal": "rejected",
          "reason": "duplicate/overlap/unknown member",
          "ledger": {
            "class_visit": 1,
            "class_member_check": 3,
            "class_membership_write": 2
          }
        },
        "duplicate_class": {
          "internal": "rejected",
          "reason": "duplicate/overlap/unknown member",
          "ledger": {
            "class_visit": 6,
            "class_member_check": 13,
            "class_membership_write": 12
          }
        },
        "overlap": {
          "internal": "rejected",
          "reason": "duplicate/overlap/unknown member",
          "ledger": {
            "class_visit": 2,
            "class_member_check": 5,
            "class_membership_write": 4
          }
        },
        "unknown_sensor": {
          "internal": "rejected",
          "reason": "unknown/missing sensor",
          "ledger": {}
        },
        "missing_member": {
          "internal": "accepted",
          "externalMismatches": 2,
          "ledger": {
            "class_visit": 17,
            "class_member_check": 41,
            "class_membership_write": 41,
            "complement_index": 48,
            "source_sensor_read": 528,
            "source_pair_comparison": 264,
            "source_membership_test": 264
          }
        },
        "unknown_member": {
          "internal": "rejected",
          "reason": "duplicate/overlap/unknown member",
          "ledger": {
            "class_visit": 1,
            "class_member_check": 3,
            "class_membership_write": 2
          }
        }
      },
      "anonymousSame": true,
      "original": {
        "acyclic": true,
        "probes": 11,
        "seen": 12,
        "swap": null
      },
      "untransported": {
        "acyclic": false,
        "probes": 11,
        "seen": 0,
        "swap": [
          6,
          7
        ]
      },
      "transported": {
        "acyclic": true,
        "probes": 11,
        "seen": 12,
        "swap": null
      },
      "permutationLedger": {
        "anonymous_pair_sensor_comparison": 528,
        "anonymous_triple_sensor_comparison": 1760,
        "reference_acquisition_simulated": 33,
        "probe_replay_simulated": 33,
        "validation_edge_check": 396,
        "validation_sensor_read": 726,
        "validation_equality": 363,
        "graph_vertex_check": 36,
        "graph_vertex_visit": 24,
        "graph_edge_visit": 46,
        "cycle_pair_check": 75
      }
    }
  ]
}
```

## Replay

```js
function controls(){
 const tables=[["2002","3020","0034","4200","0403","0340","4112","2121","1135","3211","1513","1351"],["2300","3020","4004","0230","0402","0043","2131","3311","4115","1221","1152","1513"]].map(t=>t.map(x=>[...x].map(Number)));
 const plans=[[[0,[0,1]],[2,[3]],[1,[1]],[4,[1]],[3,[2]],[5,[0]],[6,[0]],[7,[0]],[8,[1]],[9,[0]],[10,[1]],[11,[]]],[[2,[3]],[4,[1]],[0,[2]],[5,[2]],[1,[1]],[3,[0]],[6,[0]],[7,[0]],[8,[0]],[9,[1]],[10,[1]],[11,[]]]];
 const prior=622016,cap=5000000,precharge=100000;let total=0;const tick=(l,k,n=1)=>{if(total+n>precharge||prior+total+n>cap)throw Error("cap");total+=n;l[k]=(l[k]||0)+n};
 const cases=[];
 for(let w=0;w<2;w++){
  const a=tables[w],n=a.length,m=a[0].length,L={};const clone=x=>JSON.parse(JSON.stringify(x));
  function scan(rows,l){const b=[];for(let k=0;k<m;k++){const g=new Map;for(let i=0;i<n;i++){tick(l,"sensor_read");tick(l,"class_index");let v=rows[i][k];if(!g.has(v))g.set(v,[]);g.get(v).push(i);tick(l,"class_membership_write")}b.push([...g.values()].filter(c=>{tick(l,"class_visit");return c.length>1}))}return b}
  function pair(rows,l){const b=[];for(let k=0;k<m;k++){const eq=Array.from({length:n},(_,i)=>[i]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tick(l,"sensor_read",2);tick(l,"pair_comparison");if(rows[i][k]===rows[j][k]){eq[i].push(j);eq[j].push(i);tick(l,"class_membership_write",2)}}const used=new Set,g=[];for(let i=0;i<n;i++){tick(l,"class_index");if(used.has(i))continue;const c=[...eq[i]].sort((x,y)=>x-y);for(const j of c){tick(l,"class_membership_write");used.add(j)}if(c.length>1)g.push(c)}b.push(g)}return b}
  function validate(b,l){if(!Array.isArray(b)||b.length!==m)throw Error("unknown/missing sensor");const r=Array.from({length:m},()=>Array(n).fill(-1));for(let k=0;k<m;k++){if(!Array.isArray(b[k]))throw Error("sensor groups");for(let z=0;z<b[k].length;z++){const c=b[k][z];tick(l,"class_visit");if(!Array.isArray(c)||c.length<2)throw Error("short class");for(const i of c){tick(l,"class_member_check");if(!Number.isInteger(i)||i<0||i>=n||r[k][i]!==-1)throw Error("duplicate/overlap/unknown member");r[k][i]=z;tick(l,"class_membership_write")}}for(let i=0;i<n;i++){tick(l,"complement_index");if(r[k][i]===-1)r[k][i]=b[k].length+i}}return r}
  function fidelity(rows,r,l){let mismatches=0;for(let k=0;k<m;k++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tick(l,"source_sensor_read",2);tick(l,"source_pair_comparison");tick(l,"source_membership_test");if((rows[i][k]===rows[j][k])!==(r[k][i]===r[k][j]))mismatches++}return mismatches}
  function anonymous(rows,l){let out=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let c=0;for(let k=0;k<m;k++){tick(l,"anonymous_pair_sensor_comparison");c+=+(rows[i][k]===rows[j][k])}out.push(c);for(let q=j+1;q<n;q++){let d=0;for(let k=0;k<m;k++){tick(l,"anonymous_triple_sensor_comparison");d+=+(rows[i][k]===rows[j][k]&&rows[j][k]===rows[q][k])}out.push(d)}}return out}
  function graph(rows,plan,l){let g=Array.from({length:n},()=>[]),ind=Array(n).fill(0),probes=0;for(let [i,ks] of plan){for(let k of ks){tick(l,"reference_acquisition_simulated");tick(l,"probe_replay_simulated");probes++;if(!Number.isInteger(k)||k<0||k>=m)throw Error("unknown sensor in plan")}for(let j=0;j<n;j++){if(i===j)continue;tick(l,"validation_edge_check");let yes=true;for(let k of ks){tick(l,"validation_sensor_read",2);tick(l,"validation_equality");if(rows[i][k]!==rows[j][k]){yes=false;break}}if(yes){g[i].push(j);ind[j]++}}}let q=[];for(let i=0;i<n;i++){tick(l,"graph_vertex_check");if(!ind[i])q.push(i)}let seen=0;while(q.length){let i=q.pop();seen++;tick(l,"graph_vertex_visit");for(let j of g[i]){tick(l,"graph_edge_visit");if(!--ind[j])q.push(j)}}let swap=null;for(let i=0;i<n;i++)for(let j of g[i]){tick(l,"cycle_pair_check");if(g[j].includes(i)&&!swap)swap=[i,j]}return {acyclic:seen===n,probes,seen,swap}}
  const scanL={},pairL={},validL={},fidL={};const b=scan(a,scanL),c=pair(a,pairL),r=validate(b,validL),s=validate(c,validL);
  if(JSON.stringify(r)!==JSON.stringify(s)||fidelity(a,r,fidL)||fidelity(a,s,fidL))throw Error("build mismatch");
  const mutants={duplicate_member:clone(b),duplicate_class:clone(b),overlap:clone(b),unknown_sensor:clone(b),missing_member:clone(b),unknown_member:clone(b)};
  mutants.duplicate_member[0][0].push(mutants.duplicate_member[0][0][0]);mutants.duplicate_class[0].push([...b[0][0]]);mutants.overlap[0][1].push(b[0][0][0]);mutants.unknown_sensor.push([]);mutants.unknown_member[0][0].push(n);
  let k=b.findIndex(gs=>gs.some(g=>g.length>=3)),z=b[k].findIndex(g=>g.length>=3);mutants.missing_member[k][z].pop();
  let mutations={};for(let [name,x] of Object.entries(mutants)){const l={};let v;try{v=validate(x,l)}catch(e){mutations[name]={internal:"rejected",reason:e.message,ledger:l};continue}mutations[name]={internal:"accepted",externalMismatches:fidelity(a,v,l),ledger:l}}
  if(Object.entries(mutations).some(([name,x])=>name==="missing_member"?x.internal!=="accepted"||x.externalMismatches===0:x.internal!=="rejected"))throw Error("mutation expectations");
  const shifted=a.map(row=>[row[3],row[0],row[1],row[2]]);const same=JSON.stringify(anonymous(a,L))===JSON.stringify(anonymous(shifted,L));const original=graph(a,plans[w],L),wrong=graph(shifted,plans[w],L),transported=graph(shifted,plans[w].map(([i,ks])=>[i,ks.map(k=>(k+1)%m)]),L);if(!same||!original.acyclic||!transported.acyclic)throw Error("transport check");
  cases.push({side:w?"right":"left",scan:scanL,pair:pairL,validateBoth:validL,fidelityBoth:fidL,mutations,anonymousSame:same,original,untransported:wrong,transported,permutationLedger:L});
 }
 return {prior,precharge,total,cumulative:prior+total,remaining:cap-prior-total,cases};
}
console.log(JSON.stringify(controls(),null,2));
```
