function pilot(large,suffix){
 const floor=(a,b)=>a>=0n?a/b:-((-a+b-1n)/b),ceil=(a,b)=>-floor(-a,b);
 function countBand(l,h,a,b){const n=(h-l)/2n;let lo=ceil(a-l,2n),hi=floor(b-l,2n);if(lo<0n)lo=0n;if(hi>=n)hi=n-1n;return hi>=lo?hi-lo+1n:0n}
 function digits(l,h){let sum=countBand(l,h,-(10n**100n),-1n)+countBand(l,h,0n,0n);let a=1n,d=1n;const max=[l<0n?-l:l,h<0n?-h:h].reduce((x,y)=>x>y?x:y);if(max>=10n**100n)throw Error("pilot decimal guard");for(;a<=max;a*=10n,d++){let b=10n*a-1n;sum+=d*(countBand(l,h,a,b)+countBand(l,h,-b,-a));}return sum}
 const sm=new Map(suffix.rows.map(r=>[`${r.k}:${r.r}:${r.label}`,r]));
 let matches=0,control=0;const failures=[],rows=[];
 for(const r of large.rows){
 let n=0n,sum=0n;for(const [s,l,h] of r.iv.map(v=>v.map(BigInt))){if(l>=h||(h-l)%2n||s-2n*(h-2n)<=0n)throw Error("bad interval");n+=(h-l)/2n;sum+=digits(l,h)+digits(s-h+2n,s-l+2n)}
 if(n!==BigInt(r.count))throw Error("count mismatch");
 const bytes=n?1n+4n*n+sum:2n;
 const prior=r.explicit?.status==="executed"?r.explicit.bytes:sm.get(`${r.k}:${r.r}:${r.label}`)?.explicit?.bytes;
 if(prior!==undefined){matches++;if(bytes!==BigInt(prior))failures.push({k:r.k,r:r.r,label:r.label,bytes:String(bytes),prior})}
 rows.push({k:r.k,r:r.r,label:r.label,accepted:r.accepted,count:String(n),essential:r.essential,compactBytes:r.compactBytes,explicitBytes:String(bytes),prior:prior??null});
 }
 for(let l=-35;l<=35;l++)for(let n=0;n<=30;n++){let expected=0;for(let j=0;j<n;j++)expected+=String(l+2*j).length;if(digits(BigInt(l),BigInt(l+2*n))!==BigInt(expected))throw Error("digit control");control++}
 return {schema:"span-payload-synthesis-pilot-v1",rows,summary:{controls:control,rows:rows.length,existingExplicitComparisons:matches,failures,positiveExplicitSmaller:rows.filter(r=>r.accepted&&BigInt(r.explicitBytes)<BigInt(r.compactBytes)).length,positiveCompactSmaller:rows.filter(r=>r.accepted&&BigInt(r.explicitBytes)>BigInt(r.compactBytes)).length,positiveTies:rows.filter(r=>r.accepted&&BigInt(r.explicitBytes)===BigInt(r.compactBytes)).length}};
}
if(require.main===module){const fs=require('fs'); console.log(JSON.stringify(pilot(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));}
