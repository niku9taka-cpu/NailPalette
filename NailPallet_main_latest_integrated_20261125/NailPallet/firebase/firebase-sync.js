// Firebase は公式CDNのmodular SDKを利用。FirestoreにJSONを保存します。
// 保存先は /nailpalette-55535/{Firebase匿名認証uid} の1文書です。
// 既存の counts:[[index,個数],...] という入れ子配列を維持するためJSON文字列にしています。
const NailFirebase={
  ready:false,
  configured:false,
  document:null,
  saveDocument:null,
  timestamp:null,
  queue:Promise.resolve(),
  firebaseUser:null,
  setStatus(text,isError=false) {
    const element=document.getElementById('cloud-status');
    if(element) {element.textContent=text;element.dataset.error=isError?'true':'false';}
  },
  hasConfig() {
    const c=window.NAIL_CONFIG?.firebase||{};
    return ['apiKey','authDomain','projectId','appId'].every(k=>
      typeof c[k]==='string' && c[k].trim() && !/^x+$/i.test(c[k].trim()));
  },
  async init() {
    this.configured=this.hasConfig();
    if (!this.configured) {
      this.setStatus('ローカル試用モード（Firebase未設定）');
      return;
    }
    this.setStatus('Firebaseに接続中…');
    try {
      const base='https://www.gstatic.com/firebasejs/13.4.0/';
      const [appSDK,authSDK,dbSDK]=await Promise.all([
        import(base+'firebase-app.js'),
        import(base+'firebase-auth.js'),
        import(base+'firebase-firestore.js')
      ]);
      const firebaseApp=appSDK.initializeApp(window.NAIL_CONFIG.firebase);
      const auth=authSDK.getAuth(firebaseApp);
      // ログイン状態復元後に匿名サインイン。同一ブラウザでは原則同じuidを使用。
      const current=await new Promise((resolve,reject)=>{
        const unsubscribe=authSDK.onAuthStateChanged(auth,user=>{unsubscribe();resolve(user);},reject);
      });
      const user=current || (await authSDK.signInAnonymously(auth)).user;
      this.firebaseUser=user;
      const firestore=dbSDK.getFirestore(firebaseApp);
      const collectionName=window.NAIL_CONFIG.firestoreCollection||'nailpalette-55535';
      this.document=dbSDK.doc(firestore,collectionName,user.uid);
      this.saveDocument=dbSDK.setDoc;
      this.timestamp=dbSDK.serverTimestamp;
      const snapshot=await dbSDK.getDoc(this.document);
      if(snapshot.exists()) {
        const stateJson=snapshot.data().stateJson;
        if (typeof stateJson!=='string') throw new Error('Firestoreのデータ形式が想定と異なります。');
        const parsed=JSON.parse(stateJson);
        if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)) throw new Error('Firestoreのデータが不正です。');
        for (const key of ['gels','parts','recipes','diary','links']) {
          if(!Array.isArray(parsed[key])) throw new Error('Firestoreのデータに '+key+' がありません。');
        }
        data=parsed;
      } else if(localStorage.getItem('nail-atelier-v1')) {
        // 初回だけ旧localStorageデータをCloudinary経由で移行しFirestoreへ保存
        const migrated=await migrateInlineImagesIntoCloud(data);
        localStorage.setItem('nail-atelier-v1',JSON.stringify(data));
        await dbSDK.setDoc(this.document,{stateJson:JSON.stringify(data),schemaVersion:1,updatedAt:dbSDK.serverTimestamp()});
        if (migrated) console.info('旧写真をCloudinaryへ移行:',migrated);
      }
      this.ready=true;
      localStorage.setItem('nail-atelier-v1',JSON.stringify(data));
      if (data.mixCapture?.color) {
        target=data.mixCapture.color;
        referenceImage=data.mixCapture.photo||'';
        if (Array.isArray(data.mixCapture.counts)) counts=new Map(data.mixCapture.counts);
      }
      if (![...counts.keys()].every(i=>Number.isInteger(i) && i>=0 && i<data.gels.length)) counts=new Map();
      this.setStatus(cloudinaryConfigured()?'Firestore接続済み・画像はCloudinary':'Firestore接続済み・Cloudinary未設定（画像登録不可）');
    } catch(error) {
      this.ready=false;
      this.setStatus('Firebase接続失敗：'+(error.message||String(error)),true);
      console.error('Firebaseの初期化に失敗',error);
      // 接続失敗時、書き込みが成功したように見せないため以後の保存はエラーにする
    }
  },
  save(json) {
    if (!this.configured) return Promise.resolve();
    if (!this.ready) return Promise.reject(new Error('Firebaseに接続できていないためクラウド保存できません。設定と認証を確認してください。'));
    // 同時書き込み順序を維持する。ただし他端末との同時編集は同期・競合解決しない。
    this.queue=this.queue.catch(()=>{}).then(async()=>{
      await this.saveDocument(this.document,{stateJson:json,schemaVersion:1,updatedAt:this.timestamp()});
    });
    return this.queue.then(()=>{this.setStatus(cloudinaryConfigured()?'Firestoreに保存済み・画像はCloudinary':'Firestoreに保存済み・Cloudinary未設定（画像登録不可）');},error=>{
      this.setStatus('Firestore保存失敗：'+error.message,true);
      throw error;
    });
  }
};
