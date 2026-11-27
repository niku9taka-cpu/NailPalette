function setupNails() {
  const canvas=$('#nail-canvas'),ctx=canvas.getContext('2d');
  const img=canvas.previousElementSibling;
  let start=null,end=null;
  function paint() {
    if(!img.naturalWidth)return;
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    const w=canvas.width,h=canvas.height;
    function ellipse(a,b) {
      ctx.beginPath();
      ctx.ellipse((a.x+b.x)*w/2,(a.y+b.y)*h/2,Math.abs(a.x-b.x)*w/2,Math.abs(a.y-b.y)*h/2,0,0,Math.PI*2);
    }
    for(const [a,b] of nailMarks){
      ellipse(a,b);
      if(selection){
        ctx.fillStyle=colorValue(selection.color);
        ctx.fill();
      } else {
        ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
      }
    }
    if(start&&end){
      ellipse(start,end);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
    }
  }
  const point=event=>{
    const rect=canvas.getBoundingClientRect();
    return {x:Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)),y:Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height))};
  };
  canvas.onpointerdown=event=>{
    if(!event.isPrimary || event.button!==0)return;
    canvas.setPointerCapture(event.pointerId);start=point(event);end=start;paint();
  };
  canvas.onpointermove=event=>{if(start&&event.isPrimary){end=point(event);paint();}};
  canvas.onpointerup=event=>{
    if(!start||!event.isPrimary)return;
    end=point(event);
    if(Math.abs(start.x-end.x)>.004&&Math.abs(start.y-end.y)>.004)nailMarks.push([start,end]);
    start=end=null;paint();
  };
  canvas.onpointercancel=()=>{start=end=null;paint();};
  if(img.complete)paint();else img.onload=paint;
}
