import {homeCardOffer} from './home-card.mjs';
import {matchesCategory} from './vitrine-config.mjs';
import {publicName,searchKey} from './storefront-view.mjs';
export const emptyFilters=()=>({brand:'',gender:'',concentration:'',category:'',volume:'',min:'',max:''});
export const activeFilters=f=>Object.values(f).filter(v=>v!=='').length;
const numeric=v=>v!=null&&String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
export function catalogResults(products,cats,f=emptyFilters(),sort='default',search=''){
 const min=numeric(f.min),max=numeric(f.max);
 const hasRange=min!==null||max!==null;
 const result=[];
 for(const p of products){
  if(f.brand&&p.brand!==f.brand||f.gender&&searchKey(p.gender)!==searchKey(f.gender)||f.concentration&&p.concentration!==f.concentration)continue;
  if(f.category&&!cats.some(c=>c.id===f.category&&c.visible!==false&&matchesCategory(p,c.id,c.name)))continue;
  const volumes=p.volumes.filter(v=>{const price=numeric(v.price);return (!f.volume||String(v.variants.volume_ml)===f.volume)&&(!hasRange||(price!==null&&(min===null||price>=min)&&(max===null||price<=max)));});
  if(!volumes.length)continue;
  const offer=homeCardOffer({...p,volumes});
  result.push({p,...offer,chooseVolume:p.volumes.length>1,preferredVolume:volumes.length===1&&p.volumes.length>1?volumes[0].variants.volume_ml:null});
 }
 const price=x=>numeric(x.row?.price);
 if(sort==='price-asc'||sort==='price-desc')result.sort((a,b)=>{const x=price(a),y=price(b);if(x===null)return y===null?0:1;if(y===null)return -1;return sort==='price-asc'?x-y:y-x;});
 if(sort==='az'||sort==='za')result.sort((a,b)=>publicName(a.p.name).localeCompare(publicName(b.p.name),'pt-BR')*(sort==='za'?-1:1));
 if(sort==='default'&&searchKey(search)){const q=searchKey(search);const rank=p=>{const name=searchKey(publicName(p.name)),brand=searchKey(p.brand);return name===q?0:name.startsWith(q)?1:brand===q?2:name.includes(q)?3:brand.includes(q)?4:5;};result.sort((a,b)=>rank(a.p)-rank(b.p));}
 return result;
}
export function catalogOptions(products){
 const strings=k=>[...new Set(products.map(p=>p[k]).filter(v=>typeof v==='string'&&v.trim()))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 return {brands:strings('brand'),genders:strings('gender'),concentrations:strings('concentration'),volumes:[...new Set(products.flatMap(p=>p.volumes.map(v=>Number(v.variants.volume_ml))).filter(v=>Number.isFinite(v)&&v>0))].sort((a,b)=>a-b)};
}
