import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {genderTabs,collections} from '../lib/home-shelves.mjs';
import {CATEGORY_DEFAULTS} from '../lib/vitrine-config.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('actual public route shares storefront for demo and real stores, including new brand component',()=>{const route=read('app/[slug]/page.js');assert.match(route,/import Storefront from '..\/..\/lib\/storefront'/);assert.match(route,/slug==='demo'/);assert.equal((route.match(/return <Storefront /g)||[]).length,2);const s=read('lib/storefront.js');assert.match(s,/import BrandCarousel from '.\/brand-carousel'/);assert.match(s,/case 'brands':return <BrandCarousel[^\n]+brands=\{brands\} images=\{s.brand_images\} products=\{groups\} onSelect=\{b=>go\('brand:'\+b\)\}/);assert.doesNotMatch(s,/className="brand-grid brand-carousel"|\bbrandPage\b/);});
test('collection tabs use title case while keeping category ids and accessibility',()=>{for(const c of collections.filter(c=>c.id!=='collection:body')){const tabs=genderTabs(c,CATEGORY_DEFAULTS,[]);assert.deepEqual(tabs.map(t=>t.label),['Feminino','Masculino','Unissex']);assert.deepEqual(tabs.map(t=>t.id).sort(),[...c.categories].sort());}assert.match(read('lib/storefront.js'),/aria-pressed=\{active.id===t.id\}/);});
test('minimal tabs override the legacy accent-filled buttons and title ornament',()=>{const css=read('app/style.css').split('/* V21.17')[1];assert.match(css,/\.section-title:after\{display:none;content:none\}/);assert.match(css,/button\[aria-pressed=true\]\{background:transparent;[^}]+border:0/);assert.match(css,/button\[aria-pressed=true\]:after\{transform:scaleX\(1\)/);assert.match(css,/prefers-reduced-motion/);});
