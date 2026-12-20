// Filename suggestions are editable; only unambiguous catalog matches are automatic.
export const fileStem = name => String(name||'').replace(/\.[^.]+$/, '').trim();
export const textKey = value => String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const brandAliases = {'ysl':['Yves Saint Laurent'],'yves saint laurent':['YSL'],'pacorabanne':['Rabanne'],'rabanne':['Paco Rabanne'],'dolce gabbana':['Dolce & Gabbana','Dolce e Gabbana'],'victorias secret':["Victoria's Secret"]};
export function suggestBrand(filename,brands=[]){
 const stem=fileStem(filename).replace(/(^logo[-_ ]+|[-_ ]+logo$)/gi,'');
 const key=textKey(stem); const exact=brands.filter(b=>textKey(b)===key);
 if(exact.length===1)return {name:exact[0],matched:true};
 const aliases=Object.entries(brandAliases).filter(([k])=>textKey(k)===key).flatMap(([,v])=>v.map(textKey));
 const candidates=brands.filter(b=>aliases.includes(textKey(b)));
 if(!exact.length&&candidates.length===1)return {name:candidates[0],matched:true};
 return {name:stem.replace(/[-_]+/g,' ').trim(),matched:false};
}
export function bannerName(filename){const stem=fileStem(filename).replace(/\s*\(\d+\)$/,'').replace(/[-_ ]+\d{3,4}[x×]\d{3,4}$/i,'');const mobile=/[-_ ]mobile$/i.test(stem);return {name:stem.replace(/[-_ ](?:desktop|pc|mobile)$/i,'').replace(/[-_]+/g,' ').trim(),mobile};}
export function validFile(file){return !!file&&file.size>0&&file.size<=3*1024*1024&&/\.(jpe?g|png|webp)$/i.test(file.name);}
export function existingAsset(assets,kind,title,target){return assets.find(a=>a.active!==false&&a.kind===kind&&textKey(kind==='brand'?a.target:a.title)===textKey(kind==='brand'?target:title));}
