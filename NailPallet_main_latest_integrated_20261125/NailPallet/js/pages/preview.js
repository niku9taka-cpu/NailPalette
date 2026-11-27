function preview() {
  return heading('preview')+(hand?`<div class="hand-preview"><p class="muted">写真の爪の上でドラッグし、塗る範囲を囲んでください。</p><div class="nail-stage"><img src="${escape(hand)}" alt="手の写真"><canvas id="nail-canvas" aria-label="爪の範囲を指定"></canvas></div><div class="mix-actions">${button('hand','写真を変更')}${button('undo-nail','最後の範囲を取り消す')}</div></div>`:`<button type="button" class="hand" data-action="hand"><span>＋<br>手の写真を追加</span></button>`)+
    section('プレビューする色',tabs([['gels','手持ちジェル'],['recipes','作ったレシピ']],previewTab,'preview-tab')+
    scroll(data[previewTab].map((item,i)=>tile(item,'select-color',i)).join(''))+
    (selection?`<p class="selection">${dot(selection.color)} 選択中 · ${escape(selection.name)}</p>`:''));
}
