import {matchesCategory} from './vitrine-config.mjs';
import {searchKey} from './storefront-view.mjs';
// Keep same-brand recommendations first; fill with relevant visible products, not arbitrary items.
export function relatedProducts(product,products,cats,limit=8){
 if(!product)return [];
 const categories=cats.filter(c=>c.visible!==false);
 const own=categories.filter(c=>matchesCategory(product,c.id,c.name));
 const gender=searchKey(product.gender),brand=searchKey(product.brand);
 const candidates=[...new Map(products.filter(p=>String(p.id)!==String(product.id)&&(!categories.length||categories.some(c=>matchesCategory(p,c.id,c.name)))).map(p=>[String(p.id),p])).values()];
 const score=p=>brand&&searchKey(p.brand)===brand?3:own.some(c=>matchesCategory(p,c.id,c.name))?2:gender&&searchKey(p.gender)===gender?1:0;
 return candidates.map(p=>({p,score:score(p)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.p);
}
