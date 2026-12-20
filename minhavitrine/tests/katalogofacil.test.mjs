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
