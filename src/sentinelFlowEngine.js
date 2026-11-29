// Inference for exported frozen numerical XGBoost trees; no network transmission of input data.
export function validateRow(raw, manifest) {
  const row = {};
  for (const key of manifest.feature_columns) {
    if (!Object.hasOwn(raw, key)) throw new Error(`Missing feature: ${key}`);
    if (manifest.categorical_columns.includes(key)) {
      const v = String(raw[key] ?? '').trim();
      if (!v || v.length > 128) throw new Error(`Invalid category: ${key}`);
      row[key] = v;
    } else {
      const v = raw[key];
      if (v === null || v === undefined || String(v).trim() === '' || !Number.isFinite(Number(v)) || !Number.isFinite(Math.fround(Number(v)))) throw new Error(`Invalid number: ${key}`);
      row[key] = Number(v);
    }
  }
  return row;
}
export function margins(model, row) {
  const x = model.features.map(([key, category]) => {
    const v = category === null ? Math.fround(row[key]) : Number(row[key] === category);
    return model.sparse && v === 0 ? NaN : v;
  });
  const out = model.base.map(Math.fround);
  for (const [group, left, right, feature, split, missingLeft] of model.trees) {
    let i = 0;
    while (left[i] !== -1) {
      const v = x[feature[i]];
      i = (Number.isNaN(v) ? missingLeft[i] : v < split[i]) ? left[i] : right[i];
    }
    out[group] = Math.fround(out[group] + split[i]);
  }
  return out;
}
export function predict(bundle, raw) {
  const row = validateRow(raw, bundle.manifest);
  const b = margins(bundle.binary, row)[0];
  const score = 1 / (1 + Math.exp(-b));
  const m = margins(bundle.multi, row);
  const mx = Math.max(...m), e = m.map(v => Math.exp(v - mx)), z = e.reduce((a,v)=>a+v,0);
  const family = e.map(v=>v/z);
  const ranked = family.map((score,i)=>({name:bundle.manifest.attack_classes[i],score})).sort((a,b)=>b.score-a.score);
  const alert = Math.fround(score) >= bundle.manifest.decision_threshold;
  return {row,score,alert,prediction:alert?ranked[0].name:'Normal',ranked,family};
}
export async function loadBundle() {
  async function get(name) {
    const r=await fetch(`${import.meta.env.BASE_URL}sentinelflow/${name}`);
    if (!r.ok) throw new Error(`Missing release asset: ${name} (${r.status})`);
    const bytes=new Uint8Array(await r.arrayBuffer());
    if (bytes[0]===31 && bytes[1]===139) {
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return JSON.parse(await new Response(stream).text());
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  const [manifest,binary,multi,demo,metrics]=await Promise.all(['manifest.json','binary.json.gz','multi.json.gz','demo.json','metrics.json'].map(get));
  return {manifest,binary,multi,demo,metrics};
}
export function parseCSV(text) {
  const rows=[]; let fields=[],field='',quoted=false;
  text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++) {
    const ch=text[i];
    if(quoted) { if(ch==='"' && text[i+1]==='"'){field+='"';i++;} else if(ch==='"')quoted=false;else field+=ch; }
    else if(ch==='"' && field==='')quoted=true;
    else if(ch===','){fields.push(field);field='';}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;fields.push(field);if(fields.some(x=>x!==''))rows.push(fields);fields=[];field='';}
    else field+=ch;
  }
  if(quoted)throw new Error('Unclosed CSV quote.');
  fields.push(field);if(fields.some(x=>x!==''))rows.push(fields);
  const header=rows.shift()?.map(x=>x.trim());
  if(!header||new Set(header).size!==header.length||rows.length<1||rows.length>250)throw new Error('Provide a header and 1–250 flows with unique column names.');
  return rows.map((r,i)=>{if(r.length!==header.length)throw new Error(`Column count mismatch in row ${i+1}`);return Object.fromEntries(header.map((h,j)=>[h,r[j]]));});
}
export function perturbation(bundle, raw, reference, family=null) {
  const initial=predict(bundle,raw);
  const idx=family===null?-1:bundle.manifest.attack_classes.indexOf(family);
  const baseline=idx<0?initial.score:initial.family[idx];
  return bundle.manifest.feature_columns.map(key=>{
    if(initial.row[key]===reference[key])return {feature:key,value:0};
    const changed=predict(bundle,{...initial.row,[key]:reference[key]});
    return {feature:key,value:baseline-(idx<0?changed.score:changed.family[idx])};
  }).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value));
}
