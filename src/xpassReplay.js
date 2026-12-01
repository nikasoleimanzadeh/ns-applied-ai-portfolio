export function validateReplay(data) {
  if(data?.schema!==1||data.mode!=='saved-model-results'||!Array.isArray(data.samples)||!data.samples.length||data.class_names?.join('|')!=='Train No sharp|Train Sharp')throw Error('Invalid saved results manifest');
  const ids=new Set();
  for(const s of data.samples){
    if(!/^sample-\d{2}$/.test(s.id)||ids.has(s.id)||s.image!==`${s.id}-input.png`||typeof s.name!=='string'||!Array.isArray(s.scores)||s.scores.length!==2||s.scores.some(v=>!Number.isFinite(v)||v<0||v>1)||Math.abs(s.scores[0]+s.scores[1]-1)>1e-4||s.index!==(s.scores[1]>s.scores[0]?1:0)||!Number.isInteger(s.width)||s.width<=0||!Number.isInteger(s.height)||s.height<=0)throw Error('Invalid saved sample');
    ids.add(s.id);
  }
  return data;
}
export const label=i=>i===1?'Potential sharp object':'No sharp object predicted';
export const pct=v=>(100*v).toFixed(2)+'%';
export function replayCSV(samples){const quote=v=>'"'+String(v).replaceAll('"','""')+'"';return ['image,prediction,no_sharp_score,sharp_score,mode',...samples.map(s=>[quote(s.name),quote(label(s.index)),...s.scores,'saved-model-results'].join(','))].join('\r\n')+'\r\n';}
