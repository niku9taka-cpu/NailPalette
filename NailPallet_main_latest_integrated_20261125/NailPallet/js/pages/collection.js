const normalizeSearch = value => value.normalize('NFKC').toLocaleLowerCase();
function collectionResults() {
  const terms=tagList(normalizeSearch(search)).map(term=>term.trim());
  const matches=data[tab].map((item,i)=>{
    if(favoritesOnly.collection && !item.favorite)return '';
    const fields=[item.name,...(item.tags||[])].map(normalizeSearch);
    return terms.every(term=>fields.some(field=>field.includes(term)))?favoriteCard(item,'edit-item',i,tab):'';
  }).join('');
  if(!terms.length && !favoritesOnly.collection)return grid(add('add-item','追加する')+matches);
  return matches?grid(matches):`<p class="muted" role="status">${favoritesOnly.collection?'条件に合うお気に入りはありません。':'一致する名前やタグはありません。'}</p>`;
}
function collection() {
  return heading('collection')+`<div class="filter-bar">${tabs([['gels','ジェル'],['parts','パーツ']],tab,'collection-tab')}${favoriteFilter('collection')}</div>`+
    `<label class="search">名前・タグ検索<input id="tag-search" type="search" placeholder="例：ローズ、シアー" value="${escape(search)}"></label><div id="collection-results">${collectionResults()}</div>`;
}
