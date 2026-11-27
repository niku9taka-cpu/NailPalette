function suggestMix(color, gels) {
  const target=rgbChannels(color);
  const palette=gels.map(gel=>rgbChannels(gel.color));
  if(!palette.length)return {counts:new Map(),tooFar:true};

  // Search small, whole-number recipes using the same RGB average as the preview.
  const weights=[.30,.59,.11];
  const distance=(sum,total)=>Math.sqrt(sum.reduce((error,value,i)=>
    error+weights[i]*(value/total-target[i])**2,0));
  let beam=[{sum:[0,0,0],parts:[]}];
  let best={score:Infinity,error:Infinity,parts:[]};
  for(let total=1;total<=24;total++){
    const candidates=new Map();
    for(const previous of beam){
      palette.forEach((rgb,index)=>{
        const sum=rgb.map((value,i)=>previous.sum[i]+value);
        const key=sum.join(',');
        if(candidates.has(key))return;
        const error=distance(sum,total);
        const candidate={sum,error,parts:[...previous.parts,index],score:error+.11*(total-1)};
        candidates.set(key,candidate);
        if(candidate.score<best.score)best=candidate;
      });
    }
    beam=[...candidates.values()].sort((a,b)=>a.error-b.error).slice(0,12);
    if(best.error<.5)break;
  }
  const recipe=new Map();
  for(const i of best.parts)recipe.set(i,(recipe.get(i)||0)+1);
  return {counts:recipe,tooFar:best.error>22};
}
