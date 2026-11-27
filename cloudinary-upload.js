// 画像アップロード担当（全画面共通）。Cloudinary API Secret は使用しません。
function isFilledConfig(value) {
  return typeof value === 'string' && value.trim() && !/^x+$/i.test(value.trim());
}
function cloudinaryConfigured() {
  const c=window.NAIL_CONFIG?.cloudinary||{};
  return Boolean(isFilledConfig(c.cloudName)&&isFilledConfig(c.uploadPreset));
}
async function prepareCloudImage(file) {
  if (!file?.size) throw new Error('画像を選択してください。');
  const types=['image/jpeg','image/png','image/webp'];
  if (!types.includes(file.type)) throw new Error('画像形式はJPG、PNG、WebPのいずれかにしてください。');
  if (file.size>12*1024*1024) throw new Error('元画像は12MB以下にしてください。');
  const bitmap=await createImageBitmap(file);
  try {
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(v=>v?resolve(v):reject(new Error('画像を圧縮できませんでした。')),'image/webp',0.85));
    return blob;
  } finally { bitmap.close(); }
}
async function uploadCloudinaryImage(file) {
  if (!cloudinaryConfigured()) throw new Error('cloudinary/config.js のCloudinary設定が未入力です。');
  const blob=await prepareCloudImage(file);
  const {cloudName,uploadPreset}=window.NAIL_CONFIG.cloudinary;
  const body=new FormData();
  body.append('file',blob,'nail-image.webp');
  body.append('upload_preset',uploadPreset);
  let response;
  try {
    response=await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,{
      method:'POST',body
    });
  } catch(error) { throw new Error('Cloudinaryへの通信に失敗しました。ネットワークを確認してください。'); }
  const result=await response.json().catch(()=>({}));
  if (!response.ok || !result.secure_url) {
    throw new Error('Cloudinaryの保存に失敗：'+(result.error?.message||`HTTP ${response.status}`));
  }
  return {url:result.secure_url,publicId:result.public_id};
}

// 旧localStorageに残っているdata:image/…も、Firebase初回保存前にCloudinaryへ移します。
async function migrateInlineImagesIntoCloud(state) {
  const photos=[];
  for (const key of ['gels','parts','diary']) {
    for (const item of (state[key]||[])) {
      if (typeof item.photo==='string' && item.photo.startsWith('data:image/')) photos.push(item);
    }
  }
  if (state.mixCapture && typeof state.mixCapture.photo==='string' && state.mixCapture.photo.startsWith('data:image/')) photos.push(state.mixCapture);
  if (!photos.length) return 0;
  if (!cloudinaryConfigured()) throw new Error('以前の画像データを移行するためCloudinary設定が必要です。');
  for (const item of photos) {
    const response=await fetch(item.photo);
    const blob=await response.blob();
    const file=new File([blob],'old-image.webp',{type:blob.type||'image/webp'});
    const saved=await uploadCloudinaryImage(file);
    item.photo=saved.url;
  }
  return photos.length;
}

// 表示専用URL。元画像URLは保存用として維持する。
// ユーザー提供のサンプルと同じ600×600の切り抜き・自動最適化。
function optimizedCloudinaryUrl(url) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'res.cloudinary.com' || !parsed.pathname.includes('/image/upload/')) {
    throw new Error('Cloudinaryの画像URLではありません。');
  }
  return url.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_600,h_600,c_fill,g_auto/');
}
