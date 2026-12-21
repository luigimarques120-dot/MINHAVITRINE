import test from 'node:test';
import assert from 'node:assert/strict';
import {orderedBrandCards} from '../lib/brand-carousel-model.mjs';
const brands=['Ajmal','Al Zaafaran','Arabiyat Prestige','Armaf','Lattafa','Dior','Chanel','Versace','Lancôme','Giorgio Armani','Dolce & Gabbana','Zara','Bath & Body Works','Mixed','Afnan','AFNAN','NoLogo'];
const images=brands.filter(b=>b!=='NoLogo').map(brand=>({brand,image:brand+'.webp'}));
const products=[{brand:'Dior',category_ids:['importados-masculinos']},{brand:'Lattafa',category_ids:['arabes-femininos']},{brand:'Mixed',category_ids:['arabes-unissex','importados-unissex']},{brand:'Bath & Body Works',category_ids:['body-splash']}];
test('single carousel: international relevance before all Arabic brands, including secondary categories, no duplicates',()=>{
 const result=orderedBrandCards(brands,images,products).map(c=>c.name);
 assert.deepEqual(result,['Dior','Chanel','Versace','Giorgio Armani','Dolce & Gabbana','Lancôme','Bath & Body Works','Mixed','Zara','Lattafa','Armaf','Afnan','Ajmal','Al Zaafaran','Arabiyat Prestige']);
});
test('explicit catalog category overrides brand-name fallback; unknown brands and missing logos handled',()=>{
 const result=orderedBrandCards(['Lattafa','Dior','Unknown','Missing'],[{brand:'Lattafa',image:'l'},{brand:'Dior',image:'d'},{brand:'Unknown',image:'u'},{brand:'Missing',image:' '}],[{brand:'Lattafa',category_ids:['importados-unissex']},{brand:'Dior',category_ids:['arabes-unissex']}]);
 assert.deepEqual(result.map(c=>c.name),['Lattafa','Unknown','Dior']);
 assert.deepEqual(orderedBrandCards(brands,[],products),[]);
});
