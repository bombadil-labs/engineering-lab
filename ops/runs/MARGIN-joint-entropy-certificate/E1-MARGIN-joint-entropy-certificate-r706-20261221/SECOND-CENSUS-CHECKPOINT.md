# MARGIN second census and matched acquisition checkpoint

Task MARGIN-joint-entropy-certificate; attempt E1-MARGIN-joint-entropy-certificate-r706-20261221; E1 generation 1. Accepted prior checkpoint r709, exact command 50d23bd683dbacaaca66c849106548bf7f686721 and evidence 336db2abffddde1dcc04040b5ef77afa1f231eca. Current observation 4a8c11f1695be2c3c610d456e8d030d97cec106f r709. Dispatch 5ff3f640101d210f7e88df519bcf4a9b403ec9a9, trusted main 4580f74c2db4a830538eafd93ae7acf6caea122b. Contributors E1/E2/E3/V2/external:Neon-4/external:engineering-director retained. No reviewer evidence adopted.

Executed stage2 below in bounded local JS evaluator. Precharged 400,000 named operations; cumulative charged 700,000/1,000,000, remaining 300,000. Prior count 106574; current 197218; cumulative 303792. No budget reset. N=4 census and four frozen matched fixtures; N=5 census remains. All tested conditioning sets matched exact reference, every feasible endpoint witness verified. All eight listed controls passed. Exact ratio comparison for minimax; approximate bits for exposition only. Fixed and adaptive policy-build tariffs count all answer validation including infeasible answers and fixture source checks; conservative audit-inclusive policy charges, not optimized production costs. Source model requires already-linked records, priced separately as 2*N*ceil(log2(d)) input bits and two label validations plus scan and conditional increment for every record. No claim that real-world pairing is free; unlinked source refused. Cell payload fixed-width count plus cell label for adaptive request (also price fixed cell label if not preagreed); full histogram uses d*d fixed-width counts. Full audit verifies marginals and scores joint table. Per-arm source and conditional-auditor maxima are conservative separate maxima, not necessarily simultaneously attained. Policy comparison includes full construction, all possible answers, and explicit modeled acquisition; no physical timing, actual source authentication or universal price ranking. Remaining N=5 and consolidated result next. Logical envelope allowance 8 MiB (495 nine-cell census tables plus small fixture sets, bounded recursion); not measured heap. Integers well below 4096 bits. Exact named ledger below; allocation, JS bookkeeping and formatting not separately instrumented. No independent review.

```json
{
  "census": {
    "d": 3,
    "n": 4,
    "tables": 495,
    "groups": 225,
    "ambiguous": 108,
    "unique": 81,
    "zeroWidthMulti": 36
  },
  "fixtures": [
    {
      "r": [
        2,
        2
      ],
      "s": [
        2,
        2
      ],
      "tables": 3,
      "baseline": {
        "lo": "1",
        "hi": "16",
        "lw": [
          1,
          1,
          1,
          1
        ],
        "hw": [
          0,
          2,
          2,
          0
        ]
      },
      "baselineWidth": 1,
      "fixed": {
        "cell": 0,
        "worst": {
          "lo": "1",
          "hi": "1"
        },
        "answers": [
          {
            "z": 0,
            "feasible": true,
            "tables": 1,
            "lo": "16",
            "hi": "16",
            "lw": [
              0,
              2,
              2,
              0
            ],
            "hw": [
              0,
              2,
              2,
              0
            ]
          },
          {
            "z": 1,
            "feasible": true,
            "tables": 1,
            "lo": "1",
            "hi": "1",
            "lw": [
              1,
              1,
              1,
              1
            ],
            "hw": [
              1,
              1,
              1,
              1
            ]
          },
          {
            "z": 2,
            "feasible": true,
            "tables": 1,
            "lo": "16",
            "hi": "16",
            "lw": [
              2,
              0,
              0,
              2
            ],
            "hw": [
              2,
              0,
              0,
              2
            ]
          },
          {
            "z": 3,
            "feasible": false
          },
          {
            "z": 4,
            "feasible": false
          }
        ],
        "maxSource": 14,
        "maxAuditor": 109,
        "build": 407,
        "width": 0
      },
      "minimax": {
        "cell": 0,
        "worst": {
          "lo": "1",
          "hi": "1"
        },
        "answers": [
          {
            "z": 0,
            "feasible": true,
            "tables": 1,
            "lo": "16",
            "hi": "16",
            "lw": [
              0,
              2,
              2,
              0
            ],
            "hw": [
              0,
              2,
              2,
              0
            ]
          },
          {
            "z": 1,
            "feasible": true,
            "tables": 1,
            "lo": "1",
            "hi": "1",
            "lw": [
              1,
              1,
              1,
              1
            ],
            "hw": [
              1,
              1,
              1,
              1
            ]
          },
          {
            "z": 2,
            "feasible": true,
            "tables": 1,
            "lo": "16",
            "hi": "16",
            "lw": [
              2,
              0,
              0,
              2
            ],
            "hw": [
              2,
              0,
              0,
              2
            ]
          },
          {
            "z": 3,
            "feasible": false
          },
          {
            "z": 4,
            "feasible": false
          }
        ],
        "maxSource": 14,
        "maxAuditor": 109,
        "build": 407,
        "width": 0
      },
      "policyEnumeration": [
        {
          "cell": 0,
          "worst": {
            "lo": "1",
            "hi": "1"
          },
          "build": 407
        },
        {
          "cell": 1,
          "worst": {
            "lo": "1",
            "hi": "1"
          },
          "build": 431
        },
        {
          "cell": 2,
          "worst": {
            "lo": "1",
            "hi": "1"
          },
          "build": 503
        },
        {
          "cell": 3,
          "worst": {
            "lo": "1",
            "hi": "1"
          },
          "build": 551
        }
      ],
      "fixedBuild": 407,
      "adaptiveBuild": 1901,
      "maxFullSource": 16,
      "maxFullAudit": 24,
      "cellBits": 3,
      "labelBits": 2,
      "pairInputBits": 8,
      "fullBits": 12
    },
    {
      "r": [
        1,
        3
      ],
      "s": [
        2,
        2
      ],
      "tables": 2,
      "baseline": {
        "lo": "4",
        "hi": "4",
        "lw": [
          0,
          1,
          2,
          1
        ],
        "hw": [
          0,
          1,
          2,
          1
        ]
      },
      "baselineWidth": 0,
      "fixed": {
        "cell": 0,
        "worst": {
          "lo": "1",
          "hi": "1"
        },
        "answers": [
          {
            "z": 0,
            "feasible": true,
            "tables": 1,
            "lo": "4",
            "hi": "4",
            "lw": [
              0,
              1,
              2,
              1
            ],
            "hw": [
              0,
              1,
              2,
              1
            ]
          },
          {
            "z": 1,
            "feasible": true,
            "tables": 1,
            "lo": "4",
            "hi": "4",
            "lw": [
              1,
              0,
              1,
              2
            ],
            "hw": [
              1,
              0,
              1,
              2
            ]
          },
          {
            "z": 2,
            "feasible": false
          },
          {
            "z": 3,
            "feasible": false
          },
          {
            "z": 4,
            "feasible": false
          }
        ],
        "maxSource": 13,
        "maxAuditor": 108,
        "build": 280,
        "width": 0
      },
      "minimax": {
        "cell": 0,
        "worst": {
          "lo": "1",
          "hi": "1"
        },
        "answers": [
          {
            "z": 0,
            "feasible": true,
            "tables": 1,
            "lo": "4",
            "hi": "4",
            "lw": [
              0,
              1,
              2,
              1
            ],
            "hw": [
              0,
              1,
              2,
              1
            ]
          },
          {
            "z": 1,
            "feasible": true,
            "tables": 1,
            "lo": "4",
            "hi": "4",
            "lw": [
              1,
              0,
              1,
              2
            ],
            "hw": [
              1,
              0,
              1,
              2
            ]
          },
          {
            "z": 2,
            "feasible": false
          },
          {
            "z": 3,
            "feasible": false
          },
          {
            "z": 4,
            "feasible": false
          }
        ],
        "maxSource": 13,
        "maxAuditor": 108,
        "build": 280,
        "width": 0
      },
      "policyEnumeration": [
        {
          "cell": 0,
          "worst": {
            "lo": "1",
            "hi": "1"
          },
          "build": 280
        },
        {
          "cell": 1,
          "worst": {
            "lo": "1",
            "hi": "1"
          },
          "build": 296
        },
        {
          "cell": 2,
          "worst": {
            "lo": "1",
            "hi": "1"
          },
          "build": 350
        },
        {
          "cell": 3,
          "worst": {
            "lo": "1",
            "hi": "1"
          },
          "build": 390
        }
      ],
      "fixedBuild": 280,
      "adaptiveBuild": 1325,
      "maxFullSource": 16,
      "maxFullAudit": 24,
      "cellBits": 3,
      "labelBits": 2,
      "pairInputBits": 8,
      "fullBits": 12
    },
    {
      "r": [
        2,
        2,
        1
      ],
      "s": [
        2,
        1,
        2
      ],
      "tables": 11,
      "baseline": {
        "lo": "1",
        "hi": "16",
        "lw": [
          0,
          1,
          1,
          1,
          0,
          1,
          1,
          0,
          0
        ],
        "hw": [
          0,
          0,
          2,
          2,
          0,
          0,
          0,
          1,
          0
        ]
      },
      "baselineWidth": 0.8,
      "fixed": {
        "cell": 0,
        "worst": {
          "lo": "1",
          "hi": "16"
        },
        "answers": [
          {
            "z": 0,
            "feasible": true,
            "tables": 4,
            "lo": "1",
            "hi": "16",
            "lw": [
              0,
              1,
              1,
              1,
              0,
              1,
              1,
              0,
              0
            ],
            "hw": [
              0,
              0,
              2,
              2,
              0,
              0,
              0,
              1,
              0
            ]
          },
          {
            "z": 1,
            "feasible": true,
            "tables": 5,
            "lo": "1",
            "hi": "4",
            "lw": [
              1,
              0,
              1,
              0,
              1,
              1,
              1,
              0,
              0
            ],
            "hw": [
              1,
              1,
              0,
              0,
              0,
              2,
              1,
              0,
              0
            ]
          },
          {
            "z": 2,
            "feasible": true,
            "tables": 2,
            "lo": "4",
            "hi": "16",
            "lw": [
              2,
              0,
              0,
              0,
              1,
              1,
              0,
              0,
              1
            ],
            "hw": [
              2,
              0,
              0,
              0,
              0,
              2,
              0,
              1,
              0
            ]
          },
          {
            "z": 3,
            "feasible": false
          },
          {
            "z": 4,
            "feasible": false
          },
          {
            "z": 5,
            "feasible": false
          }
        ],
        "maxSource": 17,
        "maxAuditor": 504,
        "build": 1535,
        "width": 0.8
      },
      "minimax": {
        "cell": 0,
        "worst": {
          "lo": "1",
          "hi": "16"
        },
        "answers": [
          {
            "z": 0,
            "feasible": true,
            "tables": 4,
            "lo": "1",
            "hi": "16",
            "lw": [
              0,
              1,
              1,
              1,
              0,
              1,
              1,
              0,
              0
            ],
            "hw": [
              0,
              0,
              2,
              2,
              0,
              0,
              0,
              1,
              0
            ]
          },
          {
            "z": 1,
            "feasible": true,
            "tables": 5,
            "lo": "1",
            "hi": "4",
            "lw": [
              1,
              0,
              1,
              0,
              1,
              1,
              1,
              0,
              0
            ],
            "hw": [
              1,
              1,
              0,
              0,
              0,
              2,
              1,
              0,
              0
            ]
          },
          {
            "z": 2,
            "feasible": true,
            "tables": 2,
            "lo": "4",
            "hi": "16",
            "lw": [
              2,
              0,
              0,
              0,
              1,
              1,
              0,
              0,
              1
            ],
            "hw": [
              2,
              0,
              0,
              0,
              0,
              2,
              0,
              1,
              0
            ]
          },
          {
            "z": 3,
            "feasible": false
          },
          {
            "z": 4,
            "feasible": false
          },
          {
            "z": 5,
            "feasible": false
          }
        ],
        "maxSource": 17,
        "maxAuditor": 504,
        "build": 1535,
        "width": 0.8
      },
      "policyEnumeration": [
        {
          "cell": 0,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 1535
        },
        {
          "cell": 1,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 1471
        },
        {
          "cell": 2,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 1625
        },
        {
          "cell": 3,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 1805
        },
        {
          "cell": 4,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 1836
        },
        {
          "cell": 5,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 2100
        },
        {
          "cell": 6,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 2346
        },
        {
          "cell": 7,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 2510
        },
        {
          "cell": 8,
          "worst": {
            "lo": "1",
            "hi": "16"
          },
          "build": 2691
        }
      ],
      "fixedBuild": 1535,
      "adaptiveBuild": 17943,
      "maxFullSource": 20,
      "maxFullAudit": 44,
      "cellBits": 3,
      "labelBits": 4,
      "pairInputBits": 20,
      "fullBits": 27
    },
    {
      "r": [
        3,
        1,
        1
      ],
      "s": [
        1,
        2,
        2
      ],
      "tables": 8,
      "baseline": {
        "lo": "1",
        "hi": "4",
        "lw": [
          1,
          1,
          1,
          0,
          0,
          1,
          0,
          1,
          0
        ],
        "hw": [
          0,
          1,
          2,
          0,
          1,
          0,
          1,
          0,
          0
        ]
      },
      "baselineWidth": 0.4,
      "fixed": {
        "cell": 0,
        "worst": {
          "lo": "1",
          "hi": "4"
        },
        "answers": [
          {
            "z": 0,
            "feasible": true,
            "tables": 4,
            "lo": "4",
            "hi": "4",
            "lw": [
              0,
              1,
              2,
              0,
              1,
              0,
              1,
              0,
              0
            ],
            "hw": [
              0,
              1,
              2,
              0,
              1,
              0,
              1,
              0,
              0
            ]
          },
          {
            "z": 1,
            "feasible": true,
            "tables": 4,
            "lo": "1",
            "hi": "4",
            "lw": [
              1,
              1,
              1,
              0,
              0,
              1,
              0,
              1,
              0
            ],
            "hw": [
              1,
              0,
              2,
              0,
              1,
              0,
              0,
              1,
              0
            ]
          },
          {
            "z": 2,
            "feasible": false
          },
          {
            "z": 3,
            "feasible": false
          },
          {
            "z": 4,
            "feasible": false
          },
          {
            "z": 5,
            "feasible": false
          }
        ],
        "maxSource": 16,
        "maxAuditor": 434,
        "build": 1106,
        "width": 0.4
      },
      "minimax": {
        "cell": 0,
        "worst": {
          "lo": "1",
          "hi": "4"
        },
        "answers": [
          {
            "z": 0,
            "feasible": true,
            "tables": 4,
            "lo": "4",
            "hi": "4",
            "lw": [
              0,
              1,
              2,
              0,
              1,
              0,
              1,
              0,
              0
            ],
            "hw": [
              0,
              1,
              2,
              0,
              1,
              0,
              1,
              0,
              0
            ]
          },
          {
            "z": 1,
            "feasible": true,
            "tables": 4,
            "lo": "1",
            "hi": "4",
            "lw": [
              1,
              1,
              1,
              0,
              0,
              1,
              0,
              1,
              0
            ],
            "hw": [
              1,
              0,
              2,
              0,
              1,
              0,
              0,
              1,
              0
            ]
          },
          {
            "z": 2,
            "feasible": false
          },
          {
            "z": 3,
            "feasible": false
          },
          {
            "z": 4,
            "feasible": false
          },
          {
            "z": 5,
            "feasible": false
          }
        ],
        "maxSource": 16,
        "maxAuditor": 434,
        "build": 1106,
        "width": 0.4
      },
      "policyEnumeration": [
        {
          "cell": 0,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 1106
        },
        {
          "cell": 1,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 1251
        },
        {
          "cell": 2,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 1311
        },
        {
          "cell": 3,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 1364
        },
        {
          "cell": 4,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 1450
        },
        {
          "cell": 5,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 1550
        },
        {
          "cell": 6,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 1799
        },
        {
          "cell": 7,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 1915
        },
        {
          "cell": 8,
          "worst": {
            "lo": "1",
            "hi": "4"
          },
          "build": 2045
        }
      ],
      "fixedBuild": 1106,
      "adaptiveBuild": 13815,
      "maxFullSource": 20,
      "maxFullAudit": 44,
      "cellBits": 3,
      "labelBits": 4,
      "pairInputBits": 20,
      "fullBits": 27
    }
  ],
  "controls": [
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true
  ],
  "ledger": {
    "composition_node": 7741,
    "composition_branch": 7720,
    "margin_add": 56184,
    "cell_key": 44134,
    "map_access": 1215,
    "row_node": 2904,
    "allocation_node": 9557,
    "allocation_branch": 8011,
    "capacity_check": 4328,
    "capacity_subtract": 7483,
    "remaining_check": 2107,
    "set_compare": 1420,
    "bigint_multiply": 33796,
    "bigint_compare": 2840,
    "extrema_compare": 754,
    "witness_check": 1164,
    "input_validation": 52,
    "fixed_filter": 1126,
    "ratio_cross_product": 168,
    "ratio_compare": 84,
    "fixture_expand": 1050,
    "source_pair_validation": 2100,
    "source_scan": 1050,
    "source_increment": 230
  },
  "count": 197218,
  "reserve": 400000
}
```

Replay by extracting JS and running Node:
```js
function stage2(){
 const reserve=400000,ledger={};let count=0;
 function tick(k,n=1){if(count+n>reserve)throw Error("reserved cap");count+=n;ledger[k]=(ledger[k]||0)+n;}
 function* comps(n,k,p=[]){tick("composition_node");if(k===1){yield [...p,n];return;}for(let x=0;x<=n;x++){tick("composition_branch");yield* comps(n-x,k-1,[...p,x]);}}
 function margins(a,d){const r=Array(d).fill(0),s=Array(d).fill(0);for(let i=0;i<d;i++)for(let j=0;j<d;j++){tick("margin_add",2);r[i]+=a[i*d+j];s[j]+=a[i*d+j];}return [r,s];}
 function key(a){tick("cell_key",a.length);return a.join(",");}
 function pow(a){let v=1n;for(let i=0;i<a;i++){tick("bigint_multiply");v*=BigInt(a);}return v;}
 function score(a){let v=1n;for(const c of a){tick("bigint_multiply");v*=pow(c);}return v;}
 function* rows(r,s,d,i=0,p=[],fixed=null){
   tick("row_node");
   if(i===d){tick("remaining_check",d);if(s.every(x=>x===0))yield p;return;}
   function* row(c,j,a){tick("allocation_node");const forced=fixed&&fixed[0]===i*d+j?fixed[1]:null;if(j===d-1){tick("capacity_check");if(c<=s[j]&&(forced===null||forced===c))yield [...a,c];return;}for(let x=0;x<=Math.min(c,s[j]);x++){tick("allocation_branch");if(forced===null||forced===x)yield* row(c-x,j+1,[...a,x]);}}
   for(const a of row(r[i],0,[])){tick("capacity_subtract",d);yield* rows(r,s.map((v,j)=>v-a[j]),d,i+1,[...p,...a],fixed);}
 }
 function equal(a,b){const A=new Set(a.map(key)),B=new Set(b.map(key));tick("set_compare",A.size+B.size);if(A.size!==a.length||B.size!==b.length||A.size!==B.size||[...A].some(v=>!B.has(v)))throw Error("set discrepancy");return A;}
 function extrema(arr){let lo=null,hi=null,lw=null,hw=null;for(const a of arr){const v=score(a);tick("bigint_compare",2);if(lo===null||v<lo){lo=v;lw=a;}if(hi===null||v>hi){hi=v;hw=a;}}return {lo:String(lo),hi:String(hi),lw,hw};}
 function check(a,b){const A=equal(a,b);const ea=extrema(a),eb=extrema(b);tick("extrema_compare",2);if(ea.lo!==eb.lo||ea.hi!==eb.hi)throw Error("extrema discrepancy");if(a.length)for(const e of [ea,eb])for(const [w,v] of [[e.lw,e.lo],[e.hw,e.hi]]){if(!w||!A.has(key(w))||String(score(w))!==v)throw Error("invalid witness");tick("witness_check");}return ea;}
 const d=3,n=4,groups=new Map();let tables=0,ambiguous=0,unique=0,zeroWidthMulti=0,checked=0;
 for(const a of comps(n,d*d)){tables++;const [r,s]=margins(a,d),k=key([...r,...s]);tick("map_access",2);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(a);}
 for(const r of comps(n,d))for(const s of comps(n,d)){
   const k=key([...r,...s]);tick("map_access");const a=groups.get(k)||[],b=[...rows(r,s,d)],e=check(a,b);checked++;if(e.lo!==e.hi)ambiguous++;else if(a.length>1)zeroWidthMulti++;else unique++;
 }
 if(checked!==groups.size)throw Error("coverage");
 function valid(r,s){tick("input_validation",r.length+s.length+2);return r.length===s.length&&r.length>0&&r.every(x=>Number.isSafeInteger(x)&&x>=0)&&s.every(x=>Number.isSafeInteger(x)&&x>=0)&&r.reduce((a,b)=>a+b,0)>0&&r.reduce((a,b)=>a+b,0)===s.reduce((a,b)=>a+b,0);}
 function acquire(records,d,cell,linked){if(!linked)return null;const a=Array(d*d).fill(0);let modeled=0;for(const [i,j] of records){tick("source_pair_validation",2);modeled+=2;if(i<0||j<0||i>=d||j>=d)throw Error("bad pair");tick("source_scan");modeled++;if(cell===null||i*d+j===cell){tick("source_increment");modeled++;a[i*d+j]++;}}return {payload:cell===null?a:a[cell],sourceOps:modeled};}
 function cmpRatio(a,b){tick("ratio_cross_product",2);const x=BigInt(a.hi)*BigInt(b.lo),y=BigInt(b.hi)*BigInt(a.lo);tick("ratio_compare");return x<y?-1:x>y?1:0;}
 const fixtures=[];
 for(const [r,s] of [[[2,2],[2,2]],[[1,3],[2,2]],[[2,2,1],[2,1,2]],[[3,1,1],[1,2,2]]]){
   const d=r.length,n=r.reduce((x,y)=>x+y,0);if(!valid(r,s))throw Error("valid rejected");
   const all=[];for(const a of comps(n,d*d)){const [rr,ss]=margins(a,d);if(key(rr)===key(r)&&key(ss)===key(s))all.push(a);}
   const baseline=check(all,[...rows(r,s,d)]);
   const policies=[];let fixedBuild=0,adaptiveBuild=0;
   for(let cell=0;cell<d*d;cell++){
     const start=count,answers=[];let worst={lo:"1",hi:"1"},maxSource=0,maxAuditor=0;
     for(let z=0;z<=n;z++){
       const a=all.filter(t=>{tick("fixed_filter");return t[cell]===z;});
       const begin=count,b=[...rows(r,s,d,0,[],[cell,z])],e=check(a,b);const auditCost=count-begin;maxAuditor=Math.max(maxAuditor,auditCost);
       if(!a.length){answers.push({z,feasible:false});continue;}
       if(cmpRatio(e,worst)>0)worst={lo:e.lo,hi:e.hi};
       for(const t of a){const records=[];for(let k=0;k<t.length;k++)for(let x=0;x<t[k];x++){tick("fixture_expand");records.push([Math.floor(k/d),k%d]);}const obs=acquire(records,d,cell,true);if(obs.payload!==z)throw Error("source discrepancy");maxSource=Math.max(maxSource,obs.sourceOps);}
       answers.push({z,feasible:true,tables:a.length,...e});
     }
     const build=count-start;if(cell===0)fixedBuild=build;adaptiveBuild+=build;
     policies.push({cell,worst,answers,maxSource,maxAuditor,build});
   }
   let best=policies[0];for(const x of policies.slice(1))if(cmpRatio(x.worst,best.worst)<0)best=x;adaptiveBuild+=2*(d*d-1)+(d*d-1);
   let maxFullSource=0,maxFullAudit=0;for(const t of all){const records=[];for(let k=0;k<t.length;k++)for(let x=0;x<t[k];x++){tick("fixture_expand");records.push([Math.floor(k/d),k%d]);}const obs=acquire(records,d,null,true);maxFullSource=Math.max(maxFullSource,obs.sourceOps);const start=count;const [rr,ss]=margins(obs.payload,d);if(key(rr)!==key(r)||key(ss)!==key(s))throw Error("joint guard");score(obs.payload);maxFullAudit=Math.max(maxFullAudit,count-start);}
   if(acquire([],d,0,false)!==null||acquire([],d,null,false)!==null)throw Error("unlinked accepted");
   const width=e=>Math.log2(Number(e.hi)/Number(e.lo))/n;
   const cellBits=Math.ceil(Math.log2(n+1)),labelBits=Math.ceil(Math.log2(d*d)),pairInputBits=2*n*Math.ceil(Math.log2(d));
   fixtures.push({r,s,tables:all.length,baseline,baselineWidth:width(baseline),fixed:{...policies[0],width:width(policies[0].worst)},minimax:{...best,width:width(best.worst)},policyEnumeration:policies.map(({cell,worst,build})=>({cell,worst,build})),fixedBuild,adaptiveBuild,maxFullSource,maxFullAudit,cellBits,labelBits,pairInputBits,fullBits:d*d*cellBits});
 }
 const controls=[!valid([0,0],[0,0]),!valid([1,2],[1,1]),!valid([-1,3],[1,1]),!valid([0.5,1.5],[1,1]),[...rows([2,2],[2,2],2,0,[],[0,3])].length===0,score([1,1,1,1])===1n&&score([2,0,0,2])===16n,score([1,2,0,1])===score([0,1,1,2]),[...rows([0,4],[2,2],2)].length===1];
 if(!controls.every(Boolean))throw Error("control failure");
 return {census:{d,n,tables,groups:checked,ambiguous,unique,zeroWidthMulti},fixtures,controls,ledger,count,reserve};
}
console.log(JSON.stringify(stage2(),null,2));
```
