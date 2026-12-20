import test from 'node:test';import assert from 'node:assert/strict';
import {productPath,productId,demoPrice,demoRows,descriptionBlocks} from '../lib/product-page.mjs';
test('friendly URL retains product identifier',()=>{const path=productPath('demo',{id:'abc-123',name:'Perfume Éclat [99]'});assert.equal(path,'/demo/produto/eclat--abc-123');assert.equal(productId(path.split('/').at(-1)),'abc-123')});
test('illustrative prices do not mutate catalog rows',()=>{const rows=[{price:null,variants:{volume_ml:100}}];assert.ok(demoRows(rows)[0].price>0);assert.equal(rows[0].price,null);assert.ok(demoPrice(100)>demoPrice(30))});
test('descriptions preserve factual content and remove markup',()=>{assert.deepEqual(descriptionBlocks('<p>Uma fragrância floral &amp; fresca.</p><script>alert(1)</script><p>Notas de rosa.</p>'),['Uma fragrância floral & fresca.','Notas de rosa.']);assert.deepEqual(descriptionBlocks(null),[])});
