import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {premiumCardInfo,premiumCover,catalogAudit,auditCsv} from '../lib/premium-catalog.mjs';
import {fragranceLayout} from '../lib/fragrance-layout.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('grid title shortens redundant terms while preserving original data and perfume version',()=>{
 const p={id:1,name:'Árabe Al Noble Ameer de Lattafa EDP',brand:'Lattafa'};
 assert.deepEqual(premiumCardInfo(p),{name:'Al Noble Ameer',concentration:'Eau de Parfum'});
 assert.equal(p.name,'Árabe Al Noble Ameer de Lattafa EDP');
 assert.equal(premiumCardInfo({brand:'Dior',name:'Dior Homme EDT'}).name,'Dior Homme');
 assert.equal(premiumCardInfo({brand:'Dior',name:'Miss Dior Rose N’Roses EDT'}).name,'Miss Dior Rose N’Roses');
});
test('cover only changes when a bottle-only filename is explicit; originals untouched',()=>{
 const p={images:['https://a.com/box.jpg','https://a.com/frasco-sozinho.webp']};
 assert.equal(premiumCover(p),p.images[1]);assert.equal(p.images[0],'https://a.com/box.jpg');
 assert.equal(premiumCover({images:['/abc.jpg','/xyz.jpg']}),'/abc.jpg');
});
test('audit is read-only and distinguishes concentration; commercial lines excluded from public copy',()=>{
 const rows=[{id:1,brand:'Lattafa',name:'Árabe Al Noble Ameer de Lattafa EDP',description:'Notas de topo: Canela\nWhatsApp: 123'},{id:2,brand:'Lattafa',name:'Al Noble Ameer EDP'},{id:3,brand:'Lattafa',name:'Al Noble Ameer EDT'}];
 const snapshot=JSON.stringify(rows),issues=catalogAudit(rows);assert.equal(JSON.stringify(rows),snapshot);assert.equal(issues.filter(x=>x.tipo.includes('duplicidade')).length,2);assert.equal(issues.filter(x=>x.id===3).length,0);assert.match(auditCsv(issues),/WhatsApp/);
 const layout=fragranceLayout({product:rows[0]});assert.deepEqual(layout.pyramid,[{label:'Topo',value:'Canela'}]);assert.doesNotMatch(JSON.stringify(layout),/WhatsApp/);
 assert.match(auditCsv([{tipo:'=1+1'}]),/"'=1\+1"/);
});
test('shared store includes nav and preserves categories and settings; CSS loaded last',()=>{
 const s=read('lib/storefront.js');assert.match(s,/<StoreBottomNav/);assert.match(s,/case 'categories':return <CategoryCircles/);assert.match(s,/s.header_transparent/);assert.match(s,/s.product_layout/);assert.match(read('app/layout.js'),/premium-v22.css';\nimport '.\/premium-v26.css'/);assert.match(read('lib/store-bottom-nav.js'),/disabled=\{preview&&id==='bag'\}/);
});
