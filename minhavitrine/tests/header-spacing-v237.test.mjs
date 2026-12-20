import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../app/style.css',import.meta.url),'utf8');
test('mobile overlay header adds breathing room above search without changing desktop',()=>{
 const patch=css.split('/* V21.27 —')[1];
 assert.match(patch,/@container\(max-width:700px\)\s*\{\s*\.store\.kf-v20\.kf-home\.mv-header-overlay \.storehead\{row-gap:11px\}\s*\}/);
 assert.match(css,/37\.5cqw - var\(--header-height,106px\) - 8px/);
});
