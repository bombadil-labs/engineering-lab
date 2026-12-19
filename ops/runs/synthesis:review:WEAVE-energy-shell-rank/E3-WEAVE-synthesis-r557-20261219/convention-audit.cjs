// Replay using ten exact author ledger files, fetched from pins in REPORT.md.
// node convention-audit.cjs /path/to/ledgers
// Equivalent to synthesis tool calculation; not itself CLI-executed in synthesis.
const fs=require('fs'),path=require('path');
const pins=[['unit-n6',6],['weighted-n6',6],['cycle-n6',6],['path-n8',8],['cycle-n8',8],['path-n12',12],['path-n12-mixed-sampled',12],['path-n12-sparse-powers',12],['path-n12-powers-merge',12],['path-n12-powers-second',12]];
const total={};
for(const [name,defaultN] of pins){
 const ledger=JSON.parse(fs.readFileSync(path.join(process.argv[2]||'.',name+'.json'),'utf8'));
 for(const mode of ['lsb','msb']){
 const c={rows:0,candidates:0,K:0,Z:0,N:0,geo:0,samples:0,sampleMembership:0,sampleEnergy:0,sampleReverse:0,samplePair:0};
 for(const row of ledger.rows){
 const {D,x,y,E}=row,n=row.n??defaultN;
 const bit=u=>1<<(mode==='msb'?n-1-u:u);
 const spin=(a,u)=>a&bit(u)?-1:1;
 const energy=a=>E.reduce((t,[u,v,w])=>t+w*spin(a,u)*spin(a,v),0);
 const active=E.filter(([u,v])=>(D&bit(u))&&(D&bit(v)));
 const k=active.reduce((t,[u,v,w])=>t+w*spin(x,u)*spin(x,v),0);
 const e0=energy(x)+energy(y),shell=new Set();
 let N=0,geo=0;
 for(let m=D;;m=(m-1)&D){
 N++;if(energy(x^m)+energy(y^m)===e0)shell.add(x^m);
 geo+=active.every(([u,v])=>!!(m&bit(u))===!!(m&bit(v)));
 if(!m)break;
 }
 c.rows++;c.candidates+=N;c.K+=k!==row.K;c.Z+=shell.size!==row.Z;c.N+=N!==row.N;c.geo+=geo!==row.metrics.geo;
 for(const s of row.B?.samples??[]){c.samples++;c.sampleMembership+=!shell.has(s.a);c.sampleEnergy+=energy(s.a)+energy(s.b)!==s.fullEnergy;c.sampleReverse+=s.reverseCount!==shell.size;c.samplePair+=(s.a^s.b)!==D;}
 }
 console.log(name,mode,c);
 total[mode]??={};for(const [k,v] of Object.entries(c))total[mode][k]=(total[mode][k]??0)+v;
 }
}
console.log(JSON.stringify(total,null,2));
