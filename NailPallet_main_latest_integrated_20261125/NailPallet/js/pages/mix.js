function mix() {
  const entries=[...counts];
  const extracted=target?`<figure class="mix-source"><img src="${escape(referenceImage)}" alt="色の抽出元"><figcaption>${dot(target)} 抽出した色</figcaption></figure>`:'';
  const ratios=entries.map(([i,n])=>{
    const gel=data.gels[i];
    return `<span class="ratio"><button type="button" class="ratio-swatch" data-action="increment-ratio" data-index="${i}" aria-label="${escape(gel.name)}を1増やす">${dot(gel.color)}</button><strong>${n}</strong><span class="ratio-name" title="${escape(gel.name)}">${escape(gel.name)}</span><button type="button" data-action="subtract" data-index="${i}" aria-label="${escape(gel.name)}を1減らす">−</button></span>`;
  }).join('');
  return heading('mix')+`<article class="card mix"><div class="swatch-area ${target?'has-source':''}">${button('extract',icon('camera'),'aria-label="画像から色を抽出"')}${extracted}<figure class="mix-result"><div class="swatch" style="background:${currentMix()}"></div>${target?'<figcaption>配合後の色</figcaption>':''}</figure></div>
    <p class="selection mix-code">${target?'':'配合後の色'} <strong>${currentMix().toUpperCase()}</strong></p>
    ${mixTooFar?'<p class="mix-warning" role="status">今の手持ちジェルでは、抽出した色に近づけるのが難しいです。</p>':''}
    <h2>配合バランス</h2><div class="ratios">${ratios||'<span class="muted">下のジェルをタップして追加</span>'}</div></article>`+
    section('手持ちジェル',`<p class="muted">タップするたびに1ずつ追加</p>`+scroll(data.gels.map((item,i)=>tile(item,'increment',i)).join(''))+
      `<div class="mix-actions below-gels">${button('mix-preview','この色をプレビュー')}${button('save-recipe','レシピを保存',counts.size?'':'disabled')}${editing>=0?button('delete-recipe','レシピを削除'):''}</div>`);
}
