// Reserved internal alias namespace. Never use this domain for real mailboxes.
export const MERCHANT_ALIAS_DOMAIN='acesso.katalogofacil.com';
export function normalizeUsername(value){
 if(typeof value!=='string')return '';
 const username=value.trim().toLowerCase();
 return /^[a-z0-9][a-z0-9_-]{2,49}$/.test(username)?username:'';
}
export function merchantAlias(value){const username=normalizeUsername(value);return username?`${username}@${MERCHANT_ALIAS_DOMAIN}`:'';}
export function merchantLoginEmail(value){
 if(typeof value!=='string')return '';
 const identifier=value.trim();
 if(identifier.includes('@'))return identifier.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)?identifier:'';
 return merchantAlias(identifier);
}
export function suggestUsername(name){return String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40).replace(/-+$/,'');}
function randomIndex(max,cryptoSource){const b=new Uint8Array(1),limit=256-256%max;do{cryptoSource.getRandomValues(b);}while(b[0]>=limit);return b[0]%max;}
export function generateUsername(name,cryptoSource=globalThis.crypto){const base=suggestUsername(name)||'loja';const alphabet='abcdefghjkmnpqrstuvwxyz23456789';return base+'-'+Array.from({length:6},()=>alphabet[randomIndex(alphabet.length,cryptoSource)]).join('');}
export function generatePassword(cryptoSource=globalThis.crypto){
 const groups=['ABCDEFGHJKLMNPQRSTUVWXYZ','abcdefghjkmnpqrstuvwxyz','23456789','!@#%+-_'];
 const alphabet=groups.join('');const chars=groups.map(g=>g[randomIndex(g.length,cryptoSource)]);
 while(chars.length<18)chars.push(alphabet[randomIndex(alphabet.length,cryptoSource)]);
 for(let i=chars.length-1;i>0;i--){const j=randomIndex(i+1,cryptoSource);[chars[i],chars[j]]=[chars[j],chars[i]];}
 return chars.join('');
}
