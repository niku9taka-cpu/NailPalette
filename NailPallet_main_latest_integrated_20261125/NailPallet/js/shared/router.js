const views={home,collection,mix,preview,journal};
let usedItemsObserver;
function setupUsedItemsScroll() {
  const rail=$('.used-items');
  if(!rail)return;
  const controls=$('.palette-controls');
  const [previous,next]=controls.querySelectorAll('button');
  const sync=()=>{
    const end=rail.scrollWidth-rail.clientWidth;
    controls.hidden=end<=1;
    previous.disabled=rail.scrollLeft<=1;
    next.disabled=rail.scrollLeft>=end-1;
  };
  rail.addEventListener('scroll',sync);
  usedItemsObserver=new ResizeObserver(sync);
  usedItemsObserver.observe(rail);
  sync();
}
function render() {
  usedItemsObserver?.disconnect();
  const hash=location.hash.slice(1);
  const page=Object.hasOwn(views,hash)?hash:'home';
  $('nav').innerHTML=Object.entries(pages).map(([key,[label]])=>`<a href="#${key}" ${key===page?'aria-current="page"':''}>${icon(key)}<span>${label}</span></a>`).join('');
  $('#main').innerHTML=views[page]();
  const camera=$('[data-action="extract"]');
  if(camera)camera.classList.add('camera');
  if(page==='preview' && hand) setupNails();
  if(page==='home')setupUsedItemsScroll();
}
