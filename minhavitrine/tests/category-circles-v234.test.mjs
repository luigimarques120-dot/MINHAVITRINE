import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {categoryCircleGroups,activeCategoryGroup} from '../lib/category-circles.mjs';
import {CATEGORY_DEFAULTS,defaults} from '../lib/vitrine-config.mjs';
import {applyVisualLibrary} from '../lib/visual-library.mjs';
import {catalogResults,emptyFilters} from '../lib/catalog-results.mjs';
const product=(id,gender,category_ids)=>({id,gender,category_ids,volumes:[{variant_id:id,price:100,variants:{volume_ml:100}}]});
const products=[product('f','Feminino',['importados-femininos']),product('m','Masculino',['arabes-masculinos']),product('u','Unissex',['arabes-masculinos','arabes-femininos']),product('b','Feminino',['body-splash']),product('b2','Masculino',['body-splash']),product('unknown','Não informado',['body-splash'])];
test('category circles are exclusive by gender and omit unavailable categories',()=>{
 const groups=categoryCircleGroups(CATEGORY_DEFAULTS,products);
 assert.deepEqual(groups.map(g=>g.items.map(c=>c.id)),[['importados-femininos','body-splash'],['arabes-masculinos','body-splash'],['arabes-unissex']]);
 assert.equal(groups[0].items[0].label,'Internacionais');assert.equal(groups[2].items[0].label,'Árabes');
 assert.equal(groups[0].items[0].gender,'');assert.equal(groups[0].items[1].gender,'Feminino');
 assert.deepEqual(catalogResults(products.filter(p=>p.category_ids.includes('body-splash')),CATEGORY_DEFAULTS,{...emptyFilters(),gender:groups[0].items[1].gender}).map(x=>x.p.id),['b']);
});
test('empty and hidden categories stay hidden, fallback selects first populated gender',()=>{
 assert.equal(activeCategoryGroup(categoryCircleGroups(CATEGORY_DEFAULTS,[]),'Feminino'),null);
 const groups=categoryCircleGroups(CATEGORY_DEFAULTS.map(c=>({...c,visible:c.id!=='arabes-masculinos'})),products.slice(1,3));
 assert.equal(activeCategoryGroup(groups,'Feminino').gender,'Unissex');
});
test('default uploaded art is inherited and custom transparent artwork wins',()=>{
 const a={id:1,kind:'category',target:'importados-femininos',image:'https://example.com/f.webp',active:true,is_default:true,position:0};
 const s=defaults();assert.equal(categoryCircleGroups(s.categories,products)[0].items[0].image,'');
 const inherited=applyVisualLibrary(s,[a]);assert.equal(categoryCircleGroups(inherited.categories,products)[0].items[0].image,a.image);
 const custom={...s,categories:s.categories.map(c=>c.id===a.target?{...c,image:'https://example.com/custom.webp'}:c)};
 assert.equal(categoryCircleGroups(applyVisualLibrary(custom,[a]).categories,products)[0].items[0].image,'https://example.com/custom.webp');
});
test('shared storefront uses independent theme circle and category navigation',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 assert.match(read('lib/storefront.js'),/case 'categories':return <CategoryCircles/);
 assert.match(read('lib/storefront.js'),/filters:\{\.\.\.next.filters,gender\}/);
 const css=read('app/style.css').split('/* V21.24')[1];assert.match(css,/\.kf-category-disc\{[^}]*background:var\(--accent\)/);assert.match(css,/\.kf-category-art\{[^}]*overflow:visible/);assert.match(css,/\.kf-category-art>img[^}]*object-fit:contain/);
});
