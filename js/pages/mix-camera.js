async function applyExtractedMix(color,canvas) {
  if(mutationBusy)return;
  mutationBusy=true;
  const previous={target,referenceImage,counts,mixTooFar,capture:data.mixCapture};
  try {
  const thumbnail=document.createElement('canvas');
  const scale=Math.min(1,360/Math.max(canvas.width,canvas.height));
  thumbnail.width=Math.max(1,Math.round(canvas.width*scale));
  thumbnail.height=Math.max(1,Math.round(canvas.height*scale));
  thumbnail.getContext('2d').drawImage(canvas,0,0,thumbnail.width,thumbnail.height);
  referenceImage=thumbnail.toDataURL('image/webp',.85);
  target=color;
  const suggested=suggestMix(target,data.gels);
  counts=suggested.counts;
  mixTooFar=suggested.tooFar;
  if (NailFirebase.configured || cloudinaryConfigured()) {
    data.mixCapture={color:target,photo:referenceImage,counts:[...counts],tooFar:mixTooFar};
    await persist();
    referenceImage=data.mixCapture.photo;
  }
  render();
  } catch(error) {
    ({target,referenceImage,counts,mixTooFar}=previous);
    if(previous.capture===undefined)delete data.mixCapture;else data.mixCapture=previous.capture;
    throw error;
  } finally {mutationBusy=false;}
}
