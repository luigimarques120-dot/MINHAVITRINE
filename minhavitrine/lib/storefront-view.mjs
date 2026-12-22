// Presentation only: no changes to catalog identifiers, prices or stock.
export const searchKey=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function publicName(value){return String(value??'').replace(/\s*\[\d+\]\s*$/,'').replace(/^perfume\s+/i,'').trim();}
export function groupRows(rows){const map=new Map();for(const r of rows||[]){const p=r?.variants?.products;if(!p?.id)continue;if(!map.has(p.id))map.set(p.id,{...p,volumes:[]});const g=map.get(p.id);if(!g.volumes.some(v=>v.variant_id===r.variant_id))g.volumes.push(r);}return [...map.values()].map(p=>({...p,volumes:p.volumes.sort((a,b)=>Number(a.variants.volume_ml)-Number(b.variants.volume_ml))}));}
export function defaultVariant(p){return p.volumes.find(v=>Number(v.variants.volume_ml)===100&&v.stock!==0)||p.volumes.find(v=>v.stock!==0)||p.volumes[0];}
export function gallery(p,r){return [...new Set([...(r?.variants?.images||[]),...(p?.images||[])].filter(Boolean))].slice(0,4);}
function oneEdit(a,b){
 if(Math.abs(a.length-b.length)>1)return false;
 if(a.length>b.length)[a,b]=[b,a];let i=0,j=0,edits=0;
 while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++edits>1)return false;if(a.length===b.length)i++;j++;}return edits+(b.length-j)<=1;
}
export function matchesSearch(p,term){const hay=searchKey(`${p.name} ${p.brand} ${p.gender} ${p.concentration||''} ${p.volumes.map(v=>v.variants.volume_ml+' ml').join(' ')}`),needle=searchKey(term);if(hay.includes(needle))return true;const words=hay.split(/[^a-z0-9]+/);return needle.split(/\s+/).filter(Boolean).every(t=>hay.includes(t)||(t.length>=5&&/^[a-z]+$/.test(t)&&words.some(w=>oneEdit(t,w))));}
export function contrast(hex){const v=/^#[0-9a-f]{6}$/i.test(hex)?hex.slice(1):'ffffff';const l=[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*l[0]+.7152*l[1]+.0722*l[2]>.179?'#191919':'#ffffff';}
