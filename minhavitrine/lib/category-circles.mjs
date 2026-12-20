import {matchesCategory} from './vitrine-config.mjs';
const fold=v=>String(v??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toLowerCase();
const labels={
 'importados-masculinos':'Internacionais Masculinos', 'importados-femininos':'Internacionais Femininos', 'importados-unissex':'Internacionais Unissex',
 'arabes-masculinos':'Árabes Masculinos', 'arabes-femininos':'Árabes Femininos', 'arabes-unissex':'Árabes Unissex'
};
// A single rail, respecting configured visibility, ordering and artwork.
export function categoryCircleItems(cats=[],products=[]){
 const seen=new Set();
 return cats.flatMap(c=>{
  if(c.visible===false||seen.has(c.id)||!products.some(p=>matchesCategory(p,c.id,c.name)))return [];
  seen.add(c.id);
  const defaultName=labels[c.id]&&[fold(labels[c.id]),fold(c.id.replace('-',' '))].includes(fold(c.name));
  return [{id:c.id,label:defaultName?labels[c.id]:c.name,image:c.image&&c.image!==`/categories/${c.id}.webp`?c.image:''}];
 });
}
