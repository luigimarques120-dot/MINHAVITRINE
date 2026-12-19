import 'server-only';
const env=()=>{const url=process.env.SUPABASE_URL?.replace(/\/$/,'');const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)throw Error('Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY');return {url,key};};
export async function db(path, method='GET',body,prefer='return=representation') {const {url,key}=env(); const r=await fetch(`${url}/rest/v1/${path}`,{method,headers:{apikey:key,Authorization:`Bearer ${key}`,'Content-Type':'application/json',Prefer:prefer},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'}); const t=await r.text();if(!r.ok){console.error('DB',r.status,t);throw Error('Falha no banco de dados');}return t?JSON.parse(t):null;}
export const q=encodeURIComponent;
export async function auth(token){if(!token)throw Error('Faça login');const {url}=env();const r=await fetch(`${url}/auth/v1/user`,{headers:{apikey:process.env.SUPABASE_ANON_KEY,Authorization:`Bearer ${token}`},cache:'no-store'});if(!r.ok)throw Error('Sessão inválida');const u=await r.json();const a=await db(`admins?user_id=eq.${q(u.id)}&select=user_id`);return {id:u.id,admin:a.length>0};}
export async function login(email,password){const {url}=env();const r=await fetch(`${url}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:process.env.SUPABASE_ANON_KEY,'Content-Type':'application/json'},body:JSON.stringify({email,password})});if(!r.ok)throw Error('Login inválido');return r.json();}
// The public username is only an alias. Supabase Auth verifies the password.
export async function adminLogin(username,password){
 const alias=(process.env.ADMIN_LOGIN_USERNAME||'MINHAVITRINE').trim().toUpperCase();
 const email=process.env.ADMIN_LOGIN_EMAIL?.trim();
 if(typeof username!=='string'||typeof password!=='string'||username.length>100||password.length>1024||username.trim().toUpperCase()!==alias||!email)throw Error('Usuário ou senha inválidos');
 const session=await login(email,password);
 const user=await auth(session.access_token);
 if(!user.admin)throw Error('Usuário ou senha inválidos');
 return session;
}
export function safeSettings(s){const o={}; if(s===null||typeof s!=='object'||Array.isArray(s))throw Error('Configuração inválida');for(const k of ['color','background'])if(k in s){if(!/^#[a-f0-9]{6}$/i.test(s[k]))throw Error('Cor inválida');o[k]=s[k];}for(const k of ['logo'])if(k in s)o[k]=url(s[k]);if('whatsapp'in s){const p=String(s.whatsapp).replace(/\D/g,'');if(p&&!/^\d{10,15}$/.test(p))throw Error('WhatsApp inválido');o.whatsapp=p;}if('notify_api'in s)o.notify_api=s.notify_api===true;if('announcements'in s){if(!Array.isArray(s.announcements)||s.announcements.length>6)throw Error('Até 6 anúncios');o.announcements=s.announcements.map(x=>str(x,140));}for(const k of ['banners','categories'])if(k in s){if(!Array.isArray(s[k])||s[k].length!==3)throw Error('Use exatamente 3 espaços');o[k]=s[k].map(x=>k==='banners'?{image:url(x.image),title:str(x.title,80)}:{image:url(x.image),name:str(x.name,60)});}return o;}
function str(v,max){if(typeof v!=='string'||v.length>max)throw Error('Texto inválido');return v.trim();}
function url(v){if(v==='')return '';if(typeof v!=='string'||v.length>1000)throw Error('URL inválida');let u;try{u=new URL(v);}catch{throw Error('URL inválida');}if(u.protocol!=='https:')throw Error('Use URL HTTPS');return v;}
export const money=v=>{if(v===null||v===''||v===undefined)return null;const n=Number(v);if(!Number.isFinite(n)||n<0||n>999999)throw Error('Preço inválido');return Math.round(n*100)/100;};
export async function library({brand='',search='',page=0}={}){let p='products?select=id,name,brand,gender,concentration,images,variants(id,volume_ml,suggested_price,images)&active=eq.true&order=name.asc'; if(brand)p+=`&brand=eq.${q(brand)}`;if(search)p+=`&name=ilike.${q('*'+search.replace(/[*,()]/g,'')+'*')}`;return db(p+`&limit=40&offset=${Math.max(0,Math.floor(Number(page)||0))*40}`);}
export async function allBrand(brand){let rows=[];for(let i=0;i<50;i++){let r=await library({brand,page:i});rows.push(...r);if(r.length<40)return rows;}throw Error('Marca muito grande; selecione por páginas');}
