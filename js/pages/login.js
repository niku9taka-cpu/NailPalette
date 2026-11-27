// ログイン画面。ゲストもFirebase匿名認証を使用する。
const googleMark=`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4.1 6v5.1h6.6c3.9-3.6 6.1-8.7 6.1-14.8z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.7l-6.6-5.1c-1.8 1.2-4.2 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.6 27.8a12 12 0 0 1 0-7.6v-5.3H5.8a20 20 0 0 0 0 18.2z"/><path fill="#EA4335" d="M24 11.8c3 0 5.7 1 7.8 3l5.8-5.8A19 19 0 0 0 24 4 20 20 0 0 0 5.8 14.9l6.8 5.3A12 12 0 0 1 24 11.8z"/></svg>`;
function showLogin(error=null) {
  document.body.classList.remove('nail-app-ready');
  $('#auth-screen')?.remove();
  const section=document.createElement('section');
  section.id='auth-screen';section.className='auth-screen';section.setAttribute('aria-labelledby','auth-heading');
  section.innerHTML=`<div class="auth-card"><div class="brand auth-brand"><span class="logo">✧</span>NailPallet<span class="period">.</span></div><p class="edition">MY NAIL JOURNAL</p><hr><h1 id="auth-heading">ログイン</h1><p class="auth-lead">あなたのネイルを、いつでも、どこでも。</p><button id="auth-google" class="auth-google" type="button">${googleMark}<span>Googleでログイン</span></button><button id="auth-guest" class="auth-guest" type="button">ログインせずに利用する</button><p class="auth-note">ゲストでも保存できます。Googleアカウントと連携すると別の端末からも利用できます。</p><p id="auth-message" role="status" aria-live="polite" class="auth-message"></p><button id="auth-retry" type="button" class="secondary" hidden>再読み込み</button></div>`;
  document.body.appendChild(section);
  const google=$('#auth-google'),guest=$('#auth-guest'),message=$('#auth-message'),retry=$('#auth-retry');
  if(error){
    google.disabled=guest.disabled=true;
    message.textContent=NailAuth.message(error);
    retry.hidden=false;retry.onclick=()=>location.reload();
    // 認証済みだがデータ取得に失敗した場合も安全にログアウトできる。
    if(NailAuth.auth?.currentUser){
      const signout=document.createElement('button');signout.type='button';signout.className='auth-guest';signout.textContent='ログアウト';
      signout.onclick=()=>runAuthAction(()=>NailAuth.logout(),message,[signout,retry],true);
      retry.after(signout);
    }
    return;
  }
  google.onclick=()=>runAuthAction(()=>NailAuth.google(),message,[google,guest]);
  guest.onclick=()=>runAuthAction(()=>NailAuth.guest(),message,[google,guest]);
}
async function runAuthAction(action,message,buttons,leaving=false){
  if(NailAuth.busy||mutationBusy)return;
  if(leaving&&NailAuth.auth?.currentUser?.isAnonymous&&!confirm('ゲストをログアウトすると、同じデータへ戻れない場合があります。ログアウトしますか？'))return;
  NailAuth.busy=true;buttons.forEach(b=>b.disabled=true);message.textContent='処理中…';
  try {
    await action();
    NailFirebase.ready=false;
    document.body.classList.remove('nail-app-ready');
    location.reload();
  } catch(error){
    message.textContent=NailAuth.message(error);
    buttons.forEach(b=>b.disabled=false);NailAuth.busy=false;
    if((NailAuth.auth?.currentUser?.uid||null)!==(NailFirebase.firebaseUser?.uid||null))location.reload();
  }
}
