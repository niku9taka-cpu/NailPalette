// Cloudinary単体の接続確認。NailPallet本体からは読み込まない。
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const statusText = document.getElementById('status');
const previewDiv = document.getElementById('preview');

uploadBtn.addEventListener('click', async () => {
  const file = fileInput.files[0];
  if (!file) { statusText.textContent = '画像を選択してください。'; return; }
  uploadBtn.disabled = true;
  statusText.textContent = 'アップロード中…';
  previewDiv.replaceChildren();
  try {
    const result = await uploadCloudinaryImage(file);
    const id = document.createElement('p');
    id.textContent = 'Public ID: ' + result.publicId;
    const original = document.createElement('p');
    original.append('元画像URL: ');
    const link = document.createElement('a');
    link.href = result.url;
    link.textContent = result.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    original.append(link);
    const img = document.createElement('img');
    img.src = optimizedCloudinaryUrl(result.url);
    img.alt = 'アップロード画像（最適化表示）';
    previewDiv.append(id, original, img);
    statusText.textContent = 'アップロード完了！';
  } catch (error) {
    console.error(error);
    statusText.textContent = error.message || 'アップロードに失敗しました。';
  } finally {
    uploadBtn.disabled = false;
  }
});
