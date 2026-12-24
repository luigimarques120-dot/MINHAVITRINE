import {freshBenefits,normalizeBenefits} from './benefits.mjs';
export {BENEFIT_DEFAULTS} from './benefits.mjs';
export const CATEGORY_DEFAULTS=[['importados-masculinos','Importados Masculinos'],['importados-femininos','Importados Femininos'],['arabes-masculinos','Árabes Masculinos'],['arabes-femininos','Árabes Femininos'],['body-splash','Body Splash'],['victorias-secret',"Victoria's Secret"],['importados-unissex','Importados Unissex'],['arabes-unissex','Árabes Unissex']].map(([id,name])=>({id,name,image:`/categories/${id}.webp`,visible:true}));
export const SECTION_DEFAULTS=[['banners','Banner principal'],['categories','Compre por categorias'],['featured','Destaques'],['brands','Compre por marcas'],['promo','Banner promocional'],['products','Vitrines por categoria'],['benefits','Benefícios']].map(([id,name])=>({id,name,visible:id!=='promo'}));
// Each theme has a white primary surface, an accessible accent and a pale secondary surface.
export const THEMES=[['Branco','#947348','#f5f5f5'],['Black Luxury','#8a632d','#f1f1f3'],['Bege Premium','#896b49','#f5eee5'],['Rose','#a36a7b','#faeeee'],['Azul Royal','#244a83','#edf3fb'],['Verde Luxury','#287054','#edf5ef'],['Roxo Premium','#6d28d9','#f5f1fc']];
export function lightBackground(value,fallback='#f5f5f5'){if(typeof value!=='string'||!/^#[0-9a-f]{6}$/i.test(value))return fallback;const rgb=[1,3,5].map(i=>parseInt(value.slice(i,i+2),16));const min=Math.min(...rgb);if(min>=224)return value.toLowerCase();const factor=31/(255-min);return '#'+rgb.map(n=>Math.round(255-(255-n)*factor).toString(16).padStart(2,'0')).join('');}
export function secondaryBackground(settings={}){if(typeof settings.secondary_background==='string'&&/^#[0-9a-f]{6}$/i.test(settings.secondary_background))return lightBackground(settings.secondary_background);const legacy=String(settings.background||'').toLowerCase();if(legacy==='#ffffff')return '#f5f5f5';const palette={'#151515':'#f1f1f3','#17263c':'#edf3fb','#173b32':'#edf5ef'};return palette[legacy]||lightBackground(legacy);}
export function defaults(){return {color:'#947348',background:'#ffffff',secondary_background:'#f5f5f5',logo:'',logo_overlay:'',logo_preserve_details:true,header_transparent:true,product_layout:'carousel',logo_size:100,whatsapp:'',instagram:'',announcements:['Descubra sua próxima fragrância'],announcement_visible:true,banners:[{image:'/categories/hero.webp',title:'Encontre sua essência'}],categories:CATEGORY_DEFAULTS.map(x=>({...x})),sections:SECTION_DEFAULTS.map(x=>({...x})),promo:{image:'',title:''},campaigns:{},featured:[],notify_api:false,whatsapp_float:true,benefits:freshBenefits()};}
// Upgrade existing settings without re-enabling hidden categories or changing custom order.
function withUnisexCategories(categories){const result=[...categories];for(const origin of ['importados','arabes']){const id=origin+'-unissex';const siblings=result.filter(c=>[origin+'-masculinos',origin+'-femininos'].includes(c.id));if(!result.some(c=>c.id===id)&&siblings.length){result.push({...CATEGORY_DEFAULTS.find(c=>c.id===id),visible:siblings.some(c=>c.visible!==false)});}}return result;}
export function normalizeSettings(s={}){const d=defaults();const old=Array.isArray(s.categories)?s.categories:[];const modern=(old.length>0||Array.isArray(s.sections))&&old.every(x=>x.id);return {...d,...s,background:'#ffffff',secondary_background:secondaryBackground(s),logo_overlay:typeof s.logo_overlay==='string'?s.logo_overlay:'',logo_preserve_details:true,logo_preserve_details:s.logo_preserve_details!==false,header_transparent:s.header_transparent!==false,product_layout:s.product_layout==='grid'?'grid':'carousel',logo_size:Number.isFinite(Number(s.logo_size))&&s.logo_size!=null?Math.max(80,Math.min(150,Math.round(Number(s.logo_size)))):100,categories:modern?withUnisexCategories(old):old.some(x=>x.image)?[...d.categories,...old.filter(x=>x.image).map((x,i)=>({...x,id:`custom-legacy-${i}`,visible:true}))]:d.categories,sections:Array.isArray(s.sections)&&s.sections.length?s.sections:d.sections,banners:Array.isArray(s.banners)&&(Array.isArray(s.sections)||s.banners.some(b=>b.image||b.title))?s.banners:d.banners,benefits:normalizeBenefits(s.benefits)};}
export const available=(s,now=Date.now())=>!!s?.active&&(!s.expires_at||Date.parse(s.expires_at)>now);
const categoryFold=value=>String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const legacyArabBrands=/\b(lattafa|armaf|afnan|rasasi|al haramain|al wataniah|orientica|maison alhambra|fragrance world|ajmal|paris corner|khadlaj|swiss arabian|zimaya|(?:ard )?al zaafaran|al rehab|nusuk|riiffs|arabiyat|sterling|nabeel|emir|rayhaan|banafa|asdaaf|al absar|assala)\b/;
export function matchesCategory(p,id,name=''){
 if(!id)return true;if(id.startsWith('brand:'))return p.brand===id.slice(6);
 const tags=Array.isArray(p.category_ids)?p.category_ids.filter(Boolean):[];
 // Legacy unisex products often carry one or both old gender tags. Keep the
 // explicitly assigned perfume family, but route unisex to its own category.
 const target=/^(importados|arabes)-(masculinos|femininos|unissex)$/.exec(id);
 const gender=categoryFold(p.gender);const unisex=/\b(?:unissex|unisex)\b/.test(gender);
 if(target&&tags.length){const [,origin,suffix]=target;const own=tags.filter(t=>[origin+'-masculinos',origin+'-femininos',origin+'-unissex'].includes(t));if(!own.length)return false;
  const isUnisex=unisex||own.includes(origin+'-unissex')||(!gender&&own.includes(origin+'-masculinos')&&own.includes(origin+'-femininos'));
  return isUnisex?suffix==='unissex':suffix!=='unissex'&&own.includes(id);
 }
 if(tags.includes(id))return true;if(tags.length)return false;
 const str=categoryFold(`${p.name} ${p.brand} ${p.concentration||''}`);
 const male=!unisex&&/\b(?:masculin[oa]s?|male|m[ae]n|pour homme)\b/.test(gender);
 const female=!unisex&&/\b(?:feminin[oa]s?|female|wom[ae]n|pour femme)\b/.test(gender);
 const arab=legacyArabBrands.test(str);const vs=/victoria.?s secret/.test(str);
 const body=/body splash|body mist|fragrance mist|bruma|perfume corporal/.test(str)||vs;
 switch(id){case 'importados-masculinos':return male&&!arab&&!body;case 'importados-femininos':return female&&!arab&&!body;case 'arabes-masculinos':return male&&arab&&!body;case 'arabes-femininos':return female&&arab&&!body;case 'importados-unissex':return unisex&&!arab&&!body;case 'arabes-unissex':return unisex&&arab&&!body;case 'body-splash':return body;case 'victorias-secret':return vs;default:return gender===categoryFold(name)||categoryFold(p.brand)===categoryFold(name);}
}
