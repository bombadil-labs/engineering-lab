function veilPrefix(){
 let ticks=0;const charge=(n=1)=>{ticks+=n;if(ticks>200000)throw Error("reservation exhausted")};
 const key=c=>{charge(4);return c.join(",")};
 const labels=m=>{charge(4);return [0,1,2].filter(i=>m&(1<<i))};
 const raw=(s)=>{const set=new Set();function visit(j,c){charge(6);if(j===s.length){set.add(key(c));return}for(const k of labels(s[j])){charge(5);const d=c.slice();d[k]++;visit(j+1,d)}}visit(0,[0,0,0]);return set};
 const grouped=s=>{let states=new Set(["0,0,0"]);for(let j=0;j<s.length;){charge(6);let q=j+1;while(q<s.length&&s[q]===s[j]){charge(3);q++}let n=q-j, mask=s[j],next=new Set();for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){charge(12);let c=n-a-b;if((a&&!(mask&1))||(b&&!(mask&2))||(c&&!(mask&4)))continue;for(const k of states){charge(14);const d=k.split(",").map(Number);next.add(key([d[0]+a,d[1]+b,d[2]+c]))}}states=next;j=q}return states};
 const box=s=>{let lo=[0,0,0],hi=[0,0,0];for(const m of s)for(let i=0;i<3;i++){charge(7);if(m===1<<i)lo[i]++;if(m&(1<<i))hi[i]++}const out=new Set();for(let a=0;a<=s.length;a++)for(let b=0;b<=s.length-a;b++){charge(15);let c=[a,b,s.length-a-b];if(c.every((v,i)=>v>=lo[i]&&v<=hi[i]))out.add(key(c))}return out};
 const extrema=(set,method)=>{let min=null,max=null;for(const k of set){charge(10);let p=1n;for(const c of k.split(",").map(Number)){charge(4);if(method==="raw"){for(let j=0;j<c;j++){charge(3);p*=BigInt(c)}}else if(c){charge(8);p*=BigInt(c)**BigInt(c)}}charge(6);if(min===null||p<min)min=p;if(max===null||p>max)max=p}return [String(min),String(max)]};
 const sorted=s=>{charge(2+s.size*12);return [...s].sort().join(";")};
 const rows=[];let totalStates=0,boxExtra=0;const sizes={};function test(s){charge(5);let a=raw(s),b=grouped(s),c=box(s);let x=extrema(a,"raw"),y=extrema(b,"grouped");if(sorted(a)!==sorted(b)||x.join()!==y.join())throw Error("mismatch "+s);let extras=[...c].filter(k=>{charge(2);return !a.has(k)});let missing=[...a].filter(k=>{charge(2);return !c.has(k)});if(missing.length)throw Error("box missing "+s);boxExtra+=extras.length;totalStates+=a.size;sizes[s.length]=(sizes[s.length]||0)+1;rows.push({supports:s.slice(),count:a.size,productExtrema:s.length?x:null,boxExtra:extras});charge(15)}
 function gen(n,min,s){charge(4);if(!n){test(s);return}for(let k=min;k<=7;k++){charge(4);gen(n-1,k,[...s,k])}}
 for(let n=0;n<=3;n++)gen(n,1,[]);
 return {cases:rows.length,sizes,totalStates,boxExtra,weightedNamedTicks:ticks,chargedReservation:200000,remainingBudget:300000,rows};
}
console.log(JSON.stringify(veilPrefix(),null,2));
