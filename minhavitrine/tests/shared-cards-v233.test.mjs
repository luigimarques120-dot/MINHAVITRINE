import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {relatedProducts} from '../lib/related-products.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('home, catalog results and product recommendations use the same card without legacy selectors',()=>{
 const s=read('lib/storefront.js'),c=read('lib/catalog-results-panel.js'),card=read('lib/store-product-card.js');
 assert.match(s,/function shelf\(items,rail=false\).*<StoreProductCard/);
 assert.match(s,/related=\{rail\('Você também pode gostar',relatedProducts\(product,groups,cats\)\)/);
 assert.match(c,/<StoreProductCard[^>]*offer=\{offer\}/);
 assert.match(card,/homeCardOffer\(p\)/);assert.match(card,/homeCardTitle\(p\)/);assert.doesNotMatch(card,/<select/);
 assert.match(card,/soldOut\|\|preview/);assert.match(card,/chooseVolume\?<a/);
});
test('related products exclude current product and prioritize brand and category',()=>{
 const cats=[{id:'arabes-femininos',name:'Árabes Femininos'},{id:'arabes-masculinos',name:'Árabes Masculinos'},{id:'importados-femininos',name:'Internacionais Femininos'}];
 const a={id:1,brand:'A',gender:'Feminino',category_ids:['arabes-femininos']};
 const b={...a,id:2,brand:'B'},c={...a,id:3,category_ids:['arabes-masculinos'],gender:'Masculino'},d={...a,id:4,brand:'C',category_ids:['importados-femininos']};
 assert.deepEqual(relatedProducts(a,[a,d,b,c,b],cats).map(x=>x.id),[3,2,4]);
});
test('centered headings and tabs apply only to merchandising, not functional results',()=>{
 const css=read('app/style.css').split('/* V21.23')[1];assert.match(css,/\.retail-shelf \.section-title/);assert.match(css,/justify-content:center;text-align:center/);assert.doesNotMatch(css,/\.mv191-heading/);
});
