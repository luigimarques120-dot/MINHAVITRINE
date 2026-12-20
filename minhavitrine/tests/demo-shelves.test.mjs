import test from 'node:test';
import assert from 'node:assert/strict';
import {demoShelves,homeShelves,genderTabs} from '../lib/home-shelves.mjs';
import {CATEGORY_DEFAULTS} from '../lib/vitrine-config.mjs';
test('demo exposes both collections even with empty library',()=>{const home=homeShelves([],CATEGORY_DEFAULTS);assert.equal(home.shelves.length,0);const s=demoShelves(home.shelves,CATEGORY_DEFAULTS);assert.deepEqual(s.map(x=>x.name),['PERFUMES INTERNACIONAIS','PERFUMES ÁRABES']);assert.ok(s.every(x=>genderTabs(x,CATEGORY_DEFAULTS,x.items).length===2));});
test('demo preserves all real collection items',()=>{const p={id:'test',name:'test',brand:'test',category_ids:['arabes-femininos']};const s=demoShelves(homeShelves([p],CATEGORY_DEFAULTS,[],false).shelves,CATEGORY_DEFAULTS);assert.deepEqual(s.find(x=>x.id==='collection:arabes').items,[p]);});
