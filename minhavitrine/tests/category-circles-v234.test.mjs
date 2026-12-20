import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {categoryCircleItems} from '../lib/category-circles.mjs';
import {CATEGORY_DEFAULTS,defaults} from '../lib/vitrine-config.mjs';
import {applyVisualLibrary} from '../lib/visual-library.mjs';
import {catalogResults,emptyFilters} from '../lib/catalog-results.mjs';
const product=(id,gender,category_ids)=>({id,gender,category_ids,volumes:[{variant_id:id,price:100,variants:{volume_ml:100}}]});
const products=[product('f','Feminino',['importados-femininos']),product('m','Masculino',['arabes-masculinos']),product('u','Unissex',['arabes-masculinos','arabes-femininos']),product('b','Feminino',['body-splash']),product('b2','Masculino',['body-splash']),product('unknown','Não informado',['body-splash'])];
test('one rail includes all available categories once and labels retain gender',()=>{
 const items=categoryCircleItems(CATEGORY_DEFAULTS,products);
 assert.deepEqual(items.map(c=>c.id),['importados-femininos','arabes-masculinos','body-splash','arabes-unissex']);
 assert.deepEqual(items.map(c=>c.label),['Internacionais Femininos','Árabes Masculinos','Body Splash','Árabes Unissex']);
 assert.deepEqual(catalogResults(products,CATEGORY_DEFAULTS,{...emptyFilters(),category:'body-splash'}).map(x=>x.p.id),['b','b2','unknown']);
});
test('empty and hidden categories stay hidden, duplicate ids omitted',()=>{
 assert.deepEqual(categoryCircleItems(CATEGORY_DEFAULTS,[]),[]);
 const cats=CATEGORY_DEFAULTS.map(c=>({...c,visible:c.id!=='arabes-masculinos'}));
 assert.deepEqual(categoryCircleItems([...cats,...cats],products.slice(1,3)).map(c=>c.id),['arabes-unissex']);
});
test('custom category names and configured order are preserved',()=>{
 const cats=[{id:'body-splash',name:'Brumas'},{id:'importados-femininos',name:'Essências femininas'}];
 assert.deepEqual(categoryCircleItems(cats,products).map(c=>c.label),['Brumas','Essências femininas']);
});
test('default uploaded art is inherited and custom transparent artwork wins',()=>{
 const a={id:1,kind:'category',target:'importados-femininos',image:'https://example.com/f.webp',active:true,is_default:true,position:0};
 const s=defaults();assert.equal(categoryCircleItems(s.categories,products)[0].image,'');
 const inherited=applyVisualLibrary(s,[a]);assert.equal(categoryCircleItems(inherited.categories,products)[0].image,a.image);
 const custom={...s,categories:s.categories.map(c=>c.id===a.target?{...c,image:'https://example.com/custom.webp'}:c)};
 assert.equal(categoryCircleItems(applyVisualLibrary(custom,[a]).categories,products)[0].image,'https://example.com/custom.webp');
});
test('shared storefront uses independent theme circle and category navigation',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 assert.match(read('lib/storefront.js'),/case 'categories':return <CategoryCircles/);
 assert.match(read('lib/storefront.js'),/filters:\{\.\.\.next.filters,gender\}/);
 const component=read('lib/category-circles.js');assert.doesNotMatch(component,/kf-category-tabs/);assert.match(component,/onSelect\(c.id\)/);
 const css=read('app/style.css').split('/* V21.24')[1];assert.match(css,/\.kf-category-disc\{[^}]*background:var\(--accent\)/);assert.match(css,/\.kf-category-art\{[^}]*overflow:visible/);assert.match(css,/\.kf-category-art>img[^}]*object-fit:contain/);
});
