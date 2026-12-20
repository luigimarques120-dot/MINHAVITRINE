import test from 'node:test';
import assert from 'node:assert/strict';
import {homeShelves,genderTabs,collections} from '../lib/home-shelves.mjs';
import {CATEGORY_DEFAULTS} from '../lib/vitrine-config.mjs';
const product=(id,...category_ids)=>({id,name:id,brand:'Test',category_ids});
const arab=collections.find(c=>c.id==='collection:arabes');
const intl=collections.find(c=>c.id==='collection:importados');
test('all eligible products are retained in each gender tab, regardless of input order',()=>{const p=[...Array.from({length:30},(_,i)=>product('M'+i,'arabes-masculinos')),...Array.from({length:30},(_,i)=>product('F'+i,'arabes-femininos'))];const r=homeShelves(p,CATEGORY_DEFAULTS,[],false);const tabs=genderTabs(arab,CATEGORY_DEFAULTS,r.shelves[0].items);assert.deepEqual(tabs.map(t=>t.items.length),[30,30,0]);assert.deepEqual(tabs.map(t=>t.id),['arabes-femininos','arabes-masculinos','arabes-unissex']);});
test('international tabs exclude arabian and body splash products',()=>{const p=[product('a','arabes-femininos'),product('b','importados-femininos'),product('c','importados-masculinos'),product('d','body-splash')];const tabs=genderTabs(intl,CATEGORY_DEFAULTS,p);assert.deepEqual(tabs.map(t=>t.items.map(p=>p.id)),[['b'],['c'],[]]);});
test('a disabled or missing category never appears in its tab',()=>{const p=[product('a','arabes-femininos'),product('b','arabes-masculinos')];const cats=CATEGORY_DEFAULTS.map(c=>c.id==='arabes-femininos'?{...c,visible:false}:c);assert.deepEqual(genderTabs(arab,cats,p).map(t=>t.items.length),[0,1,0]);});
test('unisex catalog items retain one unique product across home collections',()=>{const p=[product('a','arabes-femininos','arabes-masculinos'),product('b','importados-femininos'),product('c','body-splash')];const r=homeShelves(p,CATEGORY_DEFAULTS,[],false);const ids=r.shelves.flatMap(s=>s.items.map(p=>p.id));assert.equal(new Set(ids).size,3);assert.equal(ids.length,3);});

test('all six gender tabs retain hundreds of products without a quota',()=>{const ids=['importados-femininos','importados-masculinos','arabes-femininos','arabes-masculinos'];const products=ids.flatMap((cat,j)=>Array.from({length:275},(_,i)=>product(`${j}-${i}`,cat)));const r=homeShelves(products,CATEGORY_DEFAULTS,[],false,20);assert.equal(r.shelves.length,2);for(const c of r.shelves)assert.deepEqual(genderTabs(c,CATEGORY_DEFAULTS,c.items).map(t=>t.items.length),[275,275,0]);assert.equal(r.shelves.flatMap(s=>s.items).length,1100);});
