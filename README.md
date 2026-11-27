# NailPallet メイン開発版・クラウド結合版（2026-11-25）

今回共有されたメイン開発版の分割済みコードを土台に、Firebase・Cloudinaryを結合。index.html は原本 index(5).html と同一。app.js の順次ロードに専用フォルダの4ファイルを追加したので、index.html の追記は不要。CSSと画像6枚は変更なし。旧版コードによる上書きはしない。

## XAMPPで起動
1. 現在のプロジェクトとデータをバックアップする。Firestoreに既に文書があれば、起動時にはその文書を優先するため、メイン版のlocalStorageの変更と自動マージは行わない。ブラウザのlocalStorageは同じオリジン（localhostの同じポート等）で共有されるため別フォルダでの試用でも注意する。
2. ZIP内の NailPallet フォルダを C:/xampp/htdocs/ に置く。既存環境を上書きする前に確認すること。
3. 設定済みの自分の firebase/config.js と cloudinary/config.js の値を対応するファイルにコピーする。ダミー xxxxxxxx を置き換える。CloudinaryのAPI Secretは不要で、フロントエンドに書かない。Firebaseは既存の匿名認証、Firestoreルールを使用する。ルールの全体上書きはしない。
4. XAMPPのApacheを起動し http://localhost/NailPallet/index.html を開く。Ctrl+F5 で再読み込み。MySQL不要。
5. 接続表示を確認し、画像付きジェル・パーツ・ネイル日記を登録。Cloudinary Media LibraryとFirestoreの nailpalette-55535/{uid} の stateJson、再読み込み後の表示を確認する。

## フォルダと変更内容
- firebase/: 設定、認証、Firestore通信。既存のstateJson一文書方式を継承。初回移行は保存成功後にローカルキャッシュを更新。匿名UID単位のため複数端末間の共有は別設計が必要。
- cloudinary/: 設定、アップロード、旧data URL移行。メイン版の画像縮小・切り取りを維持。保存時に画像本体をCloudinaryへアップロードし、URLをFirestoreに格納する。単体テストは cloudinary/test.html。
- app.js: 既存のファイル順序を維持し、クラウド関連4ファイルを追加ロード。
- js/shared/core.js: persist() を非同期化。画像をアップロードしてFirestoreの書き込み成功後にlocalStorageを更新。設定なしでは従来のローカル保存。
- js/shared/forms.js, actions.js, delete.js: 保存完了まで待機。失敗時にデータを戻し、登録の重複を抑止。
- js/shared/dropper.js, photo-crop.js: Cloudinary画像のCanvas読み取りに必要なCORS属性と色抽出の非同期処理を追加。
- js/pages/mix-camera.js: 確定した抽出画像・色・配合候補を保存。未設定のローカル試用では従来どおり一時利用。
- js/main.js: 起動時にFirebaseを初期化し、設定済みの場合は接続状態を表示。
- 画面描画、CSS、元の色補正計算、切り取り計算、画像縮小処理は維持。メイン版にないホーム専用レシピ詳細は今回追加していない（別工程）。
- 分割対応表_結合前.json は分割時点の元コード対応表であり、結合後の行番号とは一致しない。

## 注意事項
Firestore保存失敗後のアプリデータは戻すが、先にCloudinaryへのアップロードが成功した場合は未参照画像が残ることがある。削除機能はFirestoreの登録情報の削除であり、Cloudinaryの実画像を削除しない。実画像削除や未参照画像の自動回収は別途認証済みのバックエンドが必要。Unsigned presetは第三者によるアップロードリスクがあり、通常の画像URLは公開。学内試用向けで、本番公開には認証・署名・アクセス制御を追加する。Firestoreは一文書方式（サイズ上限・同時編集制約あり）。別端末のデータの自動マージ・共有は未実装。

## 検証
Node構文チェック、読み込み順・参照ファイル存在確認、原本index/CSSの一致、ZIP整合性。Chromiumへの直接読み込みで5画面、切り取り画像アップロード・保存、お気に入り、保存失敗ロールバック、再試行の重複防止、削除失敗と成功、色抽出画像保存を模擬通信で確認。実行時エラーなし。HTTPナビゲーションは検証環境で制限されたため、XAMPP経由の実ロード、Firebase SDKの実認証・読み込み、実クラウド通信、Cloudinary画像のCORS実通信、スマホ実機のカメラは未検証。
