const dialog=$('#dialog');
const input=(label,type,name,value='',attrs='')=>`<label>${label}<input type="${type}" name="${name}" ${type==='file'?'accept="image/*"':`value="${escape(value)}"`} ${attrs}></label>`;
const memoField = item => `<label>メモ<textarea name="memo" rows="3" maxlength="600">${escape(item?.memo)}</textarea></label>`;
const tagField = item => input('タグ（スペースまたは読点で区切る）','text','tags',(item?.tags||[]).join('、'));
function form(title,fields,save,remove) {
  $('#dialog-title').textContent=title;
  $('#fields').innerHTML=fields+'<p id="form-error" class="muted" role="alert" hidden></p>';
  if(remove){
    $('#fields').insertAdjacentHTML('beforeend','<button type="button" id="remove-entry" class="delete-entry">削除する</button>');
    $('#remove-entry').onclick=()=>{if(!mutationBusy)remove();};
  }
  $('#form').onsubmit=async event=>{
    event.preventDefault();
    if (mutationBusy) return;
    mutationBusy=true;
    const submit=event.currentTarget.querySelector('[type=submit]');
    submit.disabled=true;
    const previous=structuredClone(data), previousEditing=editing;
    try { await save(new FormData(event.currentTarget)); await persist(); dialog.close(); render(); }
    catch(error) {data=previous;editing=previousEditing;const msg=$('#form-error');msg.hidden=false;msg.textContent=error.message||'保存できませんでした。';}
    finally {submit.disabled=false;mutationBusy=false;}
  };
  dialog.showModal();
}
