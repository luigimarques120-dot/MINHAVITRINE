const filterKeys={brand:'marca',gender:'genero',concentration:'concentracao',category:'filtro_categoria',volume:'volume',min:'min',max:'max'};
export const catalogKeys=['categoria','busca','catalogo','ordenar','pagina',...Object.values(filterKeys)];
export const initialView=()=>({category:'',search:'',all:false,filters:Object.fromEntries(Object.keys(filterKeys).map(k=>[k,''])),sort:'default',page:1});
const sorts=new Set(['default','price-asc','price-desc','az','za']);
export function readCatalogView(params={}){
 const get=k=>{const v=typeof params?.get==='function'?params.get(k):params?.[k];return String(Array.isArray(v)?v[0]??'':v??'').slice(0,300)};
 const v=initialView();v.category=get('categoria');v.search=get('busca');v.all=get('catalogo')==='1';
 if(sorts.has(get('ordenar')))v.sort=get('ordenar');const n=Number(get('pagina'));if(Number.isSafeInteger(n)&&n>0)v.page=n;
 for(const [k,q] of Object.entries(filterKeys)){const value=get(q);v.filters[k]=['min','max','volume'].includes(k)&&value!==''&&(!Number.isFinite(Number(value))||Number(value)<0)?'':value;}
 if(!isCatalogView(v))return initialView();return v;
}
export const isCatalogView=v=>!!(v.category||v.search.trim()||v.all);
export function catalogUrl(path,view,current=''){
 const q=new URLSearchParams(current);for(const key of catalogKeys)q.delete(key);
 if(isCatalogView(view)){
  if(view.category)q.set('categoria',view.category);
  if(view.search.trim())q.set('busca',view.search);
  if(view.all)q.set('catalogo','1');
  for(const [k,key] of Object.entries(filterKeys))if(view.filters[k]!==''&&view.filters[k]!=null)q.set(key,view.filters[k]);
  if(view.sort!=='default'&&sorts.has(view.sort))q.set('ordenar',view.sort);
  if(view.page>1)q.set('pagina',String(view.page));
 }
 return path+(q.size?'?'+q.toString():'');
}
