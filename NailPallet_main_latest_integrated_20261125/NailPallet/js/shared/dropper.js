function openDropper(source,onUse) {
  const picker=$('#dropper');
  const img=$('#dropper-image');
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('2d',{willReadFrequently:true});
  if(/^https?:\/\//i.test(source)) img.crossOrigin='anonymous';
  else img.removeAttribute('crossorigin');
  img.src=source;
  return img.decode().then(()=>{
    canvas.width=img.naturalWidth;
    canvas.height=img.naturalHeight;
    context.drawImage(img,0,0);
    let proposal='', raw='';
    const use=$('#dropper-use');
    use.disabled=true;
    $('#dropper-value').textContent='画像の上で色を選択';
    const marker=$('#dropper-marker');
    marker.hidden=true;
    marker.dataset.x='.5';marker.dataset.y='.5';
    const sample=(x,y)=>{
      const left=Math.min(1,Math.max(0,x)),top=Math.min(1,Math.max(0,y));
      const rgb=context.getImageData(Math.min(canvas.width-1,Math.floor(left*canvas.width)),Math.min(canvas.height-1,Math.floor(top*canvas.height)),1,1).data;
      raw=hexColor([...rgb].slice(0,3));
      proposal=correctedColor(raw);
      const marker=$('#dropper-marker');
      marker.hidden=false;
      marker.style.cssText='left:'+left*100+'%;top:'+top*100+'%;background:'+proposal;
      marker.dataset.x=left;marker.dataset.y=top;
      $('#dropper-value').textContent=proposal.toUpperCase()+(proposal===raw?'':'（補正後）');
      use.disabled=false;
    };
    $('#dropper-area').onclick=event=>{
      const rect=img.getBoundingClientRect();
      sample((event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height);
    };
    $('#dropper-area').onkeydown=event=>{
      const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const delta=directions[event.key];
      if(!delta)return;
      event.preventDefault();
      const marker=$('#dropper-marker');
      sample(Number(marker.dataset.x||.5)+delta[0]/canvas.width,Number(marker.dataset.y||.5)+delta[1]/canvas.height);
    };
    use.onclick=async()=>{
      if(use.disabled || mutationBusy)return;
      use.disabled=true;
      try { await onUse(proposal,canvas,raw); picker.close(); }
      catch(error) { alert(error.message||'画像と色を保存できませんでした。'); }
      finally {use.disabled=false;}
    };
    picker.showModal();
    return new Promise(resolve=>picker.addEventListener('close',resolve,{once:true}));
  });
}
