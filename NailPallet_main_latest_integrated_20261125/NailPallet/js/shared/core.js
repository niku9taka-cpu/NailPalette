const $ = (selector) => document.querySelector(selector);
const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const icons = {
  home:'<path d="m3 10 9-7 9 7v10H3z M9 20v-6h6v6"/>',
  collection:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  mix:'<path d="M9 3h6m-5 0v6l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 14h8"/>',
  preview:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  journal:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18m3-13h4m-4 4h4"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3"/>'
};
const icon = key => `<span class="ico"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg></span>`;
const pages = {
  home:['ホーム','HOME','最近作ったネイルを、使った色と一緒に振り返る。'],
  collection:['ジェル・パーツ','COLLECTION','手持ちのジェルとパーツを写真で管理。'],
  mix:['色の配合','COLOR MIX','ジェルを混ぜて、配合の割合を記録。'],
  preview:['プレビュー','PREVIEW','手の写真と使いたい色を並べて確認。'],
  journal:['レシピ','RECIPE BOOK','配合レシピ、ネイル日記、参考リンクを保存。']
};
const tokyoDate = (date = new Date()) => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
const sampleDate = tokyoDate(new Date(Date.now() - 3 * 86400000));
const seed = {
 gels:[{name:'ダスティローズ',tags:['ローズ','シアー'],color:'#b97990',photo:'rose.webp'},{name:'モーヴライラック',tags:['モーヴ'],color:'#9e8aad',photo:'lilac.webp'},{name:'ミルクホワイト',tags:['ホワイト'],color:'#f2e4da',photo:'milk.webp'}],
 parts:[{name:'ミニパール',tags:['パール'],photo:'pearls.webp'},{name:'ゴールドチャーム',tags:['ゴールド'],photo:'gold.webp'}],
 recipes:[{name:'ローズミルク',tags:['ローズ'],color:'#cc9da9',ratio:'2 : 1',counts:[[0,2],[2,1]]},{name:'ライラックミルク',color:'#c8b7c6',ratio:'1 : 1',counts:[[1,1],[2,1]]}],
 diary:[{name:'Rose Milk',date:sampleDate,photo:'manicure.webp',colors:[0,2]}],
 links:[]
};
let data;
try { data = JSON.parse(localStorage.getItem('nail-atelier-v1')) || seed; } catch { data = seed; }
let tab='gels', previewTab='gels', hand='', selection=null, target='', counts=new Map([[0,2],[2,1]].filter(([index])=>data.gels[index])), editing=-1;
const tagList = value => [...new Set(value.split(/[\s,、，]+/).map(tag=>tag.replace(/^#+/,'')).filter(Boolean))];
function editedTags(item, value) {
  const incoming=tagList(value);
  const old=item?.tags||[];
  return [...old.filter(tag=>incoming.includes(tag)),...incoming.filter(tag=>!old.includes(tag))];
}
function tagsMarkup(item) {
  const tags=item.tags||[];
  return tags.slice(0,2).map(tag=>`<span class="tag" title="${escape(tag)}">#${escape(tag)}</span>`).join('')+
    (tags.length>2?'<span class="tag tag-more" aria-label="ほかのタグあり">...</span>':'');
}
let search='', nailMarks=[], referenceImage='', mixTooFar=false;
const favoritesOnly={collection:false,journal:false};
// 共通保存窓口：画像URLを確定してからFirestoreへ保存する。
let mutationBusy = false;
async function persist() {
  const next = structuredClone(data);
  if (NailFirebase.configured && !NailFirebase.ready) {
    throw new Error('Firebaseに接続できていません。設定と接続状態を確認してください。');
  }
  if (cloudinaryConfigured() || NailFirebase.configured) {
    await migrateInlineImagesIntoCloud(next);
  }
  const json = JSON.stringify(next);
  await NailFirebase.save(json);
  // クラウド保存が成功してからローカルキャッシュを更新。
  try { localStorage.setItem('nail-atelier-v1', json); }
  catch (error) {
    if (!NailFirebase.ready) throw error;
    console.warn('クラウド保存済みですが、ローカルキャッシュを更新できませんでした。', error);
  }
  // 元のオブジェクト参照を維持し、画像URLのみ更新する。
  for (const key of ['gels','parts','diary']) {
    next[key].forEach((item,index)=>{ if (item.photo!==undefined) data[key][index].photo=item.photo; });
  }
  if (next.mixCapture) data.mixCapture.photo=next.mixCapture.photo;
}
const heading = (key, label=pages[key][0]) => `<div class="eyebrow">${pages[key][1]}</div><h1>${label}</h1>`;
const section = (title, contents) => `<section class="block"><div class="sectionhead"><h2>${title}</h2></div>${contents}</section>`;
const colorValue = color => /^#[0-9a-f]{6}$/i.test(color) ? color : '#eee1ea';
const dot = color => `<span class="dot" style="background:${colorValue(color)}"></span>`;
const photo = item => item.photo ? `<img src="${escape(item.photo)}" alt="">` : `<span class="sample" style="background:${colorValue(item.color)}"></span>`;
const button = (action,label,extra='') => `<button type="button" class="secondary" data-action="${action}" ${extra}>${label}</button>`;
const tile = (item,action,index) => `<button type="button" class="tile" data-action="${action}" data-index="${index}">${photo(item)}<span class="label">${escape(item.name)}</span><span class="tags">${tagsMarkup(item)}</span>${item.date ? `<span class="date">${escape(item.date)}</span>` : ''}</button>`;
const favoriteFilter = page => `<button type="button" class="secondary favorite-filter" data-action="filter-favorites" data-value="${page}" aria-pressed="${favoritesOnly[page]}">お気に入りのみ</button>`;
const favoriteCard = (item,action,index,kind) => `<div class="favorite-card">${tile(item,action,index)}<button type="button" class="favorite" data-action="favorite" data-value="${kind}" data-index="${index}" aria-label="${escape(item.name)}のお気に入り" aria-pressed="${Boolean(item.favorite)}">${item.favorite?'♥':'♡'}</button></div>`;
const add = (action,label) => `<button type="button" class="tile add" data-action="${action}"><span class="plus" aria-hidden="true">+</span><span class="label">${label}</span></button>`;
const tabs = (options,current,action) => `<div class="tabs">${options.map(([value,label])=>`<button type="button" aria-pressed="${value===current}" data-action="${action}" data-value="${value}">${label}</button>`).join('')}</div>`;
const grid = contents => `<div class="grid display-cards">${contents}</div>`;
const scroll = contents => `<div class="scroll display-cards">${contents}</div>`;
