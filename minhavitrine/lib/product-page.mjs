import {publicName} from './storefront-view.mjs';
export function productPath(slug,p,volume){const title=publicName(p.name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,75)||'perfume';return `/${encodeURIComponent(slug)}/produto/${title}--${encodeURIComponent(p.id)}`+(volume!=null&&Number.isFinite(Number(volume))&&Number(volume)>0?`?volume=${encodeURIComponent(volume)}`:'');}
export function productId(segment){return String(segment||'').split('--').pop();}
export function demoPrice(volume){const ml=Number(volume);return !Number.isFinite(ml)||ml<=0?149.90:Math.max(49,Math.round((69+ml*1.9)/10)*10-1)+.9;}
export function demoRows(rows){return rows.map(r=>({...r,price:demoPrice(r.variants?.volume_ml)}));}
export const demoSettings={color:'#6d28d9',background:'#ffffff',secondary_background:'#f5f1fc'};
const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—'};
export function descriptionBlocks(raw){return String(raw??'').replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi,'').replace(/<\s*br\s*\/?\s*>/gi,'\n').replace(/<\/(?:p|div|li|h[1-6]|section|ul|ol)\s*>/gi,'\n\n').replace(/<[^>]*>/g,'').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(all,key)=>{if(key[0]==='#'){const n=key[1]?.toLowerCase()==='x'?parseInt(key.slice(2),16):Number(key.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):all;}return entities[key.toLowerCase()]??all;}).replace(/\r/g,'').split(/\n\s*\n|\n/).map(t=>t.replace(/\s+/g,' ').trim()).filter(Boolean).flatMap(t=>{if(t.length<530)return [t];const sentences=t.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g);if(!sentences||sentences.join('').replace(/\s/g,'')!==t.replace(/\s/g,''))return [t];let out=[],chunk='';for(const sentence of sentences){if(chunk&&chunk.length+sentence.length>440){out.push(chunk.trim());chunk='';}chunk+=sentence;}if(chunk.trim())out.push(chunk.trim());return out;});}

// Keep source facts, grouping only explicit headings. Never infer notes or claims.
export function descriptionSections(raw){
 const blocks=descriptionBlocks(raw);
 const heading=/(^|\s|[.!?;])((?:sobre a fragrância|família olfativa|notas de topo|notas de coração|notas de fundo|notas de base|pirâmide olfativa|características(?: do produto)?|especificações(?: do produto)?|modo de aplicação|modo de uso|como usar|ingredientes principais|benefícios)\s*:)/gi;
 const out=[];let current={title:'',blocks:[]};
 function push(){if(current.blocks.length)out.push(current);current={title:'',blocks:[]}}
 for(const block of blocks){let from=0;heading.lastIndex=0;for(const m of block.matchAll(heading)){const end=m.index+m[1].length;const before=block.slice(from,end).trim();if(before)current.blocks.push(before);push();current.title=m[2].replace(/\s*:$/,'').trim();from=m.index+m[0].length;}const tail=block.slice(from).trim();if(tail)current.blocks.push(tail);}
 push();return out;
}
