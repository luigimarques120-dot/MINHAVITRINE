export const categoryIds=['importados-masculinos','importados-femininos','arabes-masculinos','arabes-femininos','importados-unissex','arabes-unissex','body-splash','victorias-secret'];
export const unspecifiedGender='Não informado';
export function bodyCategoriesOnly(ids){return Array.isArray(ids)&&ids.length>0&&ids.every(id=>id==='body-splash'||id==='victorias-secret');}
export function validProductGender(gender,ids){return ['Masculino','Feminino','Unissex'].includes(gender)||(gender===unspecifiedGender&&bodyCategoriesOnly(ids));}
export function validateFolder(meta,files){
 if(!meta||typeof meta!=='object')throw Error('produto.json inválido');
 const name=String(meta.name||'').trim(),brand=String(meta.brand||'').trim();
 if(!name||name.length>180||!brand||brand.length>100)throw Error('Nome ou marca inválidos');
 if(!validProductGender(meta.gender,meta.category_ids))throw Error('Gênero inválido');
 if(!Array.isArray(meta.category_ids)||!meta.category_ids.length||meta.category_ids.some(x=>!categoryIds.includes(x)))throw Error('Categoria inválida');
 if(!Array.isArray(meta.variants)||!meta.variants.length||meta.variants.length>20)throw Error('Volumes inválidos');
 const variants=meta.variants.map(v=>{const volume_ml=Number(v.volume_ml);if(!Number.isFinite(volume_ml)||volume_ml<=0||volume_ml>5000)throw Error('Volume inválido');return {volume_ml,suggested_price:null};});
 if(new Set(variants.map(v=>v.volume_ml)).size!==variants.length)throw Error('Volumes repetidos');
 if(!Array.isArray(meta.files)||!meta.files.length||meta.files.length>4||new Set(meta.files).size!==meta.files.length||meta.files[0]!=='capa.webp')throw Error('Capa ou fotos inválidas');
 const images=meta.files.map(n=>{if(typeof n!=='string'||!/^[-\w.]+\.webp$/i.test(n))throw Error('Nome de arquivo inválido');const f=files.get(n);if(!f||!f.size||f.size>3*1024*1024)throw Error('Foto ausente ou maior que 3 MB: '+n);return f;});
 return {product:{name,brand,gender:meta.gender,concentration:String(meta.concentration||'').slice(0,80),description:String(meta.description||'').slice(0,4000),category_ids:[...new Set(meta.category_ids)],variants,images:[]},images};
}
