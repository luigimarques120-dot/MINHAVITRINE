const searchKey=v=>String(v||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('pt-BR').trim();
export function gallerySearch(items,q){const key=searchKey(q);return items.filter(x=>searchKey(x.title).includes(key));}
export function toggleGallery(ids,id,limit){if(ids.includes(id))return ids.filter(x=>x!==id);if(limit===1)return [id];return ids.length<limit?[...ids,id]:ids;}
