// 既存5画面のナビゲーションは変えず、ヘッダー直下にアカウント操作を配置。
function setupAccountBar(){
  const user=NailFirebase.firebaseUser;
  const bar=document.createElement('section');bar.className='account-bar';bar.setAttribute('aria-label','アカウント');
  bar.innerHTML=`<span class="account-label"></span><div class="account-buttons"><button id="account-link" class="secondary" type="button" ${user.isAnonymous?'':'hidden'}>Googleアカウントと連携</button><button id="account-logout" class="secondary" type="button">ログアウト</button></div><p class="auth-message" id="account-message" role="status" aria-live="polite"></p>`;
  bar.querySelector('.account-label').textContent=user.isAnonymous?'ゲスト利用中':`Googleログイン中 · ${user.displayName||user.email||'アカウント'}`;
  $('header').after(bar);
  const link=$('#account-link'),logout=$('#account-logout'),message=$('#account-message');
  function allowed(){
    if(mutationBusy||nailAiBusy||document.querySelector('dialog[open]')){message.textContent='操作が完了してからお試しください。';return false;}
    return true;
  }
  link.onclick=()=>{if(allowed())runAuthAction(()=>NailAuth.google(true),message,[link,logout]);};
  logout.onclick=()=>{if(allowed())runAuthAction(()=>NailAuth.logout(),message,[link,logout],true);};
}
