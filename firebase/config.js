// ★ Firebase 専用：Firebase Console > プロジェクト設定 > マイアプリ > SDK の設定と構成
// firebaseConfig の値を xxxxxxxx に貼り付けてください。
// Web API Key は公開設定値です。サービスアカウントの秘密鍵は記述しないでください。
window.NAIL_CONFIG = window.NAIL_CONFIG || {};
window.NAIL_CONFIG.firebase = {
  apiKey: "AIzaSyC8mMJoFw-lywAb1zEIP_2JMufwu6LrK50",            // ★ apiKey
  authDomain: "nailpalette-55535.firebaseapp.com",        // ★ authDomain
  projectId: "nailpalette-55535", // 既存プロジェクトID（Consoleで確認）
  appId: "1:32042757083:web:f7ea3eded2fd129c2c55fe",             // ★ appId
  messagingSenderId: "G-5NKF9HBSBP"  // ★ messagingSenderId（使用しない場合は省略可）
};
// コレクション名：先頭の / は付けない。変更時は Security Rules と揃える。
window.NAIL_CONFIG.firestoreCollection = "nailpalette-55535";
