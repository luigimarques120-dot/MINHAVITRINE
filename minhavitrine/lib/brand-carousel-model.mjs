import {sameBrand} from './visual-library.mjs';
const preferred=['Dior','Lattafa','Chanel','Armaf','Carolina Herrera','Afnan','Rabanne','Maison Alhambra','Versace','Rasasi','Jean Paul Gaultier','Al Haramain','Yves Saint Laurent','Al Wataniah'];
const aliases={'lattafa perfumes':'lattafa','paco rabanne':'rabanne','ysl':'yves saint laurent','christian dior':'dior'};
function priority(name){const key=name.trim().toLowerCase();const i=preferred.findIndex(p=>p.toLowerCase()===(aliases[key]||key));return i<0?preferred.length:i;}
export function brandCards(brands=[],images=[]){
 return brands.filter(Boolean).map(name=>({name,image:images.find(a=>typeof a.image==='string'&&a.image.trim()&&sameBrand(a.brand,name))?.image.trim()||''})).filter(c=>c.image).sort((a,b)=>priority(a.name)-priority(b.name)||a.name.localeCompare(b.name,'pt-BR'));
}
export function brandColumns(width){return width<=680?2:width<=960?4:7;}
export function brandPages(cards,columns){const size=Math.max(1,Math.floor(columns)||1);return Array.from({length:Math.ceil(cards.length/size)},(_,i)=>cards.slice(i*size,(i+1)*size));}
export function brandPageIndex(index,count){return count>0?((index%count)+count)%count:0;}

// Use the catalog's own perfume categories, not a guessed nationality for tagged products.
// Legacy products without tags retain the same brand-based convention as the importer.
const legacyArabBrand=/\b(lattafa|armaf|afnan|rasasi|al haramain|al wataniah|orientica|maison alhambra|fragrance world|ajmal|paris corner|khadlaj|swiss arabian|zimaya|(?:ard )?al zaafaran|al rehab|nusuk|riiffs|arabiyat|sterling|nabeel|emir|rayhaan|banafa|asdaaf|al absar|assala)\b/;
const fold=value=>String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
export function brandCollections(brands=[],images=[],products=[]){
 const cards=brandCards(brands,images),out={international:[],arabic:[]};
 const types=new Map();
 for(const p of products){
  if(!p?.brand)continue;
  const key=fold(p.brand),set=types.get(key)||new Set();
  const tags=Array.isArray(p.category_ids)?p.category_ids:[];
  if(tags.includes('arabes-masculinos')||tags.includes('arabes-femininos')||tags.includes('arabes-unissex'))set.add('arabic');
  if(tags.includes('importados-masculinos')||tags.includes('importados-femininos')||tags.includes('importados-unissex'))set.add('international');
  if(!tags.length&&!/body splash|body mist|fragrance mist|bruma|victoria.?s secret/.test(fold(`${p.name} ${p.brand}`)))set.add(legacyArabBrand.test(key)?'arabic':'international');
  types.set(key,set);
 }
 for(const c of cards)for(const type of types.get(fold(c.name))||[])out[type].push(c);
 return out;
}
