function proteus(){
  const words=Array.from({length:16},(_,i)=>Array.from({length:4},(_,k)=>(i&(1<<(3-k)))?1:-1));
  const goal=[1,-1,-1,1], label=w=>w.map(x=>x===1?"A":"B").join(""), positive=w=>w.every((x,k)=>x===goal[k]);
  const dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0);
  const gamma=.05, omegaD=Math.PI/2, omega0=Math.hypot(omegaD,gamma), read=4.5;
  function kernel(t,g,o){const wd=Math.sqrt(o*o-g*g);return Math.exp(-g*t)*Math.sin(wd*t)/wd;}
  function velocityKernel(t,g,o){const wd=Math.sqrt(o*o-g*g);return Math.exp(-g*t)*(Math.cos(wd*t)-g*Math.sin(wd*t)/wd);}
  const weights=goal.map((_,k)=>kernel(read-k,gamma,omega0)), gain=weights.reduce((s,x)=>s+Math.abs(x),0), minWeight=Math.min(...weights.map(Math.abs)), threshold=gain-minWeight;
  function evaluate(wts,theta){const rows=words.map(w=>({word:label(w),score:dot(wts,w),signed:(positive(w)?1:-1)*(dot(wts,w)-theta)}));return {margin:Math.min(...rows.map(r=>r.signed)),rows};}
  function rk4(word,h){let x=0,v=0;const n=Math.round(read/h),stride=Math.round(1/h);function accel(x,v){return -2*gamma*v-omega0*omega0*x;}
    for(let i=0;i<n;i++){if(i%stride===0&&i/stride<4)v+=word[i/stride];
      const k1x=v,k1v=accel(x,v),k2x=v+h*k1v/2,k2v=accel(x+h*k1x/2,v+h*k1v/2),k3x=v+h*k2v/2,k3v=accel(x+h*k2x/2,v+h*k2v/2),k4x=v+h*k3v,k4v=accel(x+h*k3x,v+h*k3v);
      x+=h*(k1x+2*k2x+2*k3x+k4x)/6;v+=h*(k1v+2*k2v+2*k3v+k4v)/6;
    }return x;
  }
  const baseline=evaluate(goal.map(x=>x/4),.75), nominal=evaluate(weights,threshold);
  const refine=[1/64,1/128].map(h=>{const rows=words.map(w=>{let x=rk4(w,h),exact=dot(weights,w);return {word:label(w),error:Math.abs(x-exact),signed:(positive(w)?1:-1)*(x-threshold)}});return {h,margin:Math.min(...rows.map(r=>r.signed)),max_abs_error:Math.max(...rows.map(r=>r.error)),rk_steps:words.length*Math.round(read/h)};});
  function stress(jitter,gDrift,oRel,noiseFraction){let worst={margin:Infinity},count=0;for(const dg of [-gDrift,gDrift])for(const dr of [-oRel,oRel])for(let bits=0;bits<32;bits++){const g=gamma+dg,o=omega0*(1+dr),r=read+((bits&16)?jitter:-jitter);const pulseTimes=goal.map((_,k)=>k+((bits&(1<<k))?jitter:-jitter));const wts=pulseTimes.map(t=>kernel(r-t,g,o));for(const w of words){const score=dot(wts,w),signed=(positive(w)?1:-1)*(score-threshold)-noiseFraction*gain;count++;if(signed<worst.margin)worst={margin:signed,word:label(w),gamma:g,omega0:o,read:r,pulseTimes,score};}}return {jitter,gDrift,oRel,noiseFraction,count,margin_over_gain:worst.margin/gain,worst};}
  const tests=[stress(.02,.01,.01,.02),stress(.2,.01,.01,.02),stress(.5,.01,.01,.02)];
  let energy={max_positive_kick_work:0,max_postkick_energy:0,max_net_kick_work:0};for(const w of words){let supply=0,net=0;for(let k=0;k<4;k++){let x=0,v=0;for(let i=0;i<k;i++){x+=w[i]*kernel(k-i,gamma,omega0);v+=w[i]*velocityKernel(k-i,gamma,omega0);}
    const work=v*w[k]+.5;net+=work;supply+=Math.max(0,work);energy.max_postkick_energy=Math.max(energy.max_postkick_energy,.5*((v+w[k])**2+omega0**2*x*x));}energy.max_positive_kick_work=Math.max(energy.max_positive_kick_work,supply);energy.max_net_kick_work=Math.max(energy.max_net_kick_work,net);}
  const rounded=[2,3,4].map(digits=>{const round=x=>Math.round(x*10**digits)/10**digits;const g=round(gamma),o=round(omega0),r=round(read),theta=round(threshold);const wts=goal.map((_,k)=>kernel(r-k,g,o));return {digits,gamma:g,omega0:o,read:r,threshold:theta,margin:evaluate(wts,theta).margin};});
  if(!(baseline.margin===.25&&nominal.margin>0&&Math.abs(nominal.margin-minWeight)<1e-12&&refine[1].max_abs_error<refine[0].max_abs_error&&refine.every(r=>r.margin>0)&&tests[0].worst.margin>0&&tests[2].worst.margin<0))throw Error("control failed");
  return {model:{gamma,omegaD,omega0,read,weights,gain,threshold,normalized_margin:nominal.margin/gain},baseline,nominal,refine,tests,energy,rounded};
}
console.log(JSON.stringify(proteus(),null,2));
