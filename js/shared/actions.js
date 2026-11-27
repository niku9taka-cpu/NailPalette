const actions={
 'scroll-used':(_,direction)=>{
   const rail=$('.used-items');
   rail.scrollBy({left:Number(direction)*Math.max(60,rail.clientWidth-60)});
 },
 'collection-tab':(_,value)=>{tab=value;render();},
 'preview-tab':(_,value)=>{previewTab=value;render();},
 'add-item':()=>editItem(-1),
 'edit-item':index=>editItem(index),
 'filter-favorites':(_,page)=>{
   favoritesOnly[page]=!favoritesOnly[page];
   render();
   document.querySelector(`[data-action="filter-favorites"][data-value="${page}"]`)?.focus();
 },
 'favorite':async(index,kind,control)=>{
   if(mutationBusy)return;
   mutationBusy=true;
   const item=data[kind][index];
   const previous=item.favorite;
   item.favorite=!previous;
   try {await persist();}
   catch {item.favorite=previous;alert('お気に入りを保存できませんでした。');return;}
   finally {mutationBusy=false;}
   const page=kind==='gels'||kind==='parts'?'collection':'journal';
   if(favoritesOnly[page]){
     render();
     document.querySelector(`[data-action="filter-favorites"][data-value="${page}"]`)?.focus();
     return;
   }
   control.setAttribute('aria-pressed',item.favorite);
   control.textContent=item.favorite?'♥':'♡';
 },
 'delete-recipe':()=>confirmDelete('recipes',editing),
 'delete-link':index=>confirmDelete('links',index),
 'add-diary':()=>editDiary(-1),
 'edit-diary':editDiary,
 'increment':index=>{counts.set(index,(counts.get(index)||0)+1);refreshMix();},
 'increment-ratio':index=>actions.increment(index),
 'subtract':index=>{const value=counts.get(index);if(value>1)counts.set(index,value-1);else counts.delete(index);refreshMix();},
 'hand':()=>pickImage(source=>{hand=source;nailMarks=[];render();}),
 'undo-nail':()=>{nailMarks.pop();render();},
 'extract':()=>pickImage(source=>openDropper(source,applyExtractedMix),true),
 'mix-preview':()=>{selection={name:'配合した色',color:currentMix()};location.hash='preview';},
 'select-color':index=>{const rail=$('.scroll');const offset=rail.scrollLeft;selection=data[previewTab][index];render();$('.scroll').scrollLeft=offset;},
 'edit-recipe':index=>{editing=index;counts=new Map(data.recipes[index].counts);target=referenceImage='';mixTooFar=false;location.hash='mix';},
 'save-recipe':()=>{
   if(!counts.size)return;
   const recipe=data.recipes[editing];
   form('配合レシピを保存',input('レシピ名','text','name',recipe?.name,'required maxlength="45"')+tagField(recipe)+memoField(recipe), values=>{
     const entry={name:values.get('name'),color:currentMix(),ratio:[...counts.values()].join(' : '),counts:[...counts],tags:editedTags(recipe,values.get('tags')),memo:values.get('memo'),favorite:Boolean(recipe?.favorite)};
     if(editing>=0)data.recipes[editing]=entry;else data.recipes.push(entry);
     editing=-1;
   });
 },
 'add-link':()=>form('参考URLを追加',input('タイトル','text','name','','required maxlength="60"')+
   input('URL','url','url','','required placeholder="https://…"')+memoField(),values=>{
     const url=new URL(values.get('url'));
     if(!['http:','https:'].includes(url.protocol))throw new Error('http または https のURLを入力してください。');
     data.links.push({name:values.get('name'),url:url.href,memo:values.get('memo')});
   })
};
