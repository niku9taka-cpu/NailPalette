// 起動前にクラウド初期化を行う。index.html は元のまま。
async function bootNailApp() {
  if(NailFirebase.hasConfig() || cloudinaryConfigured()) {
    const status=document.createElement('p');
    status.id='cloud-status';status.setAttribute('role','status');
    status.className='muted';status.textContent='準備中…';
    $('header').after(status);
  }
  await NailFirebase.init();
  if(!NailFirebase.configured && cloudinaryConfigured()) NailFirebase.setStatus('Cloudinary設定済み・データはローカル保存');
  $('#main').addEventListener('click',event=>{
    const control=event.target.closest('[data-action]');
    if(control&&!mutationBusy)actions[control.dataset.action]?.(Number(control.dataset.index),control.dataset.value,control);
  });
  $('#main').addEventListener('input',event=>{
    if(event.target.id==='tag-search'){
      search=event.target.value;
      $('#collection-results').innerHTML=collectionResults();
    }
  });
  $('#close').onclick=()=>{if(!mutationBusy)dialog.close();};
  for(const modal of document.querySelectorAll('dialog')) modal.addEventListener('cancel',event=>{if(mutationBusy)event.preventDefault();});
  window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
  render();
}
bootNailApp().catch(error=>{console.error(error);NailFirebase.setStatus('起動エラー：'+error.message,true);});
