import {sameBrand} from './visual-library.mjs';
const preferred=['Dior','Lattafa','Chanel','Armaf','Carolina Herrera','Afnan','Rabanne','Maison Alhambra','Versace','Rasasi','Jean Paul Gaultier','Al Haramain','Yves Saint Laurent','Al Wataniah'];
const aliases={'lattafa perfumes':'lattafa','paco rabanne':'rabanne','ysl':'yves saint laurent','christian dior':'dior'};
function priority(name){const key=name.trim().toLowerCase();const i=preferred.findIndex(p=>p.toLowerCase()===(aliases[key]||key));return i<0?preferred.length:i;}
// Keep logos first, alternate prominent houses, then sort the remaining names.
export function brandCards(brands=[],images=[]){
 return brands.filter(Boolean).map(name=>({name,image:images.find(a=>a.image&&sameBrand(a.brand,name))?.image||''})).sort((a,b)=>Number(Boolean(b.image))-Number(Boolean(a.image))||priority(a.name)-priority(b.name)||a.name.localeCompare(b.name,'pt-BR'));
}
export function brandScrollState(left,width,total){const max=Math.max(0,total-width);return {prev:left>2,next:max-left>2};}
// Three identical sequences: move to the equivalent point in the middle copy.
export function brandLoopPosition(left,cycle){if(!(cycle>0))return left;return cycle+((left%cycle)+cycle)%cycle;}
export function brandLoopDelta(elapsed,remainder=0,speed=24){const total=remainder+Math.min(50,Math.max(0,elapsed))*speed/1000;const pixels=Math.floor(total);return {pixels,remainder:total-pixels};}
