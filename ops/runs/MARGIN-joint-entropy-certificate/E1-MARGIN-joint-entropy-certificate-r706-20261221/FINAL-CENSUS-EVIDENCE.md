# MARGIN final census evidence

Precharged 300,000 remaining named operations in reservation e7a7fba42dfdf49396d6c8aaaf116ad18264232f; cumulative charged 1,000,000. Current exact finite test executed in the available bounded local JavaScript evaluator. Same comparison as previous stages, with zero factors omitted and equivalent repeated multiplication. Counts are named logical operations, not machine instructions. Arrays bounded by 1,287 nine-cell tables, small row allocations and 441 keys; 16 MiB conservative logical envelope, not measured heap. Exact integer scores at most 5^5. Replay by extracting JS below and running Node. No independent review.

```json
{
  "status": "complete",
  "d": 3,
  "n": 5,
  "tables": 1287,
  "groups": 441,
  "ambiguous": 324,
  "unique": 117,
  "zeroWidthMulti": 0,
  "maxGroup": 11,
  "example": null,
  "count": 164130,
  "ledger": {
    "composition_node": 3619,
    "composition_branch": 3596,
    "margin_add": 23166,
    "cell_key": 49410,
    "map_access": 3015,
    "row_node": 3897,
    "allocation_node": 13542,
    "allocation_branch": 10932,
    "capacity_check": 6666,
    "capacity_subtract": 10368,
    "remaining_check": 3861,
    "set_compare": 2574,
    "bigint_multiply": 21690,
    "bigint_compare": 5148,
    "extrema_compare": 882,
    "witness_check": 1764
  },
  "reserve": 300000
}
```

```js
function finalCensus(){
 const reserve=300000,ledger={};let count=0;const n=5,d=3,groups=new Map();let tables=0,checked=0,ambiguous=0,unique=0,zeroWidthMulti=0,maxGroup=0,example=null;
 function tick(k,m=1){if(count+m>reserve)throw Error("reserved cap");count+=m;ledger[k]=(ledger[k]||0)+m;}
 function* comps(n,k,p=[]){tick("composition_node");if(k===1){yield [...p,n];return;}for(let x=0;x<=n;x++){tick("composition_branch");yield* comps(n-x,k-1,[...p,x]);}}
 function margins(a){const r=[0,0,0],s=[0,0,0];for(let i=0;i<3;i++)for(let j=0;j<3;j++){tick("margin_add",2);r[i]+=a[3*i+j];s[j]+=a[3*i+j];}return [r,s];}
 function key(a){tick("cell_key",a.length);return a.join(",");}
 function score(a){let v=1n;for(const c of a)for(let i=0;i<c;i++){tick("bigint_multiply");v*=BigInt(c);}return v;}
 function* rows(r,s,i=0,p=[]){tick("row_node");if(i===3){tick("remaining_check",3);if(s.every(x=>x===0))yield p;return;}
 function* row(c,j,a){tick("allocation_node");if(j===2){tick("capacity_check");if(c<=s[j])yield [...a,c];return;}for(let x=0;x<=Math.min(c,s[j]);x++){tick("allocation_branch");yield* row(c-x,j+1,[...a,x]);}}
 for(const a of row(r[i],0,[])){tick("capacity_subtract",3);yield* rows(r,s.map((v,j)=>v-a[j]),i+1,[...p,...a]);}}
 function extrema(arr){let lo=null,hi=null,lw=null,hw=null;for(const a of arr){const v=score(a);tick("bigint_compare",2);if(lo===null||v<lo){lo=v;lw=a;}if(hi===null||v>hi){hi=v;hw=a;}}return {lo,hi,lw,hw};}
 try{
 for(const a of comps(n,9)){tables++;const [r,s]=margins(a),k=key([...r,...s]);tick("map_access",2);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(a);}
 for(const r of comps(n,3))for(const s of comps(n,3)){const k=key([...r,...s]);tick("map_access");const a=groups.get(k)||[],b=[...rows(r,s)],A=new Set(a.map(key)),B=new Set(b.map(key));tick("set_compare",A.size+B.size);if(A.size!==a.length||B.size!==b.length||A.size!==B.size||[...A].some(v=>!B.has(v)))throw Error("set mismatch "+k);
 const e=extrema(a),f=extrema(b);tick("extrema_compare",2);if(e.lo!==f.lo||e.hi!==f.hi||e.lo===null)throw Error("extrema mismatch "+k);
 for(const z of [e,f])for(const [w,v] of [[z.lw,z.lo],[z.hw,z.hi]]){tick("witness_check");if(!w||!A.has(key(w))||score(w)!==v)throw Error("witness mismatch "+k);}
 checked++;maxGroup=Math.max(maxGroup,a.length);if(e.lo!==e.hi)ambiguous++;else if(a.length>1){zeroWidthMulti++;if(!example)example={r,s,tables:a.length,score:String(e.lo),witnesses:a.slice(0,2)};}else unique++;
 }
 if(checked!==groups.size||checked!==441||tables!==1287)throw Error("coverage mismatch");
 return {status:"complete",d,n,tables,groups:checked,ambiguous,unique,zeroWidthMulti,maxGroup,example,count,ledger,reserve};
 }catch(e){return {status:"stopped",error:String(e),d,n,tables,groups:checked,ambiguous,unique,zeroWidthMulti,maxGroup,example,count,ledger,reserve};}
}
console.log(JSON.stringify(finalCensus(),null,2));
```
