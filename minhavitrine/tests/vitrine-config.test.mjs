import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {defaults,normalizeSettings,available,matchesCategory} from '../lib/vitrine-config.mjs';
test('eight default categories have packaged WebP images',()=>{const d=defaults();assert.equal(d.categories.length,8);for(const c of d.categories)assert.ok(fs.existsSync(new URL('../public'+c.image,import.meta.url)));});
test('legacy empty three categories upgrades to eight',()=>{assert.equal(normalizeSettings({categories:[{name:'Masculino',image:''},{name:'Feminino',image:''},{name:'Unissex',image:''}]}).categories.length,8)});
test('legacy custom images are preserved',()=>{assert.equal(normalizeSettings({categories:[{name:'Especial',image:'https://example.com/a.webp'}]}).categories.length,9)});
test('hidden categories and section ordering persist',()=>{let d=defaults();d.categories[0].visible=false;d.sections.reverse();assert.equal(normalizeSettings(d).categories[0].visible,false);assert.equal(normalizeSettings(d).sections[0].id,'benefits')});
test('empty banner and categories lists are preserved',()=>{let d=defaults();d.banners=[];d.categories=[];assert.deepEqual(normalizeSettings(d).banners,[]);assert.deepEqual(normalizeSettings(d).categories,[])});
test('expiration and manual block',()=>{const n=Date.parse('2026-12-20T00:00:00Z');assert.equal(available({active:true},n),true);assert.equal(available({active:true,expires_at:'2026-12-19T00:00:00Z'},n),false);assert.equal(available({active:false,expires_at:'2027-01-01T00:00:00Z'},n),false);assert.equal(available({active:true,expires_at:'2027-01-01T00:00:00Z'},n),true)});
test('explicit categories take precedence; legacy Arabic products can be found',()=>{assert.ok(matchesCategory({name:'Asad',brand:'Lattafa',gender:'Masculino'},'arabes-masculinos'));assert.ok(!matchesCategory({name:'Asad',brand:'Lattafa',gender:'Masculino'},'importados-masculinos'));assert.ok(matchesCategory({name:'Bare Vanilla',brand:"Victoria's Secret",gender:'Feminino',category_ids:['victorias-secret','body-splash']},'body-splash'));});

test('logo size defaults and stays within supported bounds',()=>{assert.equal(normalizeSettings({}).logo_size,100);assert.equal(normalizeSettings({logo_size:125}).logo_size,125);assert.equal(normalizeSettings({logo_size:999}).logo_size,150);assert.equal(normalizeSettings({logo_size:'bad'}).logo_size,100);assert.equal(normalizeSettings({logo_size:0}).logo_size,80);});
