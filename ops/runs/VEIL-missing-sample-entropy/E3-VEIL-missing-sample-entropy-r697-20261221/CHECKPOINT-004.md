# VEIL checkpoint 004 — cyclic-pair fixture, final reserved batch

Reservation ea02c1426ccff54156173786ec90430e053bdde8; cumulative conservative charge 500,000/500,000. Actual named meter for this batch 18644 (proxy, not hardware instructions). Frozen observed (0,0,0), AB,BC,AC,AB,BC,AC, N=6. All labeled feasible sets agree across raw assignment enumeration, grouped pair DP and per-bin bounds plus sum, with exact product extrema checked by two arithmetic implementations. Separate set construction costs exclude common audit/extrema; total audit includes these and comparisons. No real acquisition; one modeled unit per hypothetical reveal. No universal consumer cost ranking. Author execution, no independent review. Conservative 262144 byte envelope and 6^12 cross-product bound, not measured memory. No additional computation permitted. Other frozen fixtures unexecuted; checkpoint 001 detailed rows lost. Contributors E1, E3, external:Neon-4, external:engineering-director.

Exact executed output:
```json
{
  "baseline": {
    "count": 19,
    "lo": "64",
    "hi": "1024",
    "rawSetCost": 823,
    "dpSetCost": 430,
    "boundsSetCost": 230,
    "auditCost": 2097
  },
  "rows": [
    {
      "index": 0,
      "answers": [
        {
          "label": 0,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 345,
          "boundsSetCost": 164,
          "auditCost": 1370
        },
        {
          "label": 1,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 345,
          "boundsSetCost": 164,
          "auditCost": 1370
        }
      ],
      "worst": {
        "lo": "64",
        "hi": "1024"
      },
      "cost": 2759
    },
    {
      "index": 1,
      "answers": [
        {
          "label": 1,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 345,
          "boundsSetCost": 184,
          "auditCost": 1390
        },
        {
          "label": 2,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 345,
          "boundsSetCost": 184,
          "auditCost": 1390
        }
      ],
      "worst": {
        "lo": "64",
        "hi": "1024"
      },
      "cost": 2799
    },
    {
      "index": 2,
      "answers": [
        {
          "label": 0,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 345,
          "boundsSetCost": 184,
          "auditCost": 1390
        },
        {
          "label": 2,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 345,
          "boundsSetCost": 184,
          "auditCost": 1390
        }
      ],
      "worst": {
        "lo": "64",
        "hi": "1024"
      },
      "cost": 2799
    },
    {
      "index": 3,
      "answers": [
        {
          "label": 0,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 293,
          "boundsSetCost": 164,
          "auditCost": 1318
        },
        {
          "label": 1,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 293,
          "boundsSetCost": 164,
          "auditCost": 1318
        }
      ],
      "worst": {
        "lo": "64",
        "hi": "1024"
      },
      "cost": 2655
    },
    {
      "index": 4,
      "answers": [
        {
          "label": 1,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 306,
          "boundsSetCost": 184,
          "auditCost": 1351
        },
        {
          "label": 2,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 306,
          "boundsSetCost": 184,
          "auditCost": 1351
        }
      ],
      "worst": {
        "lo": "64",
        "hi": "1024"
      },
      "cost": 2721
    },
    {
      "index": 5,
      "answers": [
        {
          "label": 0,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 345,
          "boundsSetCost": 184,
          "auditCost": 1390
        },
        {
          "label": 2,
          "count": 14,
          "lo": "64",
          "hi": "1024",
          "rawSetCost": 407,
          "dpSetCost": 345,
          "boundsSetCost": 184,
          "auditCost": 1390
        }
      ],
      "worst": {
        "lo": "64",
        "hi": "1024"
      },
      "cost": 2799
    }
  ],
  "best": 0,
  "fixed": 0,
  "meter": 18644
}
```

Executed replay (Node-compatible JS):
```js
function run(){
let meter=0;function charge(n=1){if(meter+n>100000)throw Error("cap");meter+=n}
const o=[0,0,0],s=[[0,1],[1,2],[0,2],[0,1],[1,2],[0,2]];
function key(c){charge(3);return c.join(",")}
function raw(o,s){let a=new Set();function visit(c,i){charge();if(i===s.length){a.add(key(c));return}for(const j of s[i]){charge(4);let v=c.slice();v[j]++;visit(v,i+1)}}visit(o,0);return a}
function grouped(o,s){let g=new Map();for(const a of s){charge(4);let k=a.join(",");g.set(k,(g.get(k)||0)+1)}let b=new Set([key(o)]);for(const [k,n] of g){let js=k.split(",").map(Number),next=new Set();for(const v of b){charge(4);let c=v.split(",").map(Number);for(let i=0;i<=n;i++){charge(6);let t=c.slice();t[js[0]]+=i;t[js[1]]+=n-i;next.add(key(t))}}b=next}return b}
function bounds(o,s){let b=[];for(let j=0;j<3;j++){charge(2*s.length+4);b.push([o[j]+s.filter(x=>x.length===1&&x[0]===j).length,o[j]+s.filter(x=>x.includes(j)).length])}let N=o.reduce((a,b)=>a+b,0)+s.length,out=new Set;for(let i=b[0][0];i<=b[0][1];i++)for(let j=b[1][0];j<=b[1][1];j++){charge(5);let k=N-i-j;if(k>=b[2][0]&&k<=b[2][1])out.add(key([i,j,k]))}return out}
function equal(a,b){charge(2);if(a.size!==b.size)throw Error("size discrepancy");for(const k of a){charge();if(!b.has(k))throw Error("set discrepancy "+k)}}
function ext(a,mode){let lo=null,hi=null;for(const k of a){charge(6);let p=1n;for(const n of k.split(",").map(Number)){charge(n+1);if(mode===0){for(let i=0;i<n;i++)p*=BigInt(n)}else if(n)p*=BigInt(n)**BigInt(n)}if(lo===null||p<lo)lo=p;if(hi===null||p>hi)hi=p}return {lo,hi}}
function calc(o,s){let start=meter,a=raw(o,s),r=meter-start,b=grouped(o,s),d=meter-start-r,c=bounds(o,s),z=meter-start-r-d;equal(a,b);equal(a,c);let e=ext(a,0),f=ext(b,1);charge(2);if(e.lo!==f.lo||e.hi!==f.hi)throw Error("extrema discrepancy");return {count:a.size,...e,rawSetCost:r,dpSetCost:d,boundsSetCost:z,auditCost:meter-start}}
function cmp(a,b){charge(3);let x=a.hi*b.lo,y=b.hi*a.lo;return x>y?1:x<y?-1:0}
let baseline=calc(o,s),rows=[];
for(let i=0;i<s.length;i++){let start=meter,answers=[];for(const j of s[i]){charge(8);let v=o.slice();v[j]++;answers.push({label:j,...calc(v,s.filter((_,k)=>k!==i))})}let worst=answers.reduce((a,b)=>cmp(a,b)>=0?a:b);rows.push({index:i,answers,worst:{lo:worst.lo,hi:worst.hi},cost:meter-start})}
let best=rows.reduce((a,b)=>cmp(a.worst,b.worst)<=0?a:b);
return {baseline,rows,best:best.index,fixed:0,meter}
}
console.log(JSON.stringify(run(),(_,v)=>typeof v==='bigint'?v.toString():v,2));
```
