import {matchesCategory} from './vitrine-config.mjs';
export const CATEGORY_GENDERS=['Feminino','Masculino','Unissex'];
const fold=v=>String(v??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toLowerCase();
const suffix={Feminino:'femininos',Masculino:'masculinos',Unissex:'unissex'};
const shortNames={importados:'Internacionais',arabes:'Árabes'};
// Only configured, visible categories with actual matching products appear.
// Shared categories use the same gender filter as the destination listing.
export function categoryCircleGroups(cats=[],products=[]){
 return CATEGORY_GENDERS.map(gender=>({gender,items:cats.filter(c=>c.visible!==false).flatMap(c=>{
  const fixed=/^(importados|arabes)-(femininos|masculinos|unissex)$/.exec(c.id);
  if(fixed&&fixed[2]!==suffix[gender])return [];
  const matching=products.some(p=>matchesCategory(p,c.id,c.name)&&(fixed||fold(p.gender)===fold(gender)));
  if(!matching)return [];
  const defaultName=fixed&&(fold(c.name)===fold(`${fixed[1]} ${fixed[2]}`)||fold(c.name)===fold(`Internacionais ${fixed[2]}`));
  const label=defaultName?shortNames[fixed[1]]:c.name;
  // The legacy bundled artwork is opaque; use a neutral icon until new art is uploaded.
  const image=c.image&&c.image!==`/categories/${c.id}.webp`?c.image:'';
  return [{id:c.id,label,image,gender:fixed?'':gender}];
 })}));
}
export function activeCategoryGroup(groups,selected){return groups.find(g=>g.gender===selected&&g.items.length)||groups.find(g=>g.items.length)||null;}
