import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const card=read('lib/store-product-card.js');
const grid=card.split('if(grid)return')[1].split(' return <article className="shelfcard mv184-home-card kf-product-card">')[0];
test('premium grid opens the product detail, including preview, instead of quick-add',()=>{
 assert.match(grid,/className="kf24-grid-buy" aria-label=\{`Comprar \$\{name\} — ver detalhes`\} \{\.\.\.previewLink\}/);
 assert.match(card,/onPreviewProduct\(p.id,offer/);
 assert.doesNotMatch(grid,/add\(r\)/);
 assert.match(card,/onClick=\{\(\)=>add\(r\)\}/);
});
test('grid respects unavailable stock, multiple volumes and price consultation',()=>{
 assert.match(grid,/soldOut\?<button[^>]*disabled/);
 assert.match(grid,/from\?'A partir de':chooseVolume\?'Escolha o volume'/);
 assert.match(grid,/price\(r.price\)/);
 assert.match(grid,/r.price==null\?'mv184-price-query'/);
});
test('home grid and results use new card, existing rail stays unchanged',()=>{
 assert.match(read('lib/storefront.js'),/grid=\{!rail\}/);
 assert.match(read('lib/catalog-results-panel.js'),/offer=\{offer\} grid slug=/);
 assert.match(read('lib/storefront.js'),/case 'categories':return <CategoryCircles/);
});
test('new grid has full-width theme-aware button and responsive catalog columns',()=>{
 const css=read('app/premium-v22.css').split('/* V24')[1];
 assert.match(css,/\.kf24-grid-buy\{[^}]*width:100%[^}]*min-height:38px[^}]*background:color-mix\(in srgb,var\(--accent,#96764e\) 18%,#fff\)[^}]*color:color-mix\(in srgb,var\(--accent,#96764e\) 45%,#000\)/s);
 assert.match(css,/\.mv191-grid\.kf-product-grid\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(css,/\.mv191-grid\.kf-product-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.doesNotMatch(css,/\.kf-product-rail/);
});

test('V25 soft premium button preserves full width and accessible states',()=>{
 const css=read('app/premium-v22.css').split('/* V24')[1];
 assert.match(css,/\.kf24-grid-buy\{[^}]*border-radius:999px[^}]*text-transform:none[^}]*box-shadow:none/s);
 assert.match(css,/\.kf24-grid-buy:disabled\{[^}]*cursor:not-allowed/);
 assert.match(css,/\.kf24-grid-buy:focus-visible\{[^}]*outline:2px solid currentColor/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(grid,/<span>Comprar<\/span>/);
});
