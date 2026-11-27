// 認証専用。FirestoreのデータはUIDで分離する。Cookieの独自管理は行わない。
const NailAuth = {
  auth:null, sdk:null, busy:false, watch:null,
  async init(app,sdk) {
    this.sdk=sdk;
    this.auth=sdk.getAuth(app);
    await this.auth.authStateReady();
    await sdk.setPersistence(this.auth,sdk.browserLocalPersistence);
    return this.auth.currentUser;
  },
  async guest() {
    if(this.auth.currentUser) throw new Error('すでにログインしています。');
    return this.sdk.signInAnonymously(this.auth);
  },
  async google(link=false) {
    const provider=new this.sdk.GoogleAuthProvider();
    provider.setCustomParameters({prompt:'select_account'});
    if(link) {
      const user=this.auth.currentUser;
      if(!user?.isAnonymous) throw new Error('ゲスト利用中のみ連携できます。');
      const result=await this.sdk.linkWithPopup(user,provider);
      if(result.user.uid!==user.uid) throw new Error('UIDが一致しません。');
      return result;
    }
    if(this.auth.currentUser) throw new Error('すでにログインしています。');
    return this.sdk.signInWithPopup(this.auth,provider);
  },
  async logout() { await this.sdk.signOut(this.auth); },
  monitor(expectedUid) {
    this.watch?.();
    this.watch=this.sdk.onAuthStateChanged(this.auth,user=>{
      if((user?.uid||null)!==expectedUid) {
        // 別タブでアカウントが変わった場合も古い画面・保存先を無効化。
        NailFirebase.ready=false;
        document.body.classList.remove('nail-app-ready');
        if(!this.busy) location.reload();
      }
    });
  },
  message(error) {
    const messages={
      'auth/popup-closed-by-user':'ログインがキャンセルされました。',
      'auth/cancelled-popup-request':'ログインがキャンセルされました。',
      'auth/popup-blocked':'ポップアップがブロックされました。許可して再試行してください。',
      'auth/unauthorized-domain':'Firebaseの承認済みドメインに現在のホスト名を追加してください。',
      'auth/operation-not-allowed':'Firebase Consoleで対象のログイン方法を有効にしてください。',
      'auth/credential-already-in-use':'このGoogleアカウントは登録済みです。ゲストのデータはそのまま保持しています。自動統合は行いません。',
      'auth/account-exists-with-different-credential':'すでに別の認証方法で登録されています。ゲストデータは自動統合しません。',
      'auth/network-request-failed':'通信に失敗しました。ネットワークを確認してください。'
    };
    return messages[error.code]||error.message||'認証に失敗しました。';
  }
};
