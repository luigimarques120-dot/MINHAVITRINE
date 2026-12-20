import {matchesCategory} from './vitrine-config.mjs';
export const collections=[{id:'collection:importados',name:'PERFUMES INTERNACIONAIS',categories:['importados-masculinos','importados-femininos','importados-unissex']},{id:'collection:arabes',name:'PERFUMES ÁRABES',categories:['arabes-masculinos','arabes-femininos','arabes-unissex']},{id:'collection:body',name:'Fragrâncias para o dia a dia',categories:['body-splash','victorias-secret']}];
export function collectionMatch(p,id,cats){const c=collections.find(x=>x.id===id);return !!c&&cats.some(x=>x.visible!==false&&c.categories.includes(x.id)&&matchesCategory(p,x.id,x.name));}
export function genderTabs(collection,cats,items){return ['feminino','masculino','unissex'].map(g=>{const suffix=g==='feminino'?'femininos':g==='masculino'?'masculinos':'unissex';const id=collection.categories.find(c=>c.endsWith(suffix));const cat=cats.find(c=>c.id===id&&c.visible!==false);return {id,label:g==='feminino'?'Feminino':g==='masculino'?'Masculino':'Unissex',enabled:!!cat,items:cat?items.filter(p=>matchesCategory(p,cat.id,cat.name)):[]};});}
// Keep an explicitly selected visible tab even when empty, rather than silently switching back.
export function activeGenderTab(tabs,selected){return tabs.find(t=>t.enabled&&t.id===selected)||tabs.find(t=>t.enabled&&t.items.length)||tabs.find(t=>t.enabled)||null;}
export function homeShelves(products,cats,featuredIds=[],enabled=true,limit=20){
 const visibleCats=cats.filter(c=>c.visible!==false);
 const source=visibleCats.length?products.filter(p=>visibleCats.some(c=>matchesCategory(p,c.id,c.name))):cats.length?[]:products;
 const unique=items=>[...new Map(items.map(p=>[p.id,p])).values()];
 const selected=source.filter(p=>featuredIds.includes(p.id));
 const featured=enabled?unique(selected.length?selected:source.slice(0,Math.min(10,Math.ceil(source.length/3)))).slice(0,limit):[];
 // Featured is an independent merchandising shelf. Never remove its products from the category tabs.
 const shelves=collections.map(c=>{const eligible=unique(source.filter(p=>collectionMatch(p,c.id,visibleCats)));return {...c,items:c.id==='collection:body'?eligible.slice(0,limit):eligible};});
 const custom=unique(source.filter(p=>!collections.some(c=>collectionMatch(p,c.id,visibleCats)))).slice(0,limit);
 if(custom.length)shelves.push({id:'',name:'Explore nossa seleção',items:custom});
 return {featured,shelves:shelves.filter(s=>s.items.length)};
}
// A demonstração apresenta a estrutura mesmo antes de receber produtos reais.
export function demoShelves(shelves,cats){
 const byId=new Map(shelves.map(s=>[s.id,s]));
 const result=collections.filter(c=>c.id!=='collection:body'&&cats.some(x=>x.visible!==false&&c.categories.includes(x.id))).map(c=>byId.get(c.id)||{...c,items:[]});
 return [...result,...shelves.filter(s=>!result.some(r=>r.id===s.id))];
}
