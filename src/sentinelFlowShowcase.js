// Curated synthetic demonstration only. Fixture scores are used for selection,
// never displayed as fresh predictions or treated as labels.
export function curateShowcase(bundle, fixtures) {
  const {manifest,demo}=bundle;
  const key = row => JSON.stringify(manifest.feature_columns.map(k=>row[k]));
  const originals=new Map(demo.map(x=>[key(x.row),x]));
  const candidates=fixtures.map((f,i)=>{
    const familyScore=Math.max(...f.multi);
    return {...f,i,familyScore,family:manifest.attack_classes[f.multi.indexOf(familyScore)],rank:f.binary*familyScore};
  }).filter(f=>f.row.proto!=='unseen_protocol'&&Number.isFinite(f.rank));
  const seen=new Set(), picked=[], familyCounts=new Map();
  function add(f){const k=key(f.row);if(seen.has(k))return false;seen.add(k);picked.push(f);return true;}
  // Keep the strongest examples within each available predicted family.
  for(const f of candidates.filter(f=>f.binary>=manifest.decision_threshold).sort((a,b)=>b.rank-a.rank||a.i-b.i)){
    if((familyCounts.get(f.family)||0)>=3)continue;
    if(add(f))familyCounts.set(f.family,(familyCounts.get(f.family)||0)+1);
  }
  // Include low-scoring examples from the original demo (which have TreeSHAP).
  let normal=0;
  for(const f of candidates.filter(f=>f.binary<manifest.decision_threshold&&originals.has(key(f.row))).sort((a,b)=>a.binary-b.binary||a.i-b.i)){
    if(normal>=5)break;if(add(f))normal++;
  }
  if(!picked.length)return demo;
  return picked.map(f=>originals.get(key(f.row))??{row:f.row,family:f.family});
}
export async function loadShowcaseBundle(loadBundle){
  const b=await loadBundle();
  const response=await fetch(`${import.meta.env.BASE_URL}sentinelflow/fixtures.json`);
  if(!response.ok)throw new Error(`Missing synthetic showcase fixtures (${response.status})`);
  const fixtures=await response.json();
  return {...b,referenceRow:b.demo[0].row,demo:curateShowcase(b,fixtures)};
}
