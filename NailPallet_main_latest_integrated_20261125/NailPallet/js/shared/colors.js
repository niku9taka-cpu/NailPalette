const rgbChannels = color => [1,3,5].map(start=>parseInt(colorValue(color).slice(start,start+2),16));
const hexColor = channels => '#'+channels.map(value=>Math.max(0,Math.min(255,Math.round(value))).toString(16).padStart(2,'0')).join('');
function hsv(color) {
  const [r,g,b]=rgbChannels(color).map(value=>value/255);
  const max=Math.max(r,g,b), delta=max-Math.min(r,g,b);
  if(!delta)return [0,0,max];
  const sector=max===r?(g-b)/delta:max===g?2+(b-r)/delta:4+(r-g)/delta;
  return [(sector+6)%6,delta/max,max];
}
const unit = value => Math.max(0,Math.min(1,value));
function correctedColor(raw) {
  const adjustments=data.saturationValueAdjustments||[];
  if(adjustments.length<3)return raw;
  const offset=channel=>{
    const sorted=adjustments.map(sample=>sample[channel]).sort((a,b)=>a-b);
    const middle=Math.floor(sorted.length/2);
    return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;
  };
  const [h,s,v]=hsv(raw);
  const value=unit(v+offset(1));
  const saturation=s===0?0:unit(s+offset(0));
  const chroma=value*saturation;
  const secondary=chroma*(1-Math.abs(h%2-1));
  const channels=[[chroma,secondary,0],[secondary,chroma,0],[0,chroma,secondary],[0,secondary,chroma],[secondary,0,chroma],[chroma,0,secondary]];
  return hexColor(channels[Math.floor(h)].map(channel=>(channel+value-chroma)*255));
}
function recordColorAdjustment(extraction,finalColor) {
  if(!extraction||finalColor===extraction.shown)return;
  const [,rawS,rawV]=hsv(extraction.raw);
  const [,shownS,shownV]=hsv(extraction.shown);
  const [,finalS,finalV]=hsv(finalColor);
  if(Math.abs(finalS-shownS)<.002 && Math.abs(finalV-shownV)<.002)return;
  data.saturationValueAdjustments=[...(data.saturationValueAdjustments||[]),[finalS-rawS,finalV-rawV]].slice(-9);
}
function currentMix() {
  const total = [...counts.values()].reduce((a,b)=>a+b,0);
  if (!total) return '#eee1ea';
  const channels = [0,1,2].map(channel => [...counts].reduce((sum,[index,n]) => sum + rgbChannels(data.gels[index].color)[channel]*n,0));
  return '#'+channels.map(x=>Math.round(x/total).toString(16).padStart(2,'0')).join('');
}
