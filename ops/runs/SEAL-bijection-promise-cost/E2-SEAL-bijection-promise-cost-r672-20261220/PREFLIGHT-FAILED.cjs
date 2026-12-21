// Exact executed prefix of seal67, stopping at preflight. Do not replay under spent reservation.
function seal67(){
 const reserve=700000, counts={};let total=0;const ch=(k,v=1)=>{total+=v;counts[k]=(counts[k]||0)+v;if(total>reserve)throw Error("reservation exceeded")};
 const pop=m=>{ch("mask_cost",3);return (m&1)+((m>>1)&1)+((m>>2)&1)};
 const eq=(i,j,m)=>{let ok=true;for(let b=0;b<3;b++)if(m&(1<<b)){ch("sensor_comparison");if(((i>>b)&1)!==((j>>b)&1))ok=false}return ok};
 function optimize(n){const d=[0],o=[[]];for(let s=1;s<1<<n;s++){d[s]=Infinity;for(let i=0;i<n;i++)if(s&(1<<i))for(let m=0;m<8;m++){let ok=true;for(let j=0;j<n;j++)if(j!==i&&(s&(1<<j))){ch("elimination_pair");if(!eq(i,j,m))ok=false}let c=pop(m)+d[s^(1<<i)];if(ok&&c<d[s]){d[s]=c;o[s]=[[i,m],...o[s^(1<<i)]]}}}return {cost:d[(1<<n)-1],order:o[(1<<n)-1]}}
 const n=6,opt=optimize(n),ms=Array(n).fill(0);for(const [i,m] of opt.order)ms[i]=m;
 let independent=0;for(let i=0;i<n;i++){let best=3;for(let m=0;m<8;m++){let ok=true;for(let j=0;j<n;j++)if(j!==i){ch("independent_pair");if(!eq(i,j,m))ok=false}if(ok)best=Math.min(best,pop(m))}independent+=best}
 const scan=opt.order.map(([i,m])=>({i,m,size:Array.from({length:n},(_,j)=>j).filter(j=>{ch("preflight_pair");return eq(i,j,m)}).length,bits:pop(m)})).sort((a,b)=>a.size-b.size);
 let prefix=n**n, bound=prefix;for(const r of scan){bound+=prefix*(2+r.bits);prefix=prefix*r.size/n}bound+=prefix*100;
 if(total+bound+20000>reserve)throw Error("n6 preflight refused");
 // Remaining original function was not reached and is not reproduced here.
}
seal67();
