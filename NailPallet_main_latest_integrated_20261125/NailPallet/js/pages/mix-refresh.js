function refreshMix() {
  const rail=$('.scroll');
  const offset=rail.scrollLeft;
  const active=document.activeElement?.dataset;
  const action=active?.action,index=active?.index;
  render();
  const newRail=$('.scroll');
  newRail.scrollLeft=offset;
  if(['increment','increment-ratio','subtract'].includes(action)) {
    const next=$(`[data-action="${action}"][data-index="${index}"]`);
    next?.focus({preventScroll:true});
  }
}
