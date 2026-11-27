function editDiary(index) {
  const item=data.diary[index]||{};
  const used=diaryUsage(item);
  const groups=[['gels','手持ちジェル'],['recipes','作ったレシピ'],['parts','パーツ']];
  const choices=groups.map(([kind,label])=>`<fieldset><legend>${label}</legend><div class="scroll choice-rail">${data[kind].map((entry,i)=>{
    const checked=kind==='gels'?used.gels.some(([index])=>index===i):used[kind].includes(i);
    return `<div class="choice-tile"><label>${photo(entry)}<span><input type="checkbox" name="${kind}" value="${i}" ${checked?'checked':''}>${escape(entry.name)}</span></label></div>`;
  }).join('')}</div></fieldset>`).join('');
  form(item.name?'ネイル日記を編集':'ネイル日記を追加',input('名前','text','name',item.name,'required maxlength="60"')+
    input('写真','file','photo','',item.photo?'':'required')+input('塗った日','date','date',item.date||tokyoDate(),'required')+choices+tagField(item)+memoField(item),
    async values=>{
      const entry={name:values.get('name'),photo:await imageData(values.get('photo'))||item.photo,date:values.get('date'),memo:values.get('memo'),tags:editedTags(item,values.get('tags')),favorite:Boolean(item.favorite),used:{
        gels:values.getAll('gels').map(i=>[Number(i),used.gels.find(([index])=>index===Number(i))?.[1]||1]),
        recipes:values.getAll('recipes').map(Number),parts:values.getAll('parts').map(Number)
      }};
      if(index>=0)data.diary[index]=entry;else data.diary.push(entry);
    }, index>=0?()=>confirmDelete('diary',index):undefined);
}
