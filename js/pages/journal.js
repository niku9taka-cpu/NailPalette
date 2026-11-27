function journal() {
  const filtered=favoritesOnly.journal;
  const cards=(kind,action,entries)=>entries.filter(([,item])=>!filtered||item.favorite)
    .map(([i,item])=>favoriteCard(item,action,i,kind)).join('');
  const recipes=cards('recipes','edit-recipe',[...data.recipes.entries()]);
  const diary=cards('diary','edit-diary',[...data.diary.entries()].sort((a,b)=>b[1].date.localeCompare(a[1].date)));
  const empty='<p class="muted" role="status">お気に入りはありません。</p>';
  return heading('journal')+favoriteFilter('journal')+
    section('配合レシピ',filtered&&!recipes?empty:grid(recipes))+
    section('ネイル日記',filtered?(diary?grid(diary):empty):grid(add('add-diary','写真を追加')+diary))+
    (filtered?'':section('参考URL',grid(add('add-link','URLを追加')+data.links.map((item,i)=>`<div class="favorite-card"><a class="tile" href="${escape(item.url)}" target="_blank" rel="noopener noreferrer"><span class="sample">↗</span><span class="label">${escape(item.name)}</span>${item.memo?`<span class="date">${escape(item.memo)}</span>`:''}</a><button class="favorite delete-link" type="button" data-action="delete-link" data-index="${i}" aria-label="${escape(item.name)}を削除">×</button></div>`).join(''))));

}
