# VEIL checkpoint 003 — mixed supports and validation

Reservation 21156763c078ee0d617fd688a57a99fc169f00b4 charges 100,000 additional named operations, cumulative 400,000/500,000; no refund. Contributors E1, E3, external:Neon-4, external:engineering-director. Author computation, no independent review. Explicit instance of frozen singleton/restricted mix, observed (2,1,1), masks A,B,C,AB,BC,ABC. Exact raw enumeration and grouped compositions, independently calculated integer products, lower bounds include forced singleton assignments. All supported answers and baseline matched. Fixed index 0 is forced and therefore cannot change the interval; minimax selects a nontrivial support if beneficial. Compare exact width ratios, not rounded logs. Acquisition is modeled, not purchased; fixed policy can recognize forced index without acquisition, so the fixed first-index paid comparison is only a baseline, not best practical fixed strategy. No universal economic ranking. Validation is conditional on explicit supplied revision tokens; stale but internally consistent metadata without a trusted freshness token cannot be detected. Unavailable source refuses without pretending to observe. Relabeling checks count and extrema only, not full mapped set. Named meter proxy, not hardware time; small fixture at most 12 assignments and 66 labeled count vectors at N=10, conservative logical envelope 262144 bytes, product <=10^10 and cross product <=10^20. Other frozen groups remain unexecuted, first checkpoint detailed rows remain lost. Next cursor: this fixture and these controls consumed; 100,000 remaining; no reset.

Exact executed output:
```json
{
  "baseline": {
    "count": 8,
    "lo": "186624",
    "hi": "337500",
    "lowWitness": "4,3,3",
    "highWitness": "5,3,2",
    "cost": 1014
  },
  "rows": [
    {
      "index": 0,
      "answers": [
        {
          "label": 0,
          "count": 8,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "4,3,3",
          "highWitness": "5,3,2",
          "cost": 968
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "337500"
      },
      "cost": 996
    },
    {
      "index": 1,
      "answers": [
        {
          "label": 1,
          "count": 8,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "4,3,3",
          "highWitness": "5,3,2",
          "cost": 968
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "337500"
      },
      "cost": 996
    },
    {
      "index": 2,
      "answers": [
        {
          "label": 2,
          "count": 8,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "4,3,3",
          "highWitness": "5,3,2",
          "cost": 968
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "337500"
      },
      "cost": 996
    },
    {
      "index": 3,
      "answers": [
        {
          "label": 0,
          "count": 5,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "4,3,3",
          "highWitness": "5,3,2",
          "cost": 650
        },
        {
          "label": 1,
          "count": 5,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "3,4,3",
          "highWitness": "3,5,2",
          "cost": 650
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "337500"
      },
      "cost": 1355
    },
    {
      "index": 4,
      "answers": [
        {
          "label": 1,
          "count": 5,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "4,3,3",
          "highWitness": "5,3,2",
          "cost": 665
        },
        {
          "label": 2,
          "count": 5,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "4,3,3",
          "highWitness": "5,2,3",
          "cost": 665
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "337500"
      },
      "cost": 1385
    },
    {
      "index": 5,
      "answers": [
        {
          "label": 0,
          "count": 4,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "4,3,3",
          "highWitness": "5,3,2",
          "cost": 560
        },
        {
          "label": 1,
          "count": 4,
          "lo": "186624",
          "hi": "337500",
          "lowWitness": "4,3,3",
          "highWitness": "3,5,2",
          "cost": 560
        },
        {
          "label": 2,
          "count": 4,
          "lo": "186624",
          "hi": "262144",
          "lowWitness": "4,3,3",
          "highWitness": "4,2,4",
          "cost": 560
        }
      ],
      "worst": {
        "lo": "186624",
        "hi": "337500"
      },
      "cost": 1762
    }
  ],
  "best": 0,
  "fixed": 0,
  "relabel": {
    "count": 8,
    "lo": "186624",
    "hi": "337500",
    "lowWitness": "3,4,3",
    "highWitness": "3,5,2",
    "cost": 999
  },
  "controls": {
    "empty": "undefined-entropy",
    "total": "bad-total",
    "support": "bad-support",
    "negative": "bad-counts",
    "stale": "stale-metadata",
    "outOfSupport": "invalid-answer",
    "unavailable": "unavailable",
    "staleAnswer": "stale-metadata"
  },
  "meter": 9742,
  "acquisition": {
    "modeled_units_per_reveal": 1,
    "actual_reveals": 0
  }
}
```

Executed replay function (JavaScript):
```js
function run(){
let meter=0;function charge(n=1){meter+=n;if(meter>100000)throw Error("meter cap")}
function labels(m){charge(4);return [0,1,2].filter(j=>m&(1<<j))}
function key(c){charge(3);return c.join(",")}
function valid(o,s,N,version,expected){charge(20+4*s.length);if(o.length!==3||o.some(x=>!Number.isSafeInteger(x)||x<0))return "bad-counts";if(s.some(m=>!Number.isInteger(m)||m<1||m>7))return "bad-support";if(!Number.isSafeInteger(N)||o.reduce((a,b)=>a+b,0)+s.length!==N)return "bad-total";if(version!==expected)return "stale-metadata";if(N===0)return "undefined-entropy";return "ok"}
function acquire(o,s,i,label,available,version,expected){charge(20);if(!available)return {status:"unavailable"};if(version!==expected)return {status:"stale-metadata"};if(!Number.isInteger(i)||i<0||i>=s.length||!labels(s[i]).includes(label))return {status:"invalid-answer"};let v=o.slice();v[label]++;return {status:"ok",o:v,s:s.filter((_,j)=>j!==i)}}
function raw(o,s){let set=new Set;function rec(c,i){charge();if(i===s.length){set.add(key(c));return}for(const j of labels(s[i])){charge(4);let v=c.slice();v[j]++;rec(v,i+1)}}rec(o,0);return set}
function dp(o,s){let groups=new Map;for(const m of s){charge(3);groups.set(m,(groups.get(m)||0)+1)}let set=new Set([key(o)]);for(const [m,n] of groups){let js=labels(m),deltas=[];function rec(i,left,d){charge(3);if(i===js.length-1){let v=d.slice();v[js[i]]=left;deltas.push(v);return}for(let k=0;k<=left;k++){charge(3);let v=d.slice();v[js[i]]=k;rec(i+1,left-k,v)}}rec(0,n,[0,0,0]);let next=new Set;for(const k of set){charge(4);let v=k.split(",").map(Number);for(const d of deltas){charge(4);next.add(key(v.map((x,j)=>x+d[j])))}}set=next}return set}
function prod(c,mode){let p=1n;for(const n of c){charge(n+1);if(mode===0){for(let i=0;i<n;i++)p*=BigInt(n)}else if(n)p*=BigInt(n)**BigInt(n)}return p}
function ext(set,mode){let lo=null,hi=null,lowWitness=null,highWitness=null;for(const k of set){charge(6);let p=prod(k.split(",").map(Number),mode);if(lo===null||p<lo){lo=p;lowWitness=k}if(hi===null||p>hi){hi=p;highWitness=k}}return {lo,hi,lowWitness,highWitness}}
function calc(o,s){let start=meter,N=o.reduce((a,b)=>a+b,0)+s.length;if(valid(o,s,N,1,1)!=="ok")throw Error("invalid calc");let a=raw(o,s),b=dp(o,s);charge(2);if(a.size!==b.size)throw Error("size");for(const k of a){charge();if(!b.has(k))throw Error("set")}let e=ext(a,0),f=ext(b,1);charge(2);if(e.lo!==f.lo||e.hi!==f.hi)throw Error("extrema");let bounds=[0,1,2].map(j=>{charge(4*s.length+4);return [o[j]+s.filter(m=>m===(1<<j)).length,o[j]+s.filter(m=>m&(1<<j)).length]});let count=0;for(let i=bounds[0][0];i<=bounds[0][1];i++)for(let j=bounds[1][0];j<=bounds[1][1];j++){charge(5);let k=N-i-j;if(k>=bounds[2][0]&&k<=bounds[2][1]){count++;if(!a.has(key([i,j,k])))throw Error("bounds extra")}}if(count!==a.size)throw Error("bounds omitted");return {count:a.size,...e,cost:meter-start}}
function cmp(a,b){charge(3);let x=a.hi*b.lo,y=b.hi*a.lo;return x>y?1:x<y?-1:0}
let o=[2,1,1],s=[1,2,4,3,6,7],baseline=calc(o,s),rows=[];
for(let i=0;i<s.length;i++){let start=meter,answers=[];for(const j of labels(s[i])){let v=acquire(o,s,i,j,true,1,1);if(v.status!=="ok")throw Error("supported answer");let r=calc(v.o,v.s);if(r.count>baseline.count)throw Error("acquisition enlarged");answers.push({label:j,...r})}let worst=answers.reduce((a,b)=>cmp(a,b)>=0?a:b);rows.push({index:i,answers,worst:{lo:worst.lo,hi:worst.hi},cost:meter-start})}
let best=rows.reduce((a,b)=>cmp(a.worst,b.worst)<=0?a:b);
let relabel=calc([o[2],o[0],o[1]],s.map(m=>((m<<1)&7)|((m>>2)&1)));if(relabel.count!==baseline.count||relabel.lo!==baseline.lo||relabel.hi!==baseline.hi)throw Error("relabel");
let controls={empty:valid([0,0,0],[],0,1,1),total:valid(o,s,9,1,1),support:valid(o,[0],5,1,1),negative:valid([-1,2,2],[],3,1,1),stale:valid(o,s,10,1,2),outOfSupport:acquire(o,s,0,1,true,1,1).status,unavailable:acquire(o,s,0,0,false,1,1).status,staleAnswer:acquire(o,s,0,0,true,1,2).status};
let expected={empty:"undefined-entropy",total:"bad-total",support:"bad-support",negative:"bad-counts",stale:"stale-metadata",outOfSupport:"invalid-answer",unavailable:"unavailable",staleAnswer:"stale-metadata"};for(const k of Object.keys(expected)){charge();if(controls[k]!==expected[k])throw Error("control "+k)}
return {baseline,rows,best:best.index,fixed:0,relabel,controls,meter,acquisition:{modeled_units_per_reveal:1,actual_reveals:0}}}
console.log(JSON.stringify(run(),(_,v)=>typeof v==='bigint'?v.toString():v,2));
```
