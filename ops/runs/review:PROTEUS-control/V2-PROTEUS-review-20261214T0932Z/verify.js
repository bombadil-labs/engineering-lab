function verify(){
  const assert=(p,m)=>{if(!p)throw Error(m)};
  const gcd=(a,b)=>{a=a<0n?-a:a;while(b){let t=a%b;a=b;b=t}return a||1n};
  const R=(n,d=1n)=>{n=BigInt(n);d=BigInt(d);if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]};
  const Q=s=>{const a=String(s).split(".");return R(BigInt(a.join("")),10n**BigInt(a[1]?.length||0))};
  const add=(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>R(-a[0],a[1]),sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>R(a[0]*b[0],a[1]*b[1]),div=(a,b)=>R(a[0]*b[1],a[1]*b[0]),pow=(a,n)=>{let r=Q(1);for(let i=0;i<n;i++)r=mul(r,a);return r},gt=(a,b)=>a[0]*b[1]>b[0]*a[1],sum=xs=>xs.reduce(add,Q(0)),val=a=>Number(a[0])/Number(a[1]),str=a=>`${a[0]}/${a[1]}`;
  const piL=Q("3.14159"),piU=Q("3.14160"),gL=Q(".04"),gU=Q(".06"),dL=Q("1.554"),dU=Q("1.588"),g0=Q(".05"),half=Q(".5");
  const o2L=add(pow(mul(piL,half),2),pow(g0,2)),o2U=add(pow(mul(piU,half),2),pow(g0,2));
  assert(gt(sub(mul(pow(Q(".99"),2),o2L),pow(gU,2)),pow(dL,2)),"lower frequency bound");
  assert(gt(pow(dU,2),sub(mul(pow(Q("1.01"),2),o2U),pow(gL,2))),"upper frequency bound");
  const expL=x=>sub(add(sub(Q(1),x),div(pow(x,2),Q(2))),div(pow(x,3),Q(6)));
  const expU=x=>add(expL(x),div(pow(x,4),Q(24)));
  const sinL=x=>sub(x,div(pow(x,3),Q(6))),sinU=x=>add(sinL(x),div(pow(x,5),Q(120)));
  const ages=["4.5","3.5","2.5","1.5"].map(Q);
  assert(gt(pow(Q(".7072"),2),half)&&gt(half,pow(Q(".7071"),2)),"sqrt half bracket");
  const nom=ages.map(t=>[div(mul(Q(".7071"),expL(mul(g0,t))),mul(piU,half)),div(mul(Q(".7072"),expU(mul(g0,t))),mul(piL,half))]);
  const Ghi=sum(nom.map(a=>a[1])),thlo=sum(nom.slice(1).map(a=>a[0])),thhi=sum(nom.slice(1).map(a=>a[1])),noise=mul(Q(".02"),Ghi);
  const intervals=ages.map((t,k)=>{
    const l=sub(t,Q(".04")),u=add(t,Q(".04")),a=mul(dL,l),b=mul(dU,u);
    let sl,su;
    if(k===0){sl=sub(a,mul(Q(2),piU));su=sub(b,mul(Q(2),piL))}
    if(k===1){sl=sub(mul(Q(2),piL),b);su=sub(mul(Q(2),piU),a)}
    if(k===2){sl=sub(a,piU);su=sub(b,piL)}
    if(k===3){sl=sub(piL,b);su=sub(piU,a)}
    assert(gt(sl,Q(0))&&gt(Q(1),su)&&gt(su,sl),"reduced phase lies in (0,1), sin increasing");
    assert(gt(Q(1),mul(gU,u)),"alternating exp terms decrease");
    return [div(mul(expL(mul(gU,u)),sinL(sl)),dU),div(mul(expU(mul(gL,l)),sinU(su)),dL)];
  });
  const pos=sub(sub(sum(intervals.map(a=>a[0])),thhi),noise);
  const negs=intervals.map((a,i)=>sub(sub(add(thlo,a[0]),sum(intervals.filter((_,j)=>j!==i).map(b=>b[1]))),noise));
  assert(gt(pos,Q(".08"))&&negs.every(a=>gt(a,Q(".08"))),"all continuum margins > .08 raw units");
  const s=[1,-1,-1,1],g=.05,o=Math.hypot(Math.PI/2,g),T=4.5,H=(t,gg=g,oo=o)=>{const d=Math.sqrt(oo*oo-gg*gg);return Math.exp(-gg*t)*Math.sin(d*t)/d};
  const weights=s.map((_,i)=>H(T-i)),G=weights.reduce((a,b)=>a+Math.abs(b),0),theta=G-Math.min(...weights.map(Math.abs));
  const words=Array.from({length:16},(_,i)=>s.map((_,k)=>i&(1<<k)?1:-1)),word=w=>w.map(a=>a>0?"A":"B").join(""),dot=(a,b)=>a.reduce((u,x,k)=>u+x*b[k],0),sign=w=>word(w)==="ABBA"?1:-1;
  const margins=words.map(w=>sign(w)*(dot(w,weights)-theta)),nominal=Math.min(...margins);
  function integrate(w,den){let y=[0,0],h=1/den;const f=z=>[z[1],-o*o*z[0]-2*g*z[1]],shift=(z,k,c)=>z.map((x,i)=>x+c*k[i]);for(let n=0;n<4.5*den;n++){if(n%den===0&&n/den<4)y[1]+=w[n/den];const k1=f(y),k2=f(shift(y,k1,h/2)),k3=f(shift(y,k2,h/2)),k4=f(shift(y,k3,h));y=y.map((x,i)=>x+h*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6)}return y[0]}
  const refinement=[64,128].map(den=>{const a=words.map(w=>{const x=integrate(w,den);return{error:Math.abs(x-dot(w,weights)),margin:sign(w)*(x-theta)}});return{den,max_error:Math.max(...a.map(r=>r.error)),min_margin:Math.min(...a.map(r=>r.margin))}});
  assert(nominal>0&&refinement.every(x=>x.min_margin>0)&&refinement[1].max_error<refinement[0].max_error,"RK4 refinement");
  const bad=[-1,-1,-1,1],badTimes=[.2,1.2,1.8,3.2],badScore=dot(bad,badTimes.map(t=>H(4.3-t,.04,.99*o)));
  assert(badScore>theta,"20% counterexample without noise");
  return{rational_certificate:{frequency:[str(dL),str(dU)],weight_intervals:intervals.map(a=>a.map(str)),weight_intervals_approx:intervals.map(a=>a.map(val)),nominal_gain_upper:str(Ghi),threshold_interval:[str(thlo),str(thhi)],positive_margin_lower:str(pos),negative_margin_lowers:negs.map(str),positive_margin_approx:val(pos),negative_margins_approx:negs.map(val),strict_raw_lower_bound:"0.08",assumptions:"exact pi bracket, elementary alternating Taylor enclosures, reset before earliest kick, instantaneous unit signed kicks, natural frequency +/-1%, damping +/- .01, all five time coordinates +/- .02, additive read noise <= .02 nominal G"},numerical:{weights,G,theta,nominal,normalized:nominal/G,refinement,badScore,badMarginWithoutNoise:theta-badScore,badMarginWithNoise:theta-badScore-.02*G}};
}
console.log(JSON.stringify(verify(),null,2));
