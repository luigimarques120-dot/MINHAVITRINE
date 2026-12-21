import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../app/style.css',import.meta.url),'utf8');
const patch=css.split('/* V21.29 — mobile hero')[1].split('/* V21.29 — logo size')[0];
test('V21.29 adjusts only mobile overlay artwork, retains original canvas and logo spacing',()=>{
 assert.match(patch,/@container\(max-width:700px\)/);
 assert.match(patch,/\.kf-home\.mv-header-overlay/);
 assert.match(patch,/:not\(\.hero-v11-fallback\):not\(\.desktop-only-banner\):has\(>picture\)/);
 assert.match(patch,/--kf-mobile-hero-extra:min\(10cqw,40px\)/);
 assert.match(patch,/47\.5cqw - var\(--header-height,106px\) - 8px/);
 assert.doesNotMatch(patch,/row-gap|object-fit|object-position|position:sticky/);
 assert.match(css,/\.storehead\{row-gap:11px\}/);
});
