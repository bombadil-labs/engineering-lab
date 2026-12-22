function enumerate(){
 let ops=0,queries=0,yes=0,no=0,unknown=0,falseNeg=0,falsePos=0,definitiveErrors=0,oracleErrors=0,unknownTrue=0,unknownFalse=0,witness=null,mergeWitness=null;
 const edges=[];for(let i=0;i<4;i++)for(let j=0;j<i;j++)edges.push([i,j]);
 function walk(p,mask,a,d,mode,boundary){
  let seen=1<<d,stack=[d],gap=false;
  while(stack.length){let v=stack.pop();ops++;if(v===a)return "yes";
   if(mode==="shallow"&&boundary[v])continue;
   for(const u of p[v]){ops++;if(mode!=="full"&&!(mask&(1<<u))){gap=true;continue;}if(!(seen&(1<<u))){seen|=1<<u;stack.push(u);}}
  }return mode==="raw"&&gap?"unknown":"no";
 }
 for(let g=0;g<64;g++){
  const p=[[],[],[],[]],c=Array.from({length:4},(_,i)=>Array.from({length:4},(_,j)=>i===j));
  edges.forEach(([i,j],e)=>{ops++;if(g&(1<<e)){p[i].push(j);c[i][j]=true;}});
  for(let k=0;k<4;k++)for(let i=0;i<4;i++)for(let j=0;j<4;j++){ops++;c[i][j]=c[i][j]||(c[i][k]&&c[k][j]);}
  for(let m=1;m<16;m++){ops++;const b=p.map(ps=>{let absent=false;for(const u of ps){ops++;if(!(m&(1<<u)))absent=true;}return absent;});
   for(let a=0;a<4;a++)for(let d=0;d<4;d++){ops++;if(!(m&(1<<a))||!(m&(1<<d)))continue;
    queries++;const truth=c[d][a],f=walk(p,m,a,d,"full",b),s=walk(p,m,a,d,"shallow",b),r=walk(p,m,a,d,"raw",b);
    ops++;if((f==="yes")!==truth)oracleErrors++;
    ops++;if(r==="yes"){yes++;if(!truth)definitiveErrors++;}else if(r==="no"){no++;if(truth)definitiveErrors++;}else{unknown++;if(truth)unknownTrue++;else unknownFalse++;}
    ops++;if(s==="yes"&&!truth)falsePos++;if(s==="no"&&truth){falseNeg++;const w={graph:g,parents:p,mask:m,ancestor:a,descendant:d,full:f,shallow:s,raw:r};if(!witness)witness=w;if(r==="yes"&&!mergeWitness)mergeWitness=w;}
   }
  }
 }
 return {graphs:64,retention_groups:960,queries,yes,no,unknown,unknownTrue,unknownFalse,falseNeg,falsePos,definitiveErrors,oracleErrors,witness,mergeWitness,ops,reserved:200000,corrected_bound:195520};
}
console.log(JSON.stringify(enumerate(),null,2));
