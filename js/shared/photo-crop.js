async function openPhotoCrop(source,hasCrop,onUse) {
  const image=new Image();
  if(/^https?:\/\//i.test(source)) image.crossOrigin='anonymous';
  image.src=source;
  await image.decode();
  const modal=$('#photo-crop'), preview=$('#crop-preview'), zoom=$('#crop-zoom');
  const context=preview.getContext('2d');
  const width=image.naturalWidth,height=image.naturalHeight;
  const base=Math.min(width,height);
  let x=width/2,y=height/2,drag=null;
  zoom.value='1';
  function draw() {
    const side=base/Number(zoom.value);
    const half=side/2;
    x=Math.min(width-half,Math.max(half,x));
    y=Math.min(height-half,Math.max(half,y));
    context.clearRect(0,0,preview.width,preview.height);
    context.drawImage(image,x-half,y-half,side,side,0,0,preview.width,preview.height);
    return side;
  }
  zoom.oninput=draw;
  preview.onpointerdown=event=>{
    if(!event.isPrimary||event.button!==0)return;
    preview.setPointerCapture(event.pointerId);
    drag={x:event.clientX,y:event.clientY};
  };
  preview.onpointermove=event=>{
    if(!drag||!event.isPrimary)return;
    const scale=base/Number(zoom.value)/preview.getBoundingClientRect().width;
    x-=(event.clientX-drag.x)*scale;
    y-=(event.clientY-drag.y)*scale;
    drag={x:event.clientX,y:event.clientY};
    draw();
  };
  preview.onpointerup=preview.onpointercancel=()=>{drag=null;};
  preview.onkeydown=event=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(!delta)return;
    event.preventDefault();
    const step=base/Number(zoom.value)*.04;
    x+=delta[0]*step;y+=delta[1]*step;
    draw();
  };
  const reset=$('#crop-reset');
  reset.hidden=!hasCrop;
  reset.onclick=()=>{onUse('');modal.close();};
  $('#crop-apply').onclick=()=>{
    const side=draw();
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=Math.max(1,Math.min(880,Math.round(side)));
    canvas.getContext('2d').drawImage(image,x-side/2,y-side/2,side,side,0,0,canvas.width,canvas.height);
    onUse(canvas.toDataURL('image/webp',.88));
    modal.close();
  };
  draw();
  modal.showModal();
}
