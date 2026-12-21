import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../app/style.css',import.meta.url),'utf8').split('/* V21.31 —')[1];
test('drawer typography is readable and scoped to storefront menu',()=>{
 assert.match(css,/\.store\.kf-v20 \.kf-menu-row\{[^}]*min-height:57px[^}]*font-size:16px[^}]*text-transform:uppercase/);
 assert.match(css,/\.kf-menu-support \.kf-menu-row\{font-size:16px\}/);
 assert.match(css,/max-width:360px/);
 assert.doesNotMatch(css,/\.storehead|\.hero-banner|\.kf-brand-tabs/);
});
