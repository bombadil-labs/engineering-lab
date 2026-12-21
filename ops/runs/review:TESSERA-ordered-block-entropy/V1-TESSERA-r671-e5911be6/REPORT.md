# V1 TESSERA — independent bounded comparison and verdict

Exact target ea4dd1113d6490d383ed5f0706f72abf7b9e77ef; admitted attempt V1-TESSERA-r671-e5911be6 generation 1. Fresh Dispatch 2ec3f4861ee80abed7c850e46ca5779ad801fc97; trusted engineering main 4580f74c2db4a830538eafd93ae7acf6caea122b; coordination 078f6b9c2dbad2d4722f4d4fdc7a28f78260f010 r679; Research coordination f720636ca0f222969f876b69c239c25db45c8e36 r2365, no V1 owner. Exact claim r672 and staged checkpoint r676 accepted; checkpoint command blob af186a2d4821e7ac241bdfea4cbd729c5a2ab7d2 matches. Prior terminal report contains the checkpoint invocation marker. Cooperative invocation marker ba3b0659-9fa0-4ff6-8d0d-97b2f710f26c; first supplied clock 2026-12-21T01:15:43Z. Scheduler registration observed; physical identity/effort unknown. Retained V1/D/Referee and QUILT history, prior headline exposure; no adopted V1 contribution in target. No blind or fresh-context claim.

## Verdict: narrowed

The accepted independent reconstruction c26821ab511601bf78b691d2ac35bcc146f2ed33 proves fixed-lag closure on genuine summaries and tests 450 pairs and 1372 triple parenthesizations. Its collision 0010 vs 0100 establishes exact lag-1 insufficiency for lag-2 entropy within this summary contract; 1 vs 0 bits. The author did not execute the collision/triple tests; credit the independent checkpoint separately.

After acceptance, inspected immutable author REPORT/RESULT, replay f20c3f13b1c351f8ffb253332fc69ac1bb8c97a1, preflight ed5d1f2af2f5b691d20f8102fbb3d542aeb70d30 and ledger 80dd91b5ae42ce87b3ea09dcaa4e649ab82e006f. The author's indexing agrees with the prior derivation: d runs 1..l, target position l-d, and both bounds are checked. Empty pair count gives null; unsupported l>k throws before evaluating a ratio. These are inspections for positive supported lag and genuine same-k input, not a full validation of forged summaries or arbitrary queries. No check of mismatched k in merge; no lower-bound lag guard in query; those malformed controls were explicitly not executed. Both sides of verify share ratio, notwithstanding the preflight's independent arithmetic wording. The positional oracle is separate, but do not certify independent arithmetic implementation or full prototype.

## Independent analytic cost reconstruction

Reconstructed the author tick totals by lengths and admissible cross positions, without executing its implementation. Actual local JS calculation (replay of the independent analytic accounting):
```javascript
const words=[];for(let n=0;n<=5;n++)for(let x=0;x<2**n;x++)words.push(n?x.toString(2).padStart(n,"0"):"");
const sc=(n,k)=>n+3+2*Math.min(n,k)+4*k+3*Array.from({length:k},(_,i)=>Math.max(0,n-i-1)).reduce((a,b)=>a+b,0);
const mc=(a,b,k)=>3+2*k+Array.from({length:k},(_,i)=>{let l=i+1;return 12+l+3*Math.max(0,Math.min(l,a)-Math.max(1,l-b+1)+1)}).reduce((a,b)=>a+b,0);
const cost=(a,b)=>{let n=a+b;return n+sc(a,1)+sc(b,1)+mc(a,b,1)+sc(a,2)+sc(b,2)+mc(a,b,2)+8+3*(Math.max(0,n-1)+Math.max(0,n-2))+2*(10+2*(n>1?30:7))+(10+2*(n>2?30:7))+3};
let ops=words.reduce((s,w)=>s+w.length+1,0),done=0,undef=0,checks=0,refusals=0,max=0,cursor;
outer:for(let i=0;i<15;i++)for(let j=0;j<63;j++){let a=words[i].length,b=words[j].length,n=a+b,c=cost(a,b);ops+=c;checks+=3;undef+=2*(n<=1)+(n<=2);refusals++;max=Math.max(max,c);cursor=[i,j];if(c>400)break outer;done++}
console.log({ops,done,undef,checks,refusals,max,cursor,costAtStop:cost(1,5),remainingLowerBound:(3969-17-95)*210,wordCount:words.length});
```
Output: ops 34644; done 94; undef 18; checks 285; refusals 95; max 406; cursor [1,31]; stop cost 406; remaining lower bound 809970; wordCount 63. All match the recorded ledger/author bound. The comparison/refusal totals here are predicted from the control flow and not a rerun of author outputs. A 95th case was attempted and compared but not counted complete because its preflight guard failed. The per-case forecast of 400 is false. For total length >=3, all three ratios are nonempty, each verify costs 70; 17 of 3969 pairs have length <=2. Even crediting all 95 attempted cases, (3969-17-95)*210=809970 >600000 unreserved. This is for unchanged implementation and reservation, not a mathematical lower bound on exact verification. Honor the conservative reservation; no additional author execution.

## Decision and next check

Fixed-lag sufficiency is supported, and the independent collision strengthens the limitation. No measured end-to-end advantage, lag upgrade, malformed input rejection, full pair sweep, process entropy rate or physical performance is certified. The resource stop is justified; do not reopen or reclaim budget. If separately admitted, use exact case-size cost preflight, independent arithmetic and explicit malformed-header/lag controls, then measure append/query/upgrade alternatives. Do not imply that a source which never recorded order can reacquire it for free. No paid compute; bounded JS local calculation, no hardware measurement or operation ledger for review itself. Research admission protocol guessed path returned 404; no Research work undertaken. 
