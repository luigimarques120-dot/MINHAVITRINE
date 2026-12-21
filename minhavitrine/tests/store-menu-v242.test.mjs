import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('the actual menu component loads and uses its dedicated stylesheet',()=>{
 const d=read('lib/store-menu-drawer.js'),s=read('lib/storefront.js');
 assert.match(d,/import styles from '\.\/store-menu-drawer\.module\.css'/);
 assert.match(d,/data-kf-menu-version="21\.32"/);
 assert.match(d,/styles\.drawer/);
 assert.equal((d.match(/styles\.row/g)||[]).length,3);
 assert.match(s,/import StoreMenuDrawer from '\.\/store-menu-drawer'/);
 assert.match(s,/<StoreMenuDrawer .*onSelect=\{go\}/);
});
test('the drawer typography is independent of global button styling',()=>{
 const c=read('lib/store-menu-drawer.module.css');
 assert.match(c,/\.drawer\[data-kf-menu-version="21\.32"\] \.row \{[^}]*min-height: 60px !important;[^}]*font-size: 17px !important;[^}]*text-transform: uppercase !important;/);
 assert.match(c,/\.row > span \{[^}]*font: inherit !important/);
 assert.match(c,/max-width: 360px/);
 assert.doesNotMatch(c,/\.storehead|\.hero-banner|\.kf-brand-tabs/);
});
