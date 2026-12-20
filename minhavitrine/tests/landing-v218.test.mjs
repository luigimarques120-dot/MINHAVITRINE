import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('sales page explicitly opts into light header with no obsolete dark overrides',()=>{const p=read('app/page.js'),c=read('app/landing.css');assert.match(p,/className="kf21 kf21-sales-light"/);assert.match(p,/className="kf21-header" style=\{\{background:"#ffffff"/);assert.match(c,/\.kf21\.kf21-sales-light > \.kf21-header\{background:#fff !important/);assert.doesNotMatch(c,/\.kf21 \.kf21-header\{background:#160b29/);assert.match(c,/\.kf21\.kf21-sales-light > \.kf21-header \.kf21-login\{color:#21102f !important/);assert.doesNotMatch(read('lib/storefront.js'),/kf21-sales-light/)});
