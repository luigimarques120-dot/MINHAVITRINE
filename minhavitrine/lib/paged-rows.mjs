// Read complete, deterministically ordered pages. Never silently return a partial catalog.
export async function readAllPages(fetchPage,{size=500,maxPages=1000}={}){
 const rows=[];let offset=0;
 for(let i=0;i<maxPages;i++){
  const page=await fetchPage(offset,size);
  if(!Array.isArray(page)||page.length>size)throw Error('Resposta de paginação inválida');
  if(!page.length)return rows;
  rows.push(...page);offset+=page.length;
 }
 throw Error('Limite de paginação atingido; tente novamente ou reduza a seleção.');
}
// Keep every purchasable variant for the cart. Only the selected product needs a full description.
export function mergeProductDetails(rows,details){
 const byId=new Map(details.map(r=>[r.variant_id,r]));
 return rows.map(r=>byId.get(r.variant_id)||r);
}
