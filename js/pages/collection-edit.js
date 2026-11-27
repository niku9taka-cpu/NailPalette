function editItem(index,collection=tab) {
  const item=data[collection][index]||{};
  const isGel=collection==='gels';
  const kind=isGel?'ジェル':'パーツ';
  let editedPhoto='', extraction=null;
  const picture=`<div class="item-photo-field">
    <img id="item-photo-preview" alt="登録する写真" ${item.photo?`src="${escape(item.photo)}"`:'hidden'}>
    <input id="item-photo-file" name="photo" type="file" accept="image/*" hidden>
    <div class="item-photo-actions">
      <button id="item-photo-select" type="button" class="secondary">${item.photo?'写真を変更':'写真を選ぶ'}</button>
      <button id="item-photo-crop" type="button" class="secondary" ${item.photo?'':'hidden'}>写真を切り取る</button>
      ${isGel?`<button id="item-photo-dropper" type="button" class="secondary" ${item.photo?'':'disabled'}>スポイトで色を抽出</button>`:''}
    </div>
  </div>`;
  form(kind+(item.name?'を編集':'を追加'),input('名前','text','name',item.name,'required maxlength="45"')+
    picture+(isGel?input('色見本','color','color',item.color||'#b97990'):'')+tagField(item)+memoField(item),
    async values=>{
      const image=editedPhoto||await imageData(values.get('photo'))||item.photo;
      if(!image)throw new Error('写真を選んでください。');
      const entry={name:values.get('name'),photo:image,
        tags:editedTags(item,values.get('tags')),memo:values.get('memo'),favorite:Boolean(item.favorite)};
      if(isGel){
        entry.color=values.get('color');
        recordColorAdjustment(extraction,entry.color);
      }
      if(index>=0)data[collection][index]=entry;else data[collection].push(entry);
    }, index>=0?()=>confirmDelete(collection,index):undefined);

  const file=$('#item-photo-file');
  const preview=$('#item-photo-preview');
  const select=$('#item-photo-select');
  const dropper=$('#item-photo-dropper');
  const crop=$('#item-photo-crop');
  let photoUrl='';
  select.onclick=()=>file.click();
  file.onchange=()=>{
    if(photoUrl)URL.revokeObjectURL(photoUrl);
    photoUrl=file.files[0]?URL.createObjectURL(file.files[0]):'';
    editedPhoto='';extraction=null;
    const source=photoUrl||item.photo;
    preview.hidden=!source;
    if(source)preview.src=source;else preview.removeAttribute('src');
    select.textContent=source?'写真を変更':'写真を選ぶ';
    crop.hidden=!source;
    if(dropper)dropper.disabled=!source;
  };
  crop.onclick=async()=>{
    const source=photoUrl||item.photo;
    try {
      await openPhotoCrop(source,Boolean(editedPhoto),image=>{
        editedPhoto=image;
        preview.src=editedPhoto||source;
      });
    }catch {alert('写真を開けませんでした。');}
  };
  if(dropper){
    dropper.onclick=async()=>{
      const color=$('#fields input[name="color"]');
      try {await openDropper(editedPhoto||photoUrl||item.photo,(value,_,raw)=>{color.value=value;extraction={raw,shown:value};});}
      catch {alert('画像を読み込めませんでした。');}
    };
  }
  dialog.addEventListener('close',()=>{if(photoUrl)URL.revokeObjectURL(photoUrl);},{once:true});
}
