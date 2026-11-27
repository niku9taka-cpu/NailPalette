async function imageData(file) {
  if (!file?.size) return '';
  const bitmap=await createImageBitmap(file);
  try {
    const canvas=document.createElement('canvas');
    const factor=Math.min(1,880/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*factor));
    canvas.height=Math.max(1,Math.round(bitmap.height*factor));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/webp',.84);
  }finally {bitmap.close();}
}
function pickImage(callback, original=false) {
  const picker=document.createElement('input');
  picker.type='file';picker.accept='image/*';
  picker.onchange=async()=>{
    const file=picker.files[0];
    if(!file)return;
    const url=original?URL.createObjectURL(file):'';
    try { await callback(url||await imageData(file)); }
    catch { alert('画像を読み込めませんでした。'); }
    finally { if(url)URL.revokeObjectURL(url); }
  };
  picker.click();
}
