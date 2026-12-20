import {sameBrand} from './visual-library.mjs';
const preferred=['Dior','Lattafa','Chanel','Armaf','Carolina Herrera','Afnan','Rabanne','Maison Alhambra','Versace','Rasasi','Jean Paul Gaultier','Al Haramain','Yves Saint Laurent','Al Wataniah'];
const aliases={'lattafa perfumes':'lattafa','paco rabanne':'rabanne','ysl':'yves saint laurent','christian dior':'dior'};
function priority(name){const key=name.trim().toLowerCase();const i=preferred.findIndex(p=>p.toLowerCase()===(aliases[key]||key));return i<0?preferred.length:i;}
export function brandCards(brands=[],images=[]){
 return brands.filter(Boolean).map(name=>({name,image:images.find(a=>typeof a.image==='string'&&a.image.trim()&&sameBrand(a.brand,name))?.image.trim()||''})).filter(c=>c.image).sort((a,b)=>priority(a.name)-priority(b.name)||a.name.localeCompare(b.name,'pt-BR'));
}
export function brandColumns(width){return width<=680?2:width<=960?4:7;}
export function brandPages(cards,columns){const size=Math.max(1,Math.floor(columns)||1);return Array.from({length:Math.ceil(cards.length/size)},(_,i)=>cards.slice(i*size,(i+1)*size));}
export function brandPageIndex(index,count){return count>0?((index%count)+count)%count:0;}
