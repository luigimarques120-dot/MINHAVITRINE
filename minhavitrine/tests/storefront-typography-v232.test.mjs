import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const css=read('app/style.css').split('/* V21.22')[1].split('/* V21.23')[0];
test('typography is scoped to shared storefront, not just the home page',()=>{
 assert.ok(css);
 assert.match(css,/:is\(\.section-title,\.mv191-heading h2,\.mv192-filter-top h2,\.mv-bag-head h2\)/);
 assert.match(css,/font-size:var\(--kf-heading-size\);font-weight:var\(--kf-heading-weight\)/);
 assert.match(css,/\.section-title::after\{display:none;content:none\}/);
 assert.doesNotMatch(css,/\.kf-home/);
 assert.match(read('lib/storefront.js'),/related=\{rail\('Você também pode gostar'/);
});
test('brand and gender tabs share sizing, active state and theme accent',()=>{
 assert.match(css,/:is\(\.kf-brand-tabs,\.mv13-gender-shelf \.mv13-tabs\) button\{/);
 assert.match(css,/button\[aria-pressed=true\]::after\{transform:scaleX\(1\)\}/);
 assert.match(css,/background:var\(--accent\);transform:scaleX\(0\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
