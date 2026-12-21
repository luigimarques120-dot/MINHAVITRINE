import {CATEGORY_DEFAULTS,normalizeSettings,matchesCategory} from './vitrine-config.mjs';
import {applyVisualLibrary} from './visual-library.mjs';
export function centralCategories(categories){
 const list=Array.isArray(categories)?categories:CATEGORY_DEFAULTS;
 const defaults=new Map(CATEGORY_DEFAULTS.map(c=>[c.id,c]));
 const result=[];const seen=new Set();
 for(const c of list){const base=defaults.get(c?.id);if(!base||seen.has(base.id))continue;seen.add(base.id);result.push({...base,visible:c.visible!==false});}
 // Missing entries stay hidden, but remain available to select in the editor.
 for(const c of CATEGORY_DEFAULTS)if(!seen.has(c.id))result.push({...c,visible:false});
 return result;
}
export function centralMediaSettings(settings={}){
 const s=normalizeSettings(settings);const {placeholder,...identity_modes}=s.identity_modes||{};
 return {...s,categories:centralCategories(s.categories),brand_images:[],placeholder:'',identity_modes};
}
export function applyMerchantVisualLibrary(settings,assets=[]){return applyVisualLibrary(centralMediaSettings(settings),assets);}
export function merchantSettingsPatch(current,requested){
 const patch={...requested};
 // Ignore attempted image, name and category-ID overrides. Only visibility/order is editable.
 const source=Object.hasOwn(patch,'categories')?patch.categories:normalizeSettings(current).categories;
 patch.categories=centralCategories(source);patch.brand_images=[];patch.placeholder='';
 if(patch.identity_modes){const {placeholder,...modes}=patch.identity_modes;patch.identity_modes=modes;}
 else {const {placeholder,...modes}=current?.identity_modes||{};patch.identity_modes=modes;}
 return patch;
}
export function merchantMayUpload(scope,kind){return scope==='store'&&['logo','banners','favicon','share'].includes(kind);}

// Use the same classification as the public storefront, including legacy unisex tags.
export async function categoryLibraryPage(id,page,fetchPage){
 const cat=CATEGORY_DEFAULTS.find(c=>c.id===id);if(!cat)throw Error('Categoria inválida');
 const start=page*40;let seen=0;const result=[];
 for(let offset=0;offset<30000;offset+=200){const rows=await fetchPage(offset,200);for(const p of rows){if(!matchesCategory(p,id,cat.name))continue;if(seen++<start)continue;result.push(p);if(result.length===40)return result;}if(rows.length<200)return result;}
 throw Error('Biblioteca muito grande. Refine por marca ou nome.');
}
