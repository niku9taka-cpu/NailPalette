function confirmDelete(kind,index) {
  const item=data[kind][index];
  if(!item)return;
  const modal=$('#delete-confirmation');
  const note=['gels','parts','recipes'].includes(kind)
    ? ' 日記や配合レシピで使われている場合は、そこからも外れます。' : '';
  $('#delete-summary').textContent=`「${item.name}」を削除しますか？${note}`;
  $('#delete-error').hidden=true;
  $('#delete-apply').onclick=async()=>{
    if(mutationBusy)return;
    mutationBusy=true;
    const buttons=[...modal.querySelectorAll('button')];
    buttons.forEach(b=>b.disabled=true);
    try {
      if(!await deleteEntry(kind,index)){
        $('#delete-error').hidden=false;
        return;
      }
      modal.close();
      if(dialog.open)dialog.close();
      if(kind==='recipes'&&location.hash==='#mix')location.hash='journal';
      render();
    } finally {buttons.forEach(b=>b.disabled=false);mutationBusy=false;}
  };
  modal.showModal();
}
async function deleteEntry(kind,index) {
  const item=data[kind][index];
  const previous=structuredClone(data);
  const shift=i=>i>index?i-1:i;
  const shiftList=list=>list.filter(i=>i!==index).map(shift);
  const shiftPairs=list=>list.filter(([i])=>i!==index).map(([i,n])=>[shift(i),n]);
  data[kind].splice(index,1);
  if(kind==='gels'){
    for(const recipe of data.recipes){
      recipe.counts=shiftPairs(recipe.counts);
      recipe.ratio=recipe.counts.map(([,n])=>n).join(' : ');
    }
    for(const diary of data.diary){
      if(diary.used)diary.used.gels=shiftPairs(diary.used.gels);
      if(diary.colors)diary.colors=shiftList(diary.colors);
    }
  }
  if(kind==='parts'||kind==='recipes'){
    for(const diary of data.diary){
      if(diary.used)diary.used[kind]=shiftList(diary.used[kind]);
    }
  }
  if(kind==='gels' && data.mixCapture?.counts) data.mixCapture.counts=shiftPairs(data.mixCapture.counts);
  try {await persist();}
  catch {data=previous;return false;}
  if(kind==='gels')counts=new Map(shiftPairs([...counts]));
  if(kind==='recipes'&&editing>=0)editing=editing===index?-1:shift(editing);
  if(selection===item)selection=null;
  return true;
}
