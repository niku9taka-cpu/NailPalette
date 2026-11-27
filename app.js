// 部屋分け用の読み込み専用ファイル。各機能の実装は js/ 内にあります。
// 元の index.html を変更せず、元の順序で classic script を実行します。
(() => {
  const entry = new URL(document.currentScript.src);
  const base = new URL('.', entry);
  const files = [
    "cloudinary/config.js",
    "firebase/config.js",
    "cloudinary/cloudinary-upload.js",
    "js/shared/core.js",
    "firebase/firebase-sync.js",
    "js/shared/colors.js",
    "js/pages/home.js",
    "js/pages/collection.js",
    "js/pages/mix.js",
    "js/pages/preview.js",
    "js/pages/journal.js",
    "js/shared/router.js",
    "js/shared/forms.js",
    "js/shared/images.js",
    "js/pages/mix-suggestion.js",
    "js/shared/dropper.js",
    "js/pages/mix-camera.js",
    "js/pages/preview-nails.js",
    "js/shared/photo-crop.js",
    "js/pages/collection-edit.js",
    "js/shared/diary-usage.js",
    "js/pages/journal-edit.js",
    "js/shared/delete.js",
    "js/shared/actions.js",
    "js/pages/mix-refresh.js",
    "js/main.js"
];
  const load = path => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const url = new URL(path, base);
    url.search = entry.search;
    script.src = url.href;
    script.async = false;
    script.onload = resolve;
    script.onerror = () => reject(new Error('読み込み失敗: ' + path));
    document.head.appendChild(script);
  });
  (async () => {
    for (const path of files) await load(path);
  })().catch(error => {
    console.error(error);
    const main = document.getElementById('main');
    if (main) main.textContent = error.message;
  });
})();
