export const noteKey=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
export const emptyProfile=()=>({description:'',top:[],heart:[],base:[],visual:[],family:'',source:'',review:''});
export const splitNotes=value=>String(value??'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
export function cleanProfile(p){const text=(s,max)=>{if(typeof s!=='string'||s.length>max)throw Error('Texto inválido');return s.trim()};const out={description:text(p.description??'',4000),family:text(p.family??'',120),source:text(p.source??'',1000),review:text(p.review??'',500)};for(const k of ['top','heart','base','visual']){const a=p[k]??[];if(!Array.isArray(a)||a.length>(k==='visual'?6:30))throw Error(k==='visual'?'Até seis notas visuais':'Até 30 notas por etapa');out[k]=[...new Set(a.map(x=>text(x,100)).filter(Boolean))];}if(out.source){let u;try{u=new URL(out.source)}catch{throw Error('Fonte inválida')};if(u.protocol!=='https:'||u.username||u.password)throw Error('Fonte deve usar HTTPS');}return out;}
// Match only published information and images registered in the shared library.
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliasGroups=[
 ['cafe','graos de cafe','cafe torrado','cafe escuro'],['pimenta preta','pimenta do reino'],['pimenta rosa','pimenta rosada'],['patchouli','pachuli','patchuli'],['fava tonka','cumaru','feijao tonka'],['toranja','grapefruit'],['groselha preta','cassis'],['ladano','labdano'],['benjoim','benzoin'],['oud','agarwood','madeira de agar'],['olibano','frankincense'],['cedro','madeira de cedro'],['madeiras','notas amadeiradas','notas de madeira'],['madeiras secas','madeira seca'],['limao','limao siciliano'],['maca','maca verde','maca vermelha'],['ameixa','ameixa mirabelle'],['jasmim','jasmim sambac'],['rosa','petalas de rosa'],['baunilha','baunilha bourbon'],['cacau','sementes de cacau','semente de cacau'],['hortela','menta'],['tangerina','mandarina'],['vetiver','vetiver do haiti'],['lavanda','alfazema']
];
const aliases=new Map();for(const g of aliasGroups)for(const a of g)aliases.set(noteKey(a),g);
function cleanLabel(label){return String(label??'').replace(/\s*\*?imagens? meramente ilustrativas.*$/i,'').replace(/[•*]+$/g,'').trim();}
export function createNoteMatcher(images=[]){
 const exact=new Map(),entries=[];
 for(const row of images){if(!row?.image||!/^https:\/\//i.test(row.image))continue;const label=String(row.label||'').trim();const key=noteKey(row.note_key||label);if(!key)continue;const entry={label:label||key,image:row.image,key};exact.set(key,entry);if(label)entries.push(entry);}
 function resolve(label){const k=noteKey(cleanLabel(label));return exact.get(k)||aliases.get(k)?.map(a=>exact.get(noteKey(a))).find(Boolean);}
 const terms=[];for(const e of entries){const names=new Set([norm(e.label),...(aliases.get(e.key)||[])]);for(const name of names){if(name.length<3)continue;terms.push({name,e});}}
 terms.sort((a,b)=>b.name.length-a.name.length);
 function textMatches(raw){
  const text=String(raw??'').replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi,'').replace(/<\s*br\s*\/?\s*>|<\/(?:p|div|li|h[1-6])\s*>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/&nbsp;/gi,' ');
  // Only sentences or list sections that describe the scent, not title, price or usage.
  const segments=text.split(/[.!?\n]+/).map(norm).filter(Boolean);
  const found=[];const explicit=segments.filter(s=>/\b(notas? (de |do |da )?(topo|saida|coracao|fundo|base)|piramide olfativa|notas olfativas)\b/.test(s));const ordered=[...explicit,...segments.filter(s=>!explicit.includes(s))];for(const segment of ordered){if(!/\b(notas?|acordes?|aroma|aromas|olfativ[ao]s?|fragrancia|abertura|coracao|fundo|base|combina|combinacao|toques?|essencia|essencias|finaliza|piramide|saida|composicao|perfumado|perfumada)\b/.test(segment))continue;
   const padded=' '+segment+' ',hits=[];for(const t of terms){const at=padded.indexOf(' '+t.name+' ');if(at<0||hits.some(h=>at>=h.at&&at+t.name.length<=h.at+h.len))continue;hits.push({at,len:t.name.length,e:t.e});}hits.sort((a,b)=>a.at-b.at);found.push(...hits.map(h=>h.e));}
  return found;
 }
 function visuals(labels=[],description=''){
  const result=[],used=new Set();function add(e,label){if(!e||used.has(e.key)||result.length>=6)return;used.add(e.key);result.push({label:cleanLabel(label)||e.label,image:e.image});}
  for(const label of labels)add(resolve(label),label);if(result.length<6)for(const e of textMatches(description))add(e,e.label);return result;
 }
 return {resolve,visuals};
}
export function publicFragrance(profile,images=[],matcher=createNoteMatcher(images)){
 const p=profile||{};if(!p.description)return null;
 const explicit=Array.isArray(p.visual)?p.visual:[],all=[...explicit,...(p.top||[]),...(p.heart||[]),...(p.base||[])];
 const visual=matcher.visuals(all,p.description);
 // Preserve manual labels without images when there is room. The page shows only real images.
 for(const label of explicit){if(visual.length>=6)break;if(!visual.some(n=>noteKey(n.label)===noteKey(label))&&!matcher.resolve(label))visual.push({label,image:''});}
 return {description:p.description,top:p.top||[],heart:p.heart||[],base:p.base||[],family:p.family||'',visual};
}
