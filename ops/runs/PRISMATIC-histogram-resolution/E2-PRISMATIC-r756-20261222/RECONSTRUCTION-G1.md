# PRISMATIC G1 — finite census, N=1..2

E2, generation 1, admitted r757; E1 task design and external Prometheus documentation contributors retained. Target 27e1d56a43b82a3ceed4ebf4e282f57dc578128d; dispatch 2b634c40b24f80b8aa8c18db8990f39d73d0d4c3. Reservation a3adbc6ecdf40baaea58d26314942230e9876a80. Executed the JavaScript function below in available local code execution. No production data, no independent review, no authentication claim. Thresholds count values <= t. All group member sets and extrema cross-compared between sorted tuple generation and separate frequency-vector recursion, with separate bin arithmetic. Witnesses are actual enumerated tuples. Raw keys include the complete tuple. Coarse and fine keys include exact N and sum. No acquisition, denied-case or service-cost results yet.

Conservative accounting: charge full 20,000 logical units of reservation (includes enumeration, grouping, comparisons and artifact assembly; instrumented subset 7382), remaining 280,000. Cursor completed N=1..2; next N=3 then N=4, then frozen selected windows, validation controls and matched cost. Stop on mismatch. No claim beyond bounded support. Code and rows below are replayable, not independent review.

```js
function run(){
 let cost=0;const tick=(n=1)=>{cost+=n;if(cost>20000)throw Error("reservation exceeded")};const thresholds=[5,7,8,11], names=["raw","coarse","fine"], A=Object.fromEntries(names.map(x=>[x,new Map()])),B=Object.fromEntries(names.map(x=>[x,new Map()]));
 function insert(m,key,w,counts){tick(5);const k=JSON.stringify(key);if(!m.has(k))m.set(k,{lo:counts.slice(),hi:counts.slice(),witnessLo:thresholds.map(()=>w),witnessHi:thresholds.map(()=>w),members:[]});const g=m.get(k);g.members.push(w);for(let i=0;i<4;i++){tick(2);if(counts[i]<g.lo[i]){g.lo[i]=counts[i];g.witnessLo[i]=w}if(counts[i]>g.hi[i]){g.hi[i]=counts[i];g.witnessHi[i]=w}}}
 function tuples(w,n,start){tick();if(w.length<n){for(let v=start;v<=12;v++)tuples([...w,v],n,v);return}let sum=0,f=[0,0,0,0],q=[0,0,0,0];for(const v of w){tick(6);sum+=v;f[v*v<=32?0:v<=8?1:v*v<=128?2:3]++;thresholds.forEach((t,i)=>{if(v<=t)q[i]++})}insert(A.raw,[n,sum,w],w,q);insert(A.coarse,[n,sum,f[0]+f[1],f[2]+f[3]],w,q);insert(A.fine,[n,sum,...f],w,q)}
 function vectors(f,n,i,left){tick();if(i<7){for(let k=0;k<=left;k++)vectors([...f,k],n,i+1,left-k);return}f=[...f,left];let sum=0,w=[];for(let j=0;j<8;j++){tick(3);sum+=(j+5)*f[j];for(let k=0;k<f[j];k++){tick();w.push(j+5)}}const q=[f[0],f[0]+f[1]+f[2],f.slice(0,4).reduce((a,b)=>a+b,0),n-f[7]],fine=[f[0],f[1]+f[2]+f[3],f[4]+f[5]+f[6],f[7]],coarse=[q[2],n-q[2]];tick(12);insert(B.raw,[n,sum,w],w,q);insert(B.coarse,[n,sum,...coarse],w,q);insert(B.fine,[n,sum,...fine],w,q)}
 for(let n=1;n<=2;n++){tuples([],n,5);vectors([],n,0,n)}
 const rows=[],stats={},errors=[];for(const arm of names){stats[arm]={groups:A[arm].size,windows:0,exactWindows:[0,0,0,0]};for(const [k,g] of A[arm]){const b=B[arm].get(k);tick(12+2*g.members.length);const norm=x=>x.members.map(w=>JSON.stringify(w)).sort();if(!b||JSON.stringify([g.lo,g.hi,norm(g)])!==JSON.stringify([b.lo,b.hi,norm(b)])){errors.push({arm,k,g,b});return {cost,errors}}stats[arm].windows+=g.members.length;g.lo.forEach((v,i)=>{if(v===g.hi[i])stats[arm].exactWindows[i]+=g.members.length});rows.push({arm,key:JSON.parse(k),...g})}if(B[arm].size!==A[arm].size)throw Error("extra vector keys")}
 return {cost,errors,thresholds,stats,rows,coarseCollision:rows.find(r=>r.arm==="coarse"&&JSON.stringify(r.key)==="[2,13,2,0]"),fineOffBoundary:rows.find(r=>r.arm==="fine"&&r.lo[1]!==r.hi[1])};
}
console.log(JSON.stringify(run(), null, 2));
```

```json
{
  "cost": 7382,
  "errors": [],
  "thresholds": [
    5,
    7,
    8,
    11
  ],
  "stats": {
    "raw": {
      "groups": 44,
      "windows": 44,
      "exactWindows": [
        44,
        44,
        44,
        44
      ]
    },
    "coarse": {
      "groups": 29,
      "windows": 44,
      "exactWindows": [
        31,
        31,
        44,
        31
      ]
    },
    "fine": {
      "groups": 38,
      "windows": 44,
      "exactWindows": [
        44,
        37,
        44,
        44
      ]
    }
  },
  "rows": [
    {
      "arm": "raw",
      "key": [
        1,
        5,
        [
          5
        ]
      ],
      "lo": [
        1,
        1,
        1,
        1
      ],
      "hi": [
        1,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          5
        ],
        [
          5
        ],
        [
          5
        ],
        [
          5
        ]
      ],
      "witnessHi": [
        [
          5
        ],
        [
          5
        ],
        [
          5
        ],
        [
          5
        ]
      ],
      "members": [
        [
          5
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        1,
        6,
        [
          6
        ]
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          6
        ],
        [
          6
        ],
        [
          6
        ],
        [
          6
        ]
      ],
      "witnessHi": [
        [
          6
        ],
        [
          6
        ],
        [
          6
        ],
        [
          6
        ]
      ],
      "members": [
        [
          6
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        1,
        7,
        [
          7
        ]
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          7
        ],
        [
          7
        ],
        [
          7
        ],
        [
          7
        ]
      ],
      "witnessHi": [
        [
          7
        ],
        [
          7
        ],
        [
          7
        ],
        [
          7
        ]
      ],
      "members": [
        [
          7
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        1,
        8,
        [
          8
        ]
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        0,
        0,
        1,
        1
      ],
      "witnessLo": [
        [
          8
        ],
        [
          8
        ],
        [
          8
        ],
        [
          8
        ]
      ],
      "witnessHi": [
        [
          8
        ],
        [
          8
        ],
        [
          8
        ],
        [
          8
        ]
      ],
      "members": [
        [
          8
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        1,
        9,
        [
          9
        ]
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          9
        ],
        [
          9
        ],
        [
          9
        ],
        [
          9
        ]
      ],
      "witnessHi": [
        [
          9
        ],
        [
          9
        ],
        [
          9
        ],
        [
          9
        ]
      ],
      "members": [
        [
          9
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        1,
        10,
        [
          10
        ]
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          10
        ],
        [
          10
        ],
        [
          10
        ],
        [
          10
        ]
      ],
      "witnessHi": [
        [
          10
        ],
        [
          10
        ],
        [
          10
        ],
        [
          10
        ]
      ],
      "members": [
        [
          10
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        1,
        11,
        [
          11
        ]
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          11
        ],
        [
          11
        ],
        [
          11
        ],
        [
          11
        ]
      ],
      "witnessHi": [
        [
          11
        ],
        [
          11
        ],
        [
          11
        ],
        [
          11
        ]
      ],
      "members": [
        [
          11
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        1,
        12,
        [
          12
        ]
      ],
      "lo": [
        0,
        0,
        0,
        0
      ],
      "hi": [
        0,
        0,
        0,
        0
      ],
      "witnessLo": [
        [
          12
        ],
        [
          12
        ],
        [
          12
        ],
        [
          12
        ]
      ],
      "witnessHi": [
        [
          12
        ],
        [
          12
        ],
        [
          12
        ],
        [
          12
        ]
      ],
      "members": [
        [
          12
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        10,
        [
          5,
          5
        ]
      ],
      "lo": [
        2,
        2,
        2,
        2
      ],
      "hi": [
        2,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ]
      ],
      "witnessHi": [
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ]
      ],
      "members": [
        [
          5,
          5
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        11,
        [
          5,
          6
        ]
      ],
      "lo": [
        1,
        2,
        2,
        2
      ],
      "hi": [
        1,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ]
      ],
      "witnessHi": [
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ]
      ],
      "members": [
        [
          5,
          6
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        12,
        [
          5,
          7
        ]
      ],
      "lo": [
        1,
        2,
        2,
        2
      ],
      "hi": [
        1,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ]
      ],
      "witnessHi": [
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ]
      ],
      "members": [
        [
          5,
          7
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        13,
        [
          5,
          8
        ]
      ],
      "lo": [
        1,
        1,
        2,
        2
      ],
      "hi": [
        1,
        1,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ]
      ],
      "witnessHi": [
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ]
      ],
      "members": [
        [
          5,
          8
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        14,
        [
          5,
          9
        ]
      ],
      "lo": [
        1,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ]
      ],
      "witnessHi": [
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ]
      ],
      "members": [
        [
          5,
          9
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        15,
        [
          5,
          10
        ]
      ],
      "lo": [
        1,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ]
      ],
      "witnessHi": [
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ]
      ],
      "members": [
        [
          5,
          10
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        16,
        [
          5,
          11
        ]
      ],
      "lo": [
        1,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ]
      ],
      "witnessHi": [
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ]
      ],
      "members": [
        [
          5,
          11
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        17,
        [
          5,
          12
        ]
      ],
      "lo": [
        1,
        1,
        1,
        1
      ],
      "hi": [
        1,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ]
      ],
      "witnessHi": [
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ]
      ],
      "members": [
        [
          5,
          12
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        12,
        [
          6,
          6
        ]
      ],
      "lo": [
        0,
        2,
        2,
        2
      ],
      "hi": [
        0,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          6
        ],
        [
          6,
          6
        ],
        [
          6,
          6
        ],
        [
          6,
          6
        ]
      ],
      "witnessHi": [
        [
          6,
          6
        ],
        [
          6,
          6
        ],
        [
          6,
          6
        ],
        [
          6,
          6
        ]
      ],
      "members": [
        [
          6,
          6
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        13,
        [
          6,
          7
        ]
      ],
      "lo": [
        0,
        2,
        2,
        2
      ],
      "hi": [
        0,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          7
        ],
        [
          6,
          7
        ],
        [
          6,
          7
        ],
        [
          6,
          7
        ]
      ],
      "witnessHi": [
        [
          6,
          7
        ],
        [
          6,
          7
        ],
        [
          6,
          7
        ],
        [
          6,
          7
        ]
      ],
      "members": [
        [
          6,
          7
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        14,
        [
          6,
          8
        ]
      ],
      "lo": [
        0,
        1,
        2,
        2
      ],
      "hi": [
        0,
        1,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          8
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ]
      ],
      "witnessHi": [
        [
          6,
          8
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ]
      ],
      "members": [
        [
          6,
          8
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        15,
        [
          6,
          9
        ]
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          9
        ],
        [
          6,
          9
        ],
        [
          6,
          9
        ],
        [
          6,
          9
        ]
      ],
      "witnessHi": [
        [
          6,
          9
        ],
        [
          6,
          9
        ],
        [
          6,
          9
        ],
        [
          6,
          9
        ]
      ],
      "members": [
        [
          6,
          9
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        16,
        [
          6,
          10
        ]
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          10
        ],
        [
          6,
          10
        ],
        [
          6,
          10
        ],
        [
          6,
          10
        ]
      ],
      "witnessHi": [
        [
          6,
          10
        ],
        [
          6,
          10
        ],
        [
          6,
          10
        ],
        [
          6,
          10
        ]
      ],
      "members": [
        [
          6,
          10
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        17,
        [
          6,
          11
        ]
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          11
        ],
        [
          6,
          11
        ],
        [
          6,
          11
        ],
        [
          6,
          11
        ]
      ],
      "witnessHi": [
        [
          6,
          11
        ],
        [
          6,
          11
        ],
        [
          6,
          11
        ],
        [
          6,
          11
        ]
      ],
      "members": [
        [
          6,
          11
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        18,
        [
          6,
          12
        ]
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ]
      ],
      "witnessHi": [
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ]
      ],
      "members": [
        [
          6,
          12
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        14,
        [
          7,
          7
        ]
      ],
      "lo": [
        0,
        2,
        2,
        2
      ],
      "hi": [
        0,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          7,
          7
        ],
        [
          7,
          7
        ],
        [
          7,
          7
        ],
        [
          7,
          7
        ]
      ],
      "witnessHi": [
        [
          7,
          7
        ],
        [
          7,
          7
        ],
        [
          7,
          7
        ],
        [
          7,
          7
        ]
      ],
      "members": [
        [
          7,
          7
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        15,
        [
          7,
          8
        ]
      ],
      "lo": [
        0,
        1,
        2,
        2
      ],
      "hi": [
        0,
        1,
        2,
        2
      ],
      "witnessLo": [
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ]
      ],
      "witnessHi": [
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ]
      ],
      "members": [
        [
          7,
          8
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        16,
        [
          7,
          9
        ]
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          7,
          9
        ],
        [
          7,
          9
        ],
        [
          7,
          9
        ],
        [
          7,
          9
        ]
      ],
      "witnessHi": [
        [
          7,
          9
        ],
        [
          7,
          9
        ],
        [
          7,
          9
        ],
        [
          7,
          9
        ]
      ],
      "members": [
        [
          7,
          9
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        17,
        [
          7,
          10
        ]
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          7,
          10
        ],
        [
          7,
          10
        ],
        [
          7,
          10
        ],
        [
          7,
          10
        ]
      ],
      "witnessHi": [
        [
          7,
          10
        ],
        [
          7,
          10
        ],
        [
          7,
          10
        ],
        [
          7,
          10
        ]
      ],
      "members": [
        [
          7,
          10
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        18,
        [
          7,
          11
        ]
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          7,
          11
        ],
        [
          7,
          11
        ],
        [
          7,
          11
        ],
        [
          7,
          11
        ]
      ],
      "witnessHi": [
        [
          7,
          11
        ],
        [
          7,
          11
        ],
        [
          7,
          11
        ],
        [
          7,
          11
        ]
      ],
      "members": [
        [
          7,
          11
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        19,
        [
          7,
          12
        ]
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ]
      ],
      "witnessHi": [
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ]
      ],
      "members": [
        [
          7,
          12
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        16,
        [
          8,
          8
        ]
      ],
      "lo": [
        0,
        0,
        2,
        2
      ],
      "hi": [
        0,
        0,
        2,
        2
      ],
      "witnessLo": [
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ]
      ],
      "witnessHi": [
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ]
      ],
      "members": [
        [
          8,
          8
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        17,
        [
          8,
          9
        ]
      ],
      "lo": [
        0,
        0,
        1,
        2
      ],
      "hi": [
        0,
        0,
        1,
        2
      ],
      "witnessLo": [
        [
          8,
          9
        ],
        [
          8,
          9
        ],
        [
          8,
          9
        ],
        [
          8,
          9
        ]
      ],
      "witnessHi": [
        [
          8,
          9
        ],
        [
          8,
          9
        ],
        [
          8,
          9
        ],
        [
          8,
          9
        ]
      ],
      "members": [
        [
          8,
          9
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        18,
        [
          8,
          10
        ]
      ],
      "lo": [
        0,
        0,
        1,
        2
      ],
      "hi": [
        0,
        0,
        1,
        2
      ],
      "witnessLo": [
        [
          8,
          10
        ],
        [
          8,
          10
        ],
        [
          8,
          10
        ],
        [
          8,
          10
        ]
      ],
      "witnessHi": [
        [
          8,
          10
        ],
        [
          8,
          10
        ],
        [
          8,
          10
        ],
        [
          8,
          10
        ]
      ],
      "members": [
        [
          8,
          10
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        19,
        [
          8,
          11
        ]
      ],
      "lo": [
        0,
        0,
        1,
        2
      ],
      "hi": [
        0,
        0,
        1,
        2
      ],
      "witnessLo": [
        [
          8,
          11
        ],
        [
          8,
          11
        ],
        [
          8,
          11
        ],
        [
          8,
          11
        ]
      ],
      "witnessHi": [
        [
          8,
          11
        ],
        [
          8,
          11
        ],
        [
          8,
          11
        ],
        [
          8,
          11
        ]
      ],
      "members": [
        [
          8,
          11
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        20,
        [
          8,
          12
        ]
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        0,
        0,
        1,
        1
      ],
      "witnessLo": [
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ]
      ],
      "witnessHi": [
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ]
      ],
      "members": [
        [
          8,
          12
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        18,
        [
          9,
          9
        ]
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ]
      ],
      "witnessHi": [
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ]
      ],
      "members": [
        [
          9,
          9
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        19,
        [
          9,
          10
        ]
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ]
      ],
      "witnessHi": [
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ]
      ],
      "members": [
        [
          9,
          10
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        20,
        [
          9,
          11
        ]
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ]
      ],
      "witnessHi": [
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ]
      ],
      "members": [
        [
          9,
          11
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        21,
        [
          9,
          12
        ]
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ]
      ],
      "witnessHi": [
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ]
      ],
      "members": [
        [
          9,
          12
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        20,
        [
          10,
          10
        ]
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          10,
          10
        ],
        [
          10,
          10
        ],
        [
          10,
          10
        ],
        [
          10,
          10
        ]
      ],
      "witnessHi": [
        [
          10,
          10
        ],
        [
          10,
          10
        ],
        [
          10,
          10
        ],
        [
          10,
          10
        ]
      ],
      "members": [
        [
          10,
          10
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        21,
        [
          10,
          11
        ]
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          10,
          11
        ],
        [
          10,
          11
        ],
        [
          10,
          11
        ],
        [
          10,
          11
        ]
      ],
      "witnessHi": [
        [
          10,
          11
        ],
        [
          10,
          11
        ],
        [
          10,
          11
        ],
        [
          10,
          11
        ]
      ],
      "members": [
        [
          10,
          11
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        22,
        [
          10,
          12
        ]
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ]
      ],
      "witnessHi": [
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ]
      ],
      "members": [
        [
          10,
          12
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        22,
        [
          11,
          11
        ]
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          11,
          11
        ],
        [
          11,
          11
        ],
        [
          11,
          11
        ],
        [
          11,
          11
        ]
      ],
      "witnessHi": [
        [
          11,
          11
        ],
        [
          11,
          11
        ],
        [
          11,
          11
        ],
        [
          11,
          11
        ]
      ],
      "members": [
        [
          11,
          11
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        23,
        [
          11,
          12
        ]
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ]
      ],
      "witnessHi": [
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ]
      ],
      "members": [
        [
          11,
          12
        ]
      ]
    },
    {
      "arm": "raw",
      "key": [
        2,
        24,
        [
          12,
          12
        ]
      ],
      "lo": [
        0,
        0,
        0,
        0
      ],
      "hi": [
        0,
        0,
        0,
        0
      ],
      "witnessLo": [
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ]
      ],
      "witnessHi": [
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ]
      ],
      "members": [
        [
          12,
          12
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        1,
        5,
        1,
        0
      ],
      "lo": [
        1,
        1,
        1,
        1
      ],
      "hi": [
        1,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          5
        ],
        [
          5
        ],
        [
          5
        ],
        [
          5
        ]
      ],
      "witnessHi": [
        [
          5
        ],
        [
          5
        ],
        [
          5
        ],
        [
          5
        ]
      ],
      "members": [
        [
          5
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        1,
        6,
        1,
        0
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          6
        ],
        [
          6
        ],
        [
          6
        ],
        [
          6
        ]
      ],
      "witnessHi": [
        [
          6
        ],
        [
          6
        ],
        [
          6
        ],
        [
          6
        ]
      ],
      "members": [
        [
          6
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        1,
        7,
        1,
        0
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          7
        ],
        [
          7
        ],
        [
          7
        ],
        [
          7
        ]
      ],
      "witnessHi": [
        [
          7
        ],
        [
          7
        ],
        [
          7
        ],
        [
          7
        ]
      ],
      "members": [
        [
          7
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        1,
        8,
        1,
        0
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        0,
        0,
        1,
        1
      ],
      "witnessLo": [
        [
          8
        ],
        [
          8
        ],
        [
          8
        ],
        [
          8
        ]
      ],
      "witnessHi": [
        [
          8
        ],
        [
          8
        ],
        [
          8
        ],
        [
          8
        ]
      ],
      "members": [
        [
          8
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        1,
        9,
        0,
        1
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          9
        ],
        [
          9
        ],
        [
          9
        ],
        [
          9
        ]
      ],
      "witnessHi": [
        [
          9
        ],
        [
          9
        ],
        [
          9
        ],
        [
          9
        ]
      ],
      "members": [
        [
          9
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        1,
        10,
        0,
        1
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          10
        ],
        [
          10
        ],
        [
          10
        ],
        [
          10
        ]
      ],
      "witnessHi": [
        [
          10
        ],
        [
          10
        ],
        [
          10
        ],
        [
          10
        ]
      ],
      "members": [
        [
          10
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        1,
        11,
        0,
        1
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          11
        ],
        [
          11
        ],
        [
          11
        ],
        [
          11
        ]
      ],
      "witnessHi": [
        [
          11
        ],
        [
          11
        ],
        [
          11
        ],
        [
          11
        ]
      ],
      "members": [
        [
          11
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        1,
        12,
        0,
        1
      ],
      "lo": [
        0,
        0,
        0,
        0
      ],
      "hi": [
        0,
        0,
        0,
        0
      ],
      "witnessLo": [
        [
          12
        ],
        [
          12
        ],
        [
          12
        ],
        [
          12
        ]
      ],
      "witnessHi": [
        [
          12
        ],
        [
          12
        ],
        [
          12
        ],
        [
          12
        ]
      ],
      "members": [
        [
          12
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        10,
        2,
        0
      ],
      "lo": [
        2,
        2,
        2,
        2
      ],
      "hi": [
        2,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ]
      ],
      "witnessHi": [
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ]
      ],
      "members": [
        [
          5,
          5
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        11,
        2,
        0
      ],
      "lo": [
        1,
        2,
        2,
        2
      ],
      "hi": [
        1,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ]
      ],
      "witnessHi": [
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ]
      ],
      "members": [
        [
          5,
          6
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        12,
        2,
        0
      ],
      "lo": [
        0,
        2,
        2,
        2
      ],
      "hi": [
        1,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          6
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ]
      ],
      "witnessHi": [
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ]
      ],
      "members": [
        [
          5,
          7
        ],
        [
          6,
          6
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        13,
        2,
        0
      ],
      "lo": [
        0,
        1,
        2,
        2
      ],
      "hi": [
        1,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          7
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ]
      ],
      "witnessHi": [
        [
          5,
          8
        ],
        [
          6,
          7
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ]
      ],
      "members": [
        [
          5,
          8
        ],
        [
          6,
          7
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        14,
        1,
        1
      ],
      "lo": [
        1,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ]
      ],
      "witnessHi": [
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ]
      ],
      "members": [
        [
          5,
          9
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        15,
        1,
        1
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          9
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ]
      ],
      "witnessHi": [
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ]
      ],
      "members": [
        [
          5,
          10
        ],
        [
          6,
          9
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        16,
        1,
        1
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          10
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ]
      ],
      "witnessHi": [
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ]
      ],
      "members": [
        [
          5,
          11
        ],
        [
          6,
          10
        ],
        [
          7,
          9
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        17,
        1,
        1
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          11
        ],
        [
          8,
          9
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ]
      ],
      "witnessHi": [
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          6,
          11
        ]
      ],
      "members": [
        [
          5,
          12
        ],
        [
          6,
          11
        ],
        [
          7,
          10
        ],
        [
          8,
          9
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        14,
        2,
        0
      ],
      "lo": [
        0,
        1,
        2,
        2
      ],
      "hi": [
        0,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          8
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ]
      ],
      "witnessHi": [
        [
          6,
          8
        ],
        [
          7,
          7
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ]
      ],
      "members": [
        [
          6,
          8
        ],
        [
          7,
          7
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        18,
        1,
        1
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          12
        ],
        [
          8,
          10
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ]
      ],
      "witnessHi": [
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          7,
          11
        ]
      ],
      "members": [
        [
          6,
          12
        ],
        [
          7,
          11
        ],
        [
          8,
          10
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        15,
        2,
        0
      ],
      "lo": [
        0,
        1,
        2,
        2
      ],
      "hi": [
        0,
        1,
        2,
        2
      ],
      "witnessLo": [
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ]
      ],
      "witnessHi": [
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ]
      ],
      "members": [
        [
          7,
          8
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        19,
        1,
        1
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          7,
          12
        ],
        [
          8,
          11
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ]
      ],
      "witnessHi": [
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          8,
          11
        ]
      ],
      "members": [
        [
          7,
          12
        ],
        [
          8,
          11
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        16,
        2,
        0
      ],
      "lo": [
        0,
        0,
        2,
        2
      ],
      "hi": [
        0,
        0,
        2,
        2
      ],
      "witnessLo": [
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ]
      ],
      "witnessHi": [
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ]
      ],
      "members": [
        [
          8,
          8
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        20,
        1,
        1
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        0,
        0,
        1,
        1
      ],
      "witnessLo": [
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ]
      ],
      "witnessHi": [
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ]
      ],
      "members": [
        [
          8,
          12
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        18,
        0,
        2
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ]
      ],
      "witnessHi": [
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ]
      ],
      "members": [
        [
          9,
          9
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        19,
        0,
        2
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ]
      ],
      "witnessHi": [
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ]
      ],
      "members": [
        [
          9,
          10
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        20,
        0,
        2
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ]
      ],
      "witnessHi": [
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ]
      ],
      "members": [
        [
          9,
          11
        ],
        [
          10,
          10
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        21,
        0,
        2
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ]
      ],
      "witnessHi": [
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          10,
          11
        ]
      ],
      "members": [
        [
          9,
          12
        ],
        [
          10,
          11
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        22,
        0,
        2
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ]
      ],
      "witnessHi": [
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          11,
          11
        ]
      ],
      "members": [
        [
          10,
          12
        ],
        [
          11,
          11
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        23,
        0,
        2
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ]
      ],
      "witnessHi": [
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ]
      ],
      "members": [
        [
          11,
          12
        ]
      ]
    },
    {
      "arm": "coarse",
      "key": [
        2,
        24,
        0,
        2
      ],
      "lo": [
        0,
        0,
        0,
        0
      ],
      "hi": [
        0,
        0,
        0,
        0
      ],
      "witnessLo": [
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ]
      ],
      "witnessHi": [
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ]
      ],
      "members": [
        [
          12,
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        1,
        5,
        1,
        0,
        0,
        0
      ],
      "lo": [
        1,
        1,
        1,
        1
      ],
      "hi": [
        1,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          5
        ],
        [
          5
        ],
        [
          5
        ],
        [
          5
        ]
      ],
      "witnessHi": [
        [
          5
        ],
        [
          5
        ],
        [
          5
        ],
        [
          5
        ]
      ],
      "members": [
        [
          5
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        1,
        6,
        0,
        1,
        0,
        0
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          6
        ],
        [
          6
        ],
        [
          6
        ],
        [
          6
        ]
      ],
      "witnessHi": [
        [
          6
        ],
        [
          6
        ],
        [
          6
        ],
        [
          6
        ]
      ],
      "members": [
        [
          6
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        1,
        7,
        0,
        1,
        0,
        0
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          7
        ],
        [
          7
        ],
        [
          7
        ],
        [
          7
        ]
      ],
      "witnessHi": [
        [
          7
        ],
        [
          7
        ],
        [
          7
        ],
        [
          7
        ]
      ],
      "members": [
        [
          7
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        1,
        8,
        0,
        1,
        0,
        0
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        0,
        0,
        1,
        1
      ],
      "witnessLo": [
        [
          8
        ],
        [
          8
        ],
        [
          8
        ],
        [
          8
        ]
      ],
      "witnessHi": [
        [
          8
        ],
        [
          8
        ],
        [
          8
        ],
        [
          8
        ]
      ],
      "members": [
        [
          8
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        1,
        9,
        0,
        0,
        1,
        0
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          9
        ],
        [
          9
        ],
        [
          9
        ],
        [
          9
        ]
      ],
      "witnessHi": [
        [
          9
        ],
        [
          9
        ],
        [
          9
        ],
        [
          9
        ]
      ],
      "members": [
        [
          9
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        1,
        10,
        0,
        0,
        1,
        0
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          10
        ],
        [
          10
        ],
        [
          10
        ],
        [
          10
        ]
      ],
      "witnessHi": [
        [
          10
        ],
        [
          10
        ],
        [
          10
        ],
        [
          10
        ]
      ],
      "members": [
        [
          10
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        1,
        11,
        0,
        0,
        1,
        0
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          11
        ],
        [
          11
        ],
        [
          11
        ],
        [
          11
        ]
      ],
      "witnessHi": [
        [
          11
        ],
        [
          11
        ],
        [
          11
        ],
        [
          11
        ]
      ],
      "members": [
        [
          11
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        1,
        12,
        0,
        0,
        0,
        1
      ],
      "lo": [
        0,
        0,
        0,
        0
      ],
      "hi": [
        0,
        0,
        0,
        0
      ],
      "witnessLo": [
        [
          12
        ],
        [
          12
        ],
        [
          12
        ],
        [
          12
        ]
      ],
      "witnessHi": [
        [
          12
        ],
        [
          12
        ],
        [
          12
        ],
        [
          12
        ]
      ],
      "members": [
        [
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        10,
        2,
        0,
        0,
        0
      ],
      "lo": [
        2,
        2,
        2,
        2
      ],
      "hi": [
        2,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ]
      ],
      "witnessHi": [
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ],
        [
          5,
          5
        ]
      ],
      "members": [
        [
          5,
          5
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        11,
        1,
        1,
        0,
        0
      ],
      "lo": [
        1,
        2,
        2,
        2
      ],
      "hi": [
        1,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ]
      ],
      "witnessHi": [
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ],
        [
          5,
          6
        ]
      ],
      "members": [
        [
          5,
          6
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        12,
        1,
        1,
        0,
        0
      ],
      "lo": [
        1,
        2,
        2,
        2
      ],
      "hi": [
        1,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ]
      ],
      "witnessHi": [
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ],
        [
          5,
          7
        ]
      ],
      "members": [
        [
          5,
          7
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        13,
        1,
        1,
        0,
        0
      ],
      "lo": [
        1,
        1,
        2,
        2
      ],
      "hi": [
        1,
        1,
        2,
        2
      ],
      "witnessLo": [
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ]
      ],
      "witnessHi": [
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ],
        [
          5,
          8
        ]
      ],
      "members": [
        [
          5,
          8
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        14,
        1,
        0,
        1,
        0
      ],
      "lo": [
        1,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ]
      ],
      "witnessHi": [
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ],
        [
          5,
          9
        ]
      ],
      "members": [
        [
          5,
          9
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        15,
        1,
        0,
        1,
        0
      ],
      "lo": [
        1,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ]
      ],
      "witnessHi": [
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ],
        [
          5,
          10
        ]
      ],
      "members": [
        [
          5,
          10
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        16,
        1,
        0,
        1,
        0
      ],
      "lo": [
        1,
        1,
        1,
        2
      ],
      "hi": [
        1,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ]
      ],
      "witnessHi": [
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ],
        [
          5,
          11
        ]
      ],
      "members": [
        [
          5,
          11
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        17,
        1,
        0,
        0,
        1
      ],
      "lo": [
        1,
        1,
        1,
        1
      ],
      "hi": [
        1,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ]
      ],
      "witnessHi": [
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ],
        [
          5,
          12
        ]
      ],
      "members": [
        [
          5,
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        12,
        0,
        2,
        0,
        0
      ],
      "lo": [
        0,
        2,
        2,
        2
      ],
      "hi": [
        0,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          6
        ],
        [
          6,
          6
        ],
        [
          6,
          6
        ],
        [
          6,
          6
        ]
      ],
      "witnessHi": [
        [
          6,
          6
        ],
        [
          6,
          6
        ],
        [
          6,
          6
        ],
        [
          6,
          6
        ]
      ],
      "members": [
        [
          6,
          6
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        13,
        0,
        2,
        0,
        0
      ],
      "lo": [
        0,
        2,
        2,
        2
      ],
      "hi": [
        0,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          7
        ],
        [
          6,
          7
        ],
        [
          6,
          7
        ],
        [
          6,
          7
        ]
      ],
      "witnessHi": [
        [
          6,
          7
        ],
        [
          6,
          7
        ],
        [
          6,
          7
        ],
        [
          6,
          7
        ]
      ],
      "members": [
        [
          6,
          7
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        14,
        0,
        2,
        0,
        0
      ],
      "lo": [
        0,
        1,
        2,
        2
      ],
      "hi": [
        0,
        2,
        2,
        2
      ],
      "witnessLo": [
        [
          6,
          8
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ]
      ],
      "witnessHi": [
        [
          6,
          8
        ],
        [
          7,
          7
        ],
        [
          6,
          8
        ],
        [
          6,
          8
        ]
      ],
      "members": [
        [
          6,
          8
        ],
        [
          7,
          7
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        15,
        0,
        1,
        1,
        0
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          9
        ],
        [
          6,
          9
        ],
        [
          6,
          9
        ],
        [
          6,
          9
        ]
      ],
      "witnessHi": [
        [
          6,
          9
        ],
        [
          6,
          9
        ],
        [
          6,
          9
        ],
        [
          6,
          9
        ]
      ],
      "members": [
        [
          6,
          9
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        16,
        0,
        1,
        1,
        0
      ],
      "lo": [
        0,
        1,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          10
        ],
        [
          6,
          10
        ],
        [
          6,
          10
        ],
        [
          6,
          10
        ]
      ],
      "witnessHi": [
        [
          6,
          10
        ],
        [
          6,
          10
        ],
        [
          6,
          10
        ],
        [
          6,
          10
        ]
      ],
      "members": [
        [
          6,
          10
        ],
        [
          7,
          9
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        17,
        0,
        1,
        1,
        0
      ],
      "lo": [
        0,
        0,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          6,
          11
        ],
        [
          8,
          9
        ],
        [
          6,
          11
        ],
        [
          6,
          11
        ]
      ],
      "witnessHi": [
        [
          6,
          11
        ],
        [
          6,
          11
        ],
        [
          6,
          11
        ],
        [
          6,
          11
        ]
      ],
      "members": [
        [
          6,
          11
        ],
        [
          7,
          10
        ],
        [
          8,
          9
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        18,
        0,
        1,
        0,
        1
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ]
      ],
      "witnessHi": [
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ],
        [
          6,
          12
        ]
      ],
      "members": [
        [
          6,
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        15,
        0,
        2,
        0,
        0
      ],
      "lo": [
        0,
        1,
        2,
        2
      ],
      "hi": [
        0,
        1,
        2,
        2
      ],
      "witnessLo": [
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ]
      ],
      "witnessHi": [
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ],
        [
          7,
          8
        ]
      ],
      "members": [
        [
          7,
          8
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        18,
        0,
        1,
        1,
        0
      ],
      "lo": [
        0,
        0,
        1,
        2
      ],
      "hi": [
        0,
        1,
        1,
        2
      ],
      "witnessLo": [
        [
          7,
          11
        ],
        [
          8,
          10
        ],
        [
          7,
          11
        ],
        [
          7,
          11
        ]
      ],
      "witnessHi": [
        [
          7,
          11
        ],
        [
          7,
          11
        ],
        [
          7,
          11
        ],
        [
          7,
          11
        ]
      ],
      "members": [
        [
          7,
          11
        ],
        [
          8,
          10
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        19,
        0,
        1,
        0,
        1
      ],
      "lo": [
        0,
        1,
        1,
        1
      ],
      "hi": [
        0,
        1,
        1,
        1
      ],
      "witnessLo": [
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ]
      ],
      "witnessHi": [
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ],
        [
          7,
          12
        ]
      ],
      "members": [
        [
          7,
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        16,
        0,
        2,
        0,
        0
      ],
      "lo": [
        0,
        0,
        2,
        2
      ],
      "hi": [
        0,
        0,
        2,
        2
      ],
      "witnessLo": [
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ]
      ],
      "witnessHi": [
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ],
        [
          8,
          8
        ]
      ],
      "members": [
        [
          8,
          8
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        19,
        0,
        1,
        1,
        0
      ],
      "lo": [
        0,
        0,
        1,
        2
      ],
      "hi": [
        0,
        0,
        1,
        2
      ],
      "witnessLo": [
        [
          8,
          11
        ],
        [
          8,
          11
        ],
        [
          8,
          11
        ],
        [
          8,
          11
        ]
      ],
      "witnessHi": [
        [
          8,
          11
        ],
        [
          8,
          11
        ],
        [
          8,
          11
        ],
        [
          8,
          11
        ]
      ],
      "members": [
        [
          8,
          11
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        20,
        0,
        1,
        0,
        1
      ],
      "lo": [
        0,
        0,
        1,
        1
      ],
      "hi": [
        0,
        0,
        1,
        1
      ],
      "witnessLo": [
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ]
      ],
      "witnessHi": [
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ],
        [
          8,
          12
        ]
      ],
      "members": [
        [
          8,
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        18,
        0,
        0,
        2,
        0
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ]
      ],
      "witnessHi": [
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ],
        [
          9,
          9
        ]
      ],
      "members": [
        [
          9,
          9
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        19,
        0,
        0,
        2,
        0
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ]
      ],
      "witnessHi": [
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ],
        [
          9,
          10
        ]
      ],
      "members": [
        [
          9,
          10
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        20,
        0,
        0,
        2,
        0
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ]
      ],
      "witnessHi": [
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ],
        [
          9,
          11
        ]
      ],
      "members": [
        [
          9,
          11
        ],
        [
          10,
          10
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        21,
        0,
        0,
        1,
        1
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ]
      ],
      "witnessHi": [
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ],
        [
          9,
          12
        ]
      ],
      "members": [
        [
          9,
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        21,
        0,
        0,
        2,
        0
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          10,
          11
        ],
        [
          10,
          11
        ],
        [
          10,
          11
        ],
        [
          10,
          11
        ]
      ],
      "witnessHi": [
        [
          10,
          11
        ],
        [
          10,
          11
        ],
        [
          10,
          11
        ],
        [
          10,
          11
        ]
      ],
      "members": [
        [
          10,
          11
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        22,
        0,
        0,
        1,
        1
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ]
      ],
      "witnessHi": [
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ],
        [
          10,
          12
        ]
      ],
      "members": [
        [
          10,
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        22,
        0,
        0,
        2,
        0
      ],
      "lo": [
        0,
        0,
        0,
        2
      ],
      "hi": [
        0,
        0,
        0,
        2
      ],
      "witnessLo": [
        [
          11,
          11
        ],
        [
          11,
          11
        ],
        [
          11,
          11
        ],
        [
          11,
          11
        ]
      ],
      "witnessHi": [
        [
          11,
          11
        ],
        [
          11,
          11
        ],
        [
          11,
          11
        ],
        [
          11,
          11
        ]
      ],
      "members": [
        [
          11,
          11
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        23,
        0,
        0,
        1,
        1
      ],
      "lo": [
        0,
        0,
        0,
        1
      ],
      "hi": [
        0,
        0,
        0,
        1
      ],
      "witnessLo": [
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ]
      ],
      "witnessHi": [
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ],
        [
          11,
          12
        ]
      ],
      "members": [
        [
          11,
          12
        ]
      ]
    },
    {
      "arm": "fine",
      "key": [
        2,
        24,
        0,
        0,
        0,
        2
      ],
      "lo": [
        0,
        0,
        0,
        0
      ],
      "hi": [
        0,
        0,
        0,
        0
      ],
      "witnessLo": [
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ]
      ],
      "witnessHi": [
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ],
        [
          12,
          12
        ]
      ],
      "members": [
        [
          12,
          12
        ]
      ]
    }
  ],
  "coarseCollision": {
    "arm": "coarse",
    "key": [
      2,
      13,
      2,
      0
    ],
    "lo": [
      0,
      1,
      2,
      2
    ],
    "hi": [
      1,
      2,
      2,
      2
    ],
    "witnessLo": [
      [
        6,
        7
      ],
      [
        5,
        8
      ],
      [
        5,
        8
      ],
      [
        5,
        8
      ]
    ],
    "witnessHi": [
      [
        5,
        8
      ],
      [
        6,
        7
      ],
      [
        5,
        8
      ],
      [
        5,
        8
      ]
    ],
    "members": [
      [
        5,
        8
      ],
      [
        6,
        7
      ]
    ]
  },
  "fineOffBoundary": {
    "arm": "fine",
    "key": [
      2,
      14,
      0,
      2,
      0,
      0
    ],
    "lo": [
      0,
      1,
      2,
      2
    ],
    "hi": [
      0,
      2,
      2,
      2
    ],
    "witnessLo": [
      [
        6,
        8
      ],
      [
        6,
        8
      ],
      [
        6,
        8
      ],
      [
        6,
        8
      ]
    ],
    "witnessHi": [
      [
        6,
        8
      ],
      [
        7,
        7
      ],
      [
        6,
        8
      ],
      [
        6,
        8
      ]
    ],
    "members": [
      [
        6,
        8
      ],
      [
        7,
        7
      ]
    ]
  }
}
```
