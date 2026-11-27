# Cloudinary専用フォルダ

- `config.js`: Cloud name と Unsigned Upload Preset 名の設定（xxxxxxxx を置き換える）
- `cloudinary-upload.js`: 共通画像圧縮・直接アップロード・旧データURLの移行・表示専用URL生成
- `test.html`, `test.js`: Cloudinaryのみの接続テスト。アプリ本体からは読み込まない。

## 設定
Cloudinary Console の Cloud name と、Settings > Upload > Upload presets で作成した Unsigned のプリセット名を config.js に記入してください。API Key・API Secret は不要です。

## 本体との連携
既存の `uploadCloudinaryImage(file)` は `{url, publicId}` を返します。`js/shared/images.js` の `imageData()` はそのURLを受け取ります。Firestoreへの登録は引き続き `persist()` から行います。旧画像の移行関数と設定確認関数も従来どおりです。

本体の画像保存処理は、従来どおり最大辺1200px、WebPに圧縮してアップロードします。テスト画面のみ、提示された `f_auto,q_auto,w_600,h_600,c_fill,g_auto` 付きURLで表示します。本体の表示と保存URLは変えません。

Live Serverから `cloudinary/test.html` を開き、画像をアップロードしてください。実画像が保存されますが、Firestoreには登録されません。Unsigned Uploadは公開プリセット名で第三者も利用できる可能性があるため、許可形式等を制限し、公開運用では認証付き署名アップロードを検討してください。画像URLは通常公開です。
