function home() {
  const latest=[...data.diary].sort((a,b)=>b.date.localeCompare(a.date))[0];
  if(!latest)return heading('home','最近のネイル')+
    '<p class="muted">ネイル日記はまだありません。</p>'+guide();
  const days=Math.round((Date.parse(tokyoDate())-Date.parse(latest.date))/86400000);
  const age=days===0?'今日':days>0?`${days}日前`:'予定';
  const saved = diaryUsage(latest);
  const usedItems=[
    ...saved.gels.map(([index])=>({item:data.gels[index]})),
    ...saved.recipes.map(index=>({item:data.recipes[index],recipe:index})),
    ...saved.parts.map(index=>({item:data.parts[index]}))
  ].filter(({item})=>item);
  const usedIcons=usedItems.map(({item,recipe})=>recipe===undefined
    ? `<span class="used-item" role="img" aria-label="${escape(item.name)}">${photo(item)}</span>`
    : `<button type="button" class="used-item used-recipe" data-action="edit-recipe" data-index="${recipe}" aria-label="${escape(item.name)}の配合を開く">${photo(item)}</button>`).join('');
  return heading('home','最近のネイル')+`<article class="card hero"><div class="photo">${photo(latest)}<span class="age">${age}</span></div><div class="hero-copy"><span class="eyebrow">LATEST MANICURE</span><p class="hero-name">${escape(latest.name)}</p><p class="date">${escape(latest.date.replaceAll('-','.'))}</p><div class="palette"><div class="palette-head"><strong>使ったジェル・パーツ</strong><div class="palette-controls" hidden><button type="button" class="secondary" data-action="scroll-used" data-value="-1" aria-label="前のジェル・パーツを見る">前</button><button type="button" class="secondary" data-action="scroll-used" data-value="1" aria-label="次のジェル・パーツを見る">次</button></div></div><div class="colors used-items" tabindex="0" role="region" aria-label="使ったジェル・パーツ">${usedIcons||'<span class="muted">未登録</span>'}</div></div></div></article>`+guide();
}
function guide() {
  return section('各メニューでできること',`<div class="guide">${Object.keys(pages).map(key=>`<a href="#${key}">${icon(key)}<span><strong>${pages[key][0]}</strong><small>${pages[key][2]}</small></span></a>`).join('')}</div>`);
}
