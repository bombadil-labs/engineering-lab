// E3 transfer scout: fixed movement latency only, not independent Babel review.
const CODE="001001110101 000100101111 001100110011 000101001111 000101010111 001011001011 000111010101 001001110011 001010100111 000010111101".split(" ");
const RULES=[30,45,110], N=12;
function step(x,r){return Array.from({length:N},(_,i)=>String((r>>Number.parseInt(x[(i+N-1)%N]+x[i]+x[(i+1)%N],2))&1)).join("");}
function test(first,second,gap,dir){
 const table=new Map();let scenarios=0,conflicts=0,messageConflicts=0,witness=null,messageWitness=null;
 for(const seed of CODE)for(const rule of RULES){
  let rows=[seed];for(let t=1;t<=4+first+second+gap;t++)rows.push(step(rows[t-1],rule));
  for(let site=0;site<N;site++)for(let start=1;start<=4;start++){
   let word="";for(let t=0;t<first;t++)word+=rows[start+t][site];
   for(let t=0;t<second;t++)word+=rows[start+first+gap+t][(site+N+dir)%N];
   for(let flip=-1;flip<word.length;flip++){
    let received=flip<0?word:word.slice(0,flip)+(word[flip]==="0"?"1":"0")+word.slice(flip+1);
    let record={seed,rule,site,start,word,flip,received};scenarios++;
    let old=table.get(received);
    if(!old){table.set(received,record);continue;}
    if(old.seed!==seed||old.rule!==rule){conflicts++;if(!witness)witness=[old,record];}
    if(old.seed!==seed){messageConflicts++;if(!messageWitness)messageWitness=[old,record];}
   }
  }
 }
 return {first,second,gap,dir,elapsed_ticks:first+second+gap,readings:first+second,scenarios,distinct_words:table.size,conflicts_vs_first:conflicts,message_conflicts_vs_first:messageConflicts,joint_decodable:conflicts===0,message_decodable:messageConflicts===0,witness,messageWitness};
}
const result=[test(18,8,0,-1),test(18,7,0,-1),test(18,7,1,-1),test(18,8,1,-1)];
if(typeof module!=="undefined") console.log(JSON.stringify(result,null,2));
