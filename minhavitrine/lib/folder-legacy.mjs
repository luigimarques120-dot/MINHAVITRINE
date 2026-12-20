import {bodyCategoriesOnly,unspecifiedGender} from './folder-import-core.mjs';
const fold=s=>String(s??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const volumePattern=/\b(\d+(?:[.,]\d+)?)\s*(ml|l)\b/gi;
const arabBrands=/\b(lattafa|armaf|afnan|rasasi|al haramain|al wataniah|orientica|maison alhambra|fragrance world|ajmal|paris corner|khadlaj|swiss arabian|zimaya|ard al zaafaran|al rehab|nusuk|riiffs|arabiyat|sterling|nabeel|emir|rayhaan|banafa)\b/;
export function adaptFolder(meta,files){
 if(!meta||typeof meta!=='object')throw Error('produto.json inválido');
 if(!meta.produto||meta.name)return meta;
 const original=clean(meta.produto),brand=clean(meta.marca),cats=Array.isArray(meta.categorias)?meta.categorias.join(' '):String(meta.categorias||'');
 const full=fold(original+' '+brand+' '+cats),vs=/victoria.?s secret/.test(full),body=vs||/body splash|body mist|fragrance mist|bruma|perfume corporal/.test(full),arab=arabBrands.test(full)||/\bperfum(?:e|aria)s?\s+arab[eo]s?\b|\barabes\b/.test(fold(cats));
 function detectGender(value){const source=fold(value);if(/\bunissex\b|\bunisex\b/.test(source))return 'Unissex';const f=/\bfeminin[oa]s?\b|\bpour femme\b|\bfor women\b|\bwom[ae]n\b/.test(source),m=/\bmasculin[oa]s?\b|\bpour homme\b|\bfor men\b|\bm[ae]n\b/.test(source);return f&&!m?'Feminino':m&&!f?'Masculino':'';}
 const gender=detectGender(meta.genero)||detectGender(original)||detectGender(cats)||(body?unspecifiedGender:'');
 if(!gender)throw Error('Gênero não identificado no baixador; revise genero no produto.json');
 const volumes=[...String(meta.volume||'').matchAll(volumePattern)];const nameVolumes=[...original.matchAll(volumePattern)];const v=volumes.length===1?volumes[0]:volumes.length===0&&nameVolumes.length===1?nameVolumes[0]:null;
 if(!v)throw Error('Volume não identificado ou ambíguo; revise volume no produto.json');
 const volume_ml=Number(v[1].replace(',','.'))*(v[2].toLowerCase()==='l'?1000:1);
 // Preserve the perfume edition/concentration and gender; remove only a confirmed trailing volume.
 const name=clean(original.replace(/\s*\[\d+\]\s*$/,'').replace(/\s*[-–—]?\s*\d+(?:[.,]\d+)?\s*(?:ml|l)\s*$/i,'')).replace(/\s*[-–—]\s*$/,'');
 const category_ids=body?[...(vs?['victorias-secret']:[]),'body-splash']:[...(gender!=='Feminino'?[`${arab?'arabes':'importados'}-masculinos`]:[]),...(gender!=='Masculino'?[`${arab?'arabes':'importados'}-femininos`]:[])];
 const photos=[...files.keys()].filter(n=>/^foto[-_]?\d+\.webp$/i.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 return {name,brand,gender,category_ids,description:meta.descricao||'',concentration:original.match(/\b(?:extrait de parfum|eau de parfum|eau de toilette|eau de cologne|parfum|edp|edt|edc)\b/i)?.[0]||'',variants:[{volume_ml}],files:['capa.webp',...photos.slice(0,3)]};
}
export function combineFolders(items){
 const groups=new Map(),issues=[];let combined=0;
 for(const item of items){const p=item.product,key=fold(p.brand)+'\n'+fold(p.name);const old=groups.get(key);if(!old){groups.set(key,{...item,key});continue;}const bothBody=bodyCategoriesOnly(old.product.category_ids)&&bodyCategoriesOnly(p.category_ids);const compatibleUnknown=bothBody&&[old.product.gender,p.gender].includes(unspecifiedGender);if(old.product.gender!==p.gender&&!compatibleUnknown){issues.push(item.dir+': mesmo título com gêneros diferentes; revise antes de importar');continue;}
 const variants=new Map(old.product.variants.map(v=>[v.volume_ml,v]));for(const v of p.variants)if(!variants.has(v.volume_ml))variants.set(v.volume_ml,v);
 if(variants.size>20){issues.push(item.dir+': mais de 20 volumes para o mesmo produto; revise o cadastro');continue;}
 old.product={...old.product,gender:old.product.gender===unspecifiedGender?p.gender:old.product.gender,variants:[...variants.values()].sort((a,b)=>a.volume_ml-b.volume_ml),category_ids:[...new Set([...old.product.category_ids,...p.category_ids])],description:old.product.description||p.description};if(item.images.length>old.images.length)old.images=item.images;combined++;
 }
 return {rows:[...groups.values()],issues,combined};
}
