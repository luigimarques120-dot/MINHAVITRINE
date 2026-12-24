import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkoutInputError,preferredVariant,validCart,swipeDirection} from '../lib/vitrine-quality.mjs';
import {cartQuantity} from '../lib/storefront-v12.mjs';
import {catalogResults,emptyFilters} from '../lib/catalog-results.mjs';
import {productPath} from '../lib/product-page.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const v=(id,ml,price,stock=null)=>({variant_id:id,price,stock,variants:{volume_ml:ml}});
const p={id:'p',name:'Perfume Yara',brand:'Lattafa',volumes:[v('a',50,100),v('b',100,200)]};
test('selected filtered volume and price match the product link',()=>{const [r]=catalogResults([p],[],{...emptyFilters(),volume:'50'});assert.equal(r.row.price,100);assert.equal(r.preferredVolume,50);assert.equal(productPath('demo',p,r.preferredVolume),'/demo/produto/yara--p?volume=50');assert.equal(preferredVariant(p,50),p.volumes[0]);assert.equal(preferredVariant(p,'999'),null);assert.equal(preferredVariant(p,['100','50']),p.volumes[1]);});
test('price-only filter also preserves selected offer; no preferred volume for multiple matches',()=>{assert.equal(catalogResults([p],[],{...emptyFilters(),max:'120'})[0].preferredVolume,50);assert.equal(catalogResults([p],[],emptyFilters())[0].preferredVolume,null);assert.equal(productPath('demo',p,0),'/demo/produto/yara--p');});
test('checkout validates name and normalized phone before submitting',()=>{assert.match(checkoutInputError(' ','5599999999999'),/nome/);assert.match(checkoutInputError('Ana','123'),/WhatsApp/);assert.equal(checkoutInputError('Ana','+55 (98) 99999-9999'),'');});
test('restored cart removes obsolete and invalid entries and caps stock and API limits',()=>{assert.deepEqual(validCart([v('a',50,100,3),v('b',100,200),v('c',100,200,0),v('d',100,200)],{a:10,b:999,c:2,d:Infinity,old:2}),{a:3,b:99});assert.deepEqual(validCart([],null),{});assert.equal(Object.keys(validCart(Array.from({length:35},(_,i)=>v(String(i),100,1)),Object.fromEntries(Array.from({length:35},(_,i)=>[String(i),1])))).length,30);assert.equal(cartQuantity(99,1,null),99);});
test('hero changes only on a deliberate horizontal swipe',()=>{assert.equal(swipeDirection([150,30],[60,40]),1);assert.equal(swipeDirection([20,30],[100,40]),-1);assert.equal(swipeDirection([20,20],[90,150]),0);assert.equal(swipeDirection([20,20],[45,20]),0);assert.equal(swipeDirection(null,[20,20]),0);});
test('public and preview use same preferred variant and checkout lock',()=>{const s=read('lib/storefront.js');assert.match(s,/checkoutLock.current=true/);assert.match(s,/finally\{checkoutLock.current=false/);assert.match(s,/preferredVariant\(p,preview\?previewVolume/);assert.match(read('app/[slug]/page.js'),/preferredVolume=productSegment\?initialCatalog.volume/);assert.match(s,/function topOfStore\(\).*preview-frame/);assert.match(s,/case 'categories':return <CategoryCircles/);});
test('fallback image and related grid are shared; CSS loaded after prior versions',()=>{assert.match(read('lib/catalog-image.js'),/attempt===1&&transformed\?src:fallback/);assert.match(read('lib/store-product-card.js'),/<CatalogImage/);assert.match(read('lib/storefront.js'),/!action&&s.product_layout==='grid'/);assert.match(read('app/layout.js'),/premium-v26.css';\nimport '.\/vitrine-v27.css'/);assert.match(read('app/vitrine-v27.css'),/min-height:44px/);});

test('home gender carousels are bounded while collection links remain available',()=>{const s=read('lib/storefront.js');assert.match(s,/items.length\?shelf\(items.slice\(0,20\),true\)/);assert.match(s,/onClick=\{\(\)=>go\(active.id\)\}/);});
