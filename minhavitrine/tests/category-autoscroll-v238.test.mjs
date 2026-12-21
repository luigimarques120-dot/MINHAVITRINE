import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nextCategoryOffset,CATEGORY_INTERVAL_MS} from '../lib/category-autoscroll.mjs';
test('category auto advance is one measured card at 3 seconds, stops at end before restarting',()=>{
 assert.equal(CATEGORY_INTERVAL_MS,3000);
 const positions=[0,162,324,486,648];
 assert.equal(nextCategoryOffset(0,positions,460),162);
 assert.equal(nextCategoryOffset(162,positions,460),324);
 assert.equal(nextCategoryOffset(324,positions,460),460);
 assert.equal(nextCategoryOffset(460,positions,460),0);
 assert.equal(nextCategoryOffset(0,[0,100],0),0);
});
test('mobile-only rail keeps transparent artwork and uses measured viewport',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 assert.match(read('app/style.css').split('/* V21.28')[1],/@container\(max-width:700px\)[\s\S]*--kf-category-auto:1[\s\S]*100cqw/);
 assert.match(read('lib/category-circles.js'),/useEffect\(\(\)=>attachCategoryAutoscroll\(rail.current\)/);
 assert.match(read('lib/category-autoscroll.mjs'),/prefers-reduced-motion: reduce/);
});
test('category circle retains the original full-strength merchant accent',()=>{
 const css=readFileSync(new URL('../app/style.css',import.meta.url),'utf8');
 assert.match(css,/\.kf-category-disc\{[^}]*background:var\(--accent\)/);
 assert.doesNotMatch(css.split('/* V21.28')[1],/\.kf-category-disc|color-mix/);
});
