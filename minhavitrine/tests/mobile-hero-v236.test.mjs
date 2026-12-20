import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../app/style.css',import.meta.url),'utf8').split('/* V21.26 —')[1];
test('mobile hero preserves bottom-aligned original canvas and bounds crop by measured header',()=>{
 assert.match(css,/@container\(max-width:700px\)/);
 assert.match(css,/37\.5cqw - var\(--header-height,106px\) - 8px/);
 assert.match(css,/height:calc\(125cqw - var\(--kf-mobile-hero-crop\)\)/);
 assert.match(css,/inset:auto 0 0;height:125cqw/);
 assert.match(css,/object-fit:contain;object-position:center bottom/);
 assert.match(css,/:not\(\.hero-v11-fallback\):not\(\.desktop-only-banner\)/);
});
test('mobile hero controls only apply to overlay home',()=>{
 assert.match(css,/\.kf-home\.mv-header-overlay/);
 assert.match(css,/hero-dots\{position:absolute/);
 assert.match(css,/store-search input\{min-height:36px;padding-block:5px;font-size:16px/);
});
