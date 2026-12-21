// Keep menu navigation tied to the same category identifiers as the storefront.
const families=[['importados','Perfumes internacionais'],['arabes','Perfumes árabes']];
const genders=[['femininos','Femininos'],['masculinos','Masculinos'],['unissex','Unissex']];
export function menuGroups(categories=[],brands=[]){
 const visible=categories.filter(c=>c.visible!==false);
 const used=new Set();
 const result=[];
 for(const [origin,label] of families){
  const children=genders.flatMap(([suffix,name])=>{const c=visible.find(x=>x.id===`${origin}-${suffix}`);if(!c)return [];used.add(c.id);return [{id:c.id,label:name}];});
  if(children.length)result.push({id:`collection:${origin}`,label,children});
 }
 for(const c of visible){if(!used.has(c.id))result.push({id:c.id,label:c.name});}
 const names=[...new Set(brands.filter(b=>typeof b==='string'&&b.trim()))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 if(names.length)result.push({id:'menu:brands',label:'Compre por marcas',children:names.map(b=>({id:`brand:${b}`,label:b}))});
 return result;
}
