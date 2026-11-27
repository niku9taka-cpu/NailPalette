# Firebase専用フォルダ

1. Firebase Consoleで既存プロジェクトを開く。WebアプリのSDK設定を `config.js` の xxxxxxxx に入力。
2. Authentication のログイン方法で匿名認証を有効にする。Firestore Databaseを作成（既存DBはそのまま使用）。
3. 新規プロジェクトの場合のみ `firestore.rules` をルール欄へ貼り付けて公開する。既存プロジェクトは `firestore_rules_追加用.txt` のmatch節を既存ルールに統合し、アクセス範囲を確認する。
4. プロジェクト全体の index.html を Live Serverで起動し、画面の接続状態を確認する。
5. レシピの登録等を行い、Firestoreの `nailpalette-55535/{uid}` の `stateJson` と `updatedAt` が更新されることを確認。再読み込みして復元も確認する。

各画面の書き込みは既存の `await persist()` を使う。読み込みは起動時の `NailFirebase.init()` が担当。画像保存は従来どおりCloudinary。
未設定時はローカル試用モード。設定済みで接続に失敗した場合、クラウド保存はエラーとなる。
匿名認証のため別ブラウザ・端末では原則UIDが異なりデータは共有されない。保存形式は従来のstateJson一文書方式で、共同編集やデータモデルの変更は今回の対象外。
このフォルダだけでアプリは起動しない。前回結合版の共通処理、index.htmlと併用する。

公式: https://firebase.google.com/docs/web/setup?hl=ja
