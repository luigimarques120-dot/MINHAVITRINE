import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {demoSettings} from '../lib/product-page.mjs';
import {contrast} from '../lib/storefront-view.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('platform rebrand does not change authentication or ImageKit paths',()=>{
 assert.match(read('app/layout.js'),/https:\/\/www\.katalogofacil\.com/);
 assert.match(read('app/page.js'),/katalogo<span>fácil/);
 assert.match(read('lib/dashboard.js'),/katalogo<span>fácil/);
 assert.match(read('lib/server.js'),/ADMIN_LOGIN_USERNAME\|\|'MINHAVITRINE'/);
 assert.match(read('app/api/upload/route.js'),/\/MINHAVITRINE\//);
 assert.match(read('public/katalogofacil.svg'),/<svg/);
});
test('live stores and demo use shared home and preserve store theme variables',()=>{
 const route=read('app/[slug]/page.js'),store=read('lib/storefront.js'),css=read('app/style.css');
 assert.equal((route.match(/<Storefront /g)||[]).length,2);
 assert.match(store,/kf-v20 \$\{!showProducts&&!product\?'kf-home'/);
 assert.match(store,/'--accent':s\.color/);
 assert.match(store,/'--store-bg':s\.background/);
 assert.match(store,/Catálogo criado com <strong>Katalogo Fácil/);
 assert.match(css,/\.store\.kf-v20\.kf-home \.storebody/);
 assert.match(css,/\.store\.kf-v20 \.mv184-home-rail \.mv184-home-card/);
 assert.match(css,/\.store\.kf-v20 \.mv191-card/);
 assert.equal(contrast(demoSettings.color),'#ffffff');
});

test('V21.3 purple theme is scoped to public platform and demo',()=>{
 assert.equal(demoSettings.color,'#6d28d9');assert.equal(demoSettings.background,'#ffffff');assert.equal(demoSettings.secondary_background,'#f5f1fc');
 const css=read('app/style.css'),landing=read('app/landing.css'),page=read('app/page.js');
 assert.match(css,/\.store\.kf-v20\.mv18-demo\{--kf-home-bg:#f7f5fc/);
 assert.match(landing,/--green:#6d28d9;--green-dark:#210d42/);
 assert.match(page,/<Mockup products=\{products\} heroImage=\{config.heroImage\} logo=\{demoLogo\(config\)\}/);
 assert.match(page,/<footer className="kf21-footer".*<Brand dark logo=\{platformLogo\(config\)\}/);
 assert.match(read('public/katalogofacil.svg'),/#160b29/);
 assert.equal(readFileSync(new URL('../public/katalogofacil-header.webp',import.meta.url)).subarray(8,12).toString(),'WEBP');
});
