# VEIL checkpoint 002 — matched single-reveal fixture

Accepted claim r698, accepted checkpoint r701, generation 1. Reservation 44a98d5a0054e70eeb30f9bf849bf1a48b96aa92 charges full 100,000 additional named operations; cumulative 300,000/500,000. E1, E3, external:Neon-4, external:engineering-director. Author computation, not independent review. Frozen observed (4,0,0), six alternating AB/BC supports; N=10. All 12 supported answers and baseline matched raw recursion and grouped DP, separate repeated multiplication/exponentiation, simple bounds + sum. Exact worst-case entropy width ranks by hi/lo product ratio; fixed index 0 vs minimax index, lowest index breaks ties. Costs are named weighted proxies (including both implementations, arithmetic, set checks, bounds and selection), not machine instructions or measured latency; one hypothetical observation costs one separate acquisition unit, no real source acquired. No reveal cost = baseline audit; fixed policy cost = baseline plus index 0 answer-branch audits; minimax cost = baseline plus all six branch audits and selection. Actual consumer price/utility unknown; no universal economic ranking. Storage conservative envelope 262144 bytes, product <=10^10, comparison <=10^20. Unavailable source: retain baseline, refuse acquisition. Other validation cases and larger fixtures remain unexecuted. Next cursor: this fixture consumed, remaining 200,000; no rerun or reset.

Exact results:
```json
{
  "baseline": {
    "count": 16,
    "lo": "186624",
    "hi": "22235661",
    "cost": 1951
  },
  "rows": [
    {
      "index": 0,
      "answers": [
        {
          "label": 0,
          "count": 12,
          "lo": "337500",
          "hi": "22235661",
          "cost": 1260
        },
        {
          "label": 1,
          "count": 12,
          "lo": "186624",
          "hi": "11943936",
          "cost": 1261
        }
      ],
      "worst": {
        "lo": "337500",
        "hi": "22235661"
      },
      "cost": 2540
    },
    {
      "index": 1,
      "answers": [
        {
          "label": 1,
          "count": 12,
          "lo": "262144",
          "hi": "22235661",
          "cost": 1290
        },
        {
          "label": 2,
          "count": 12,
          "lo": "186624",
          "hi": "22235661",
          "cost": 1293
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "22235661"
      },
      "cost": 2602
    },
    {
      "index": 2,
      "answers": [
        {
          "label": 0,
          "count": 12,
          "lo": "337500",
          "hi": "22235661",
          "cost": 1247
        },
        {
          "label": 1,
          "count": 12,
          "lo": "186624",
          "hi": "11943936",
          "cost": 1248
        }
      ],
      "worst": {
        "lo": "337500",
        "hi": "22235661"
      },
      "cost": 2514
    },
    {
      "index": 3,
      "answers": [
        {
          "label": 1,
          "count": 12,
          "lo": "262144",
          "hi": "22235661",
          "cost": 1290
        },
        {
          "label": 2,
          "count": 12,
          "lo": "186624",
          "hi": "22235661",
          "cost": 1293
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "22235661"
      },
      "cost": 2602
    },
    {
      "index": 4,
      "answers": [
        {
          "label": 0,
          "count": 12,
          "lo": "337500",
          "hi": "22235661",
          "cost": 1247
        },
        {
          "label": 1,
          "count": 12,
          "lo": "186624",
          "hi": "11943936",
          "cost": 1248
        }
      ],
      "worst": {
        "lo": "337500",
        "hi": "22235661"
      },
      "cost": 2514
    },
    {
      "index": 5,
      "answers": [
        {
          "label": 1,
          "count": 12,
          "lo": "262144",
          "hi": "22235661",
          "cost": 1290
        },
        {
          "label": 2,
          "count": 12,
          "lo": "186624",
          "hi": "22235661",
          "cost": 1293
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "22235661"
      },
      "cost": 2602
    }
  ],
  "best": 0,
  "fixed": 0,
  "meter": 17340,
  "acquisition": {
    "modeled_units_per_reveal": 1,
    "actual_reveals": 0,
    "unavailable": "refuse; retain baseline"
  }
}
```

Executed replay function (Node):
```js
function run(){
 let meter=0;const charge=(n=1)=>{meter+=n;if(meter>100000)throw Error("cap")};
 const supports=[[0,1],[1,2],[0,1],[1,2],[0,1],[1,2]],observed=[4,0,0];
 const key=c=>{charge(3);return c.join(",")};
 function raw(o,s){let set=new Set();function rec(c,i){charge();if(i===s.length){set.add(key(c));return}for(const j of s[i]){charge(4);let t=c.slice();t[j]++;rec(t,i+1)}}rec(o,0);return set}
 function dp(o,s){let groups=new Map();for(const a of s){charge(4);let k=a.join(",");groups.set(k,(groups.get(k)||0)+1)}let set=new Set([key(o)]);for(const [k,n] of groups){let a=k.split(",").map(Number),next=new Set();for(const v of set){charge(4);let c=v.split(",").map(Number);for(let i=0;i<=n;i++){charge(6);let t=c.slice();t[a[0]]+=i;t[a[1]]+=n-i;next.add(key(t))}}set=next}return set}
 function prod(c,mode){let p=1n;for(const n of c){charge();if(mode===0){for(let i=0;i<n;i++){charge();p*=BigInt(n)}}else if(n){charge(n+1);p*=BigInt(n)**BigInt(n)}}return p}
 function extrema(set,mode){let lo=null,hi=null;for(const v of set){charge(6);let p=prod(v.split(",").map(Number),mode);if(lo===null||p<lo)lo=p;if(hi===null||p>hi)hi=p}return [lo,hi]}
 function calc(o,s){let start=meter,a=raw(o,s),b=dp(o,s);charge(2);if(a.size!==b.size)throw Error("size");for(const x of a){charge();if(!b.has(x))throw Error("set")};let [lo,hi]=extrema(a,0),[l,h]=extrema(b,1);charge(2);if(lo!==l||hi!==h)throw Error("product");let bounds=[];for(let j=0;j<3;j++){charge(2*s.length+2);bounds.push([o[j],o[j]+s.filter(x=>x.includes(j)).length])};let count=0;const N=o.reduce((a,b)=>a+b,0)+s.length;for(let i=bounds[0][0];i<=bounds[0][1];i++)for(let j=bounds[1][0];j<=bounds[1][1];j++){charge(5);let k=N-i-j;if(k>=bounds[2][0]&&k<=bounds[2][1]){count++;if(!a.has(key([i,j,k])))throw Error("bounds extra")}}if(count!==a.size)throw Error("bounds size");return {count:a.size,lo,hi,cost:meter-start}}
 function cmp(a,b){charge(3);let x=a.hi*b.lo,y=b.hi*a.lo;return x>y?1:x<y?-1:0}
 let baseline=calc(observed,supports),rows=[];
 for(let i=0;i<supports.length;i++){let start=meter,answers=[];for(const j of supports[i]){charge(8);let o=observed.slice();o[j]++;let s=supports.filter((_,k)=>k!==i);answers.push({label:j,...calc(o,s)})};let worst=answers.reduce((a,b)=>cmp(a,b)>=0?a:b);rows.push({index:i,answers,worst:{lo:worst.lo,hi:worst.hi},cost:meter-start})}
 let best=rows.reduce((a,b)=>cmp(a.worst,b.worst)<=0?a:b);
 return {baseline,rows,best:best.index,fixed:0,meter,acquisition:{modeled_units_per_reveal:1,actual_reveals:0,unavailable:"refuse; retain baseline"}}
}
console.log(JSON.stringify(run(),(_,v)=>typeof v==='bigint'?v.toString():v,2));
```
