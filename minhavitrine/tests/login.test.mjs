import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=(await readFile(new URL('../lib/server.js',import.meta.url),'utf8')).replace("import 'server-only';",'').replace("'./merchant-simple.mjs'",JSON.stringify(new URL('../lib/merchant-simple.mjs',import.meta.url).href)).replace("'./merchant-login.mjs'",JSON.stringify(new URL('../lib/merchant-login.mjs',import.meta.url).href)).replace("'./benefits.mjs'",JSON.stringify(new URL('../lib/benefits.mjs',import.meta.url).href)).replace("'./announcement-model.mjs'",JSON.stringify(new URL('../lib/announcement-model.mjs',import.meta.url).href)).replace("'./merchant-library-policy.mjs'",JSON.stringify(new URL('../lib/merchant-library-policy.mjs',import.meta.url).href));
const {adminLogin,merchantLogin,loginError,safeSettings,createMerchantUser,changeOwnPassword}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const response=(status,body)=>new Response(JSON.stringify(body),{status});
test('login admin e diagnósticos simulados',async()=>{
const oldFetch=globalThis.fetch;
Object.assign(process.env,{SUPABASE_URL:' https://test.supabase.co/ ',SUPABASE_ANON_KEY:' anon ',SUPABASE_SERVICE_ROLE_KEY:' role ',ADMIN_LOGIN_USERNAME:'MINHAVITRINE',ADMIN_LOGIN_EMAIL:' admin@example.test '});
try{
let count=0;globalThis.fetch=async(url,options)=>{count++;if(count===1){assert.equal(url,'https://test.supabase.co/auth/v1/token?grant_type=password');assert.equal(options.headers.apikey,'anon');assert.equal(JSON.parse(options.body).email,'admin@example.test');return response(200,{access_token:'test-token'});}if(count===2)return response(200,{id:'test-id'});return response(200,[{user_id:'test-id'}]);};
assert.equal((await adminLogin('minhavitrine','test')).access_token,'test-token');
await assert.rejects(adminLogin('wrong','test'),e=>e.code==='ALIAS');
globalThis.fetch=async()=>response(400,{error_code:'invalid_credentials'});await assert.rejects(adminLogin('MINHAVITRINE','test'),e=>e.code==='CREDENCIAIS'&&loginError(e).status===401);
globalThis.fetch=async()=>{throw new Error('network');};await assert.rejects(adminLogin('MINHAVITRINE','test'),e=>e.code==='CONEXAO_SUPABASE'&&loginError(e).status===503);
count=0;globalThis.fetch=async()=>++count===1?response(200,{access_token:'token'}):count===2?response(200,{id:'test-id'}):response(200,[]);await assert.rejects(adminLogin('MINHAVITRINE','test'),e=>e.code==='SEM_PERMISSAO');
count=0;globalThis.fetch=async()=>++count===1?response(200,{access_token:'token'}):count===2?response(200,{id:'test-id'}):response(403,{});await assert.rejects(adminLogin('MINHAVITRINE','test'),e=>e.code==='BANCO_403'&&loginError(e).status===503);
}finally{globalThis.fetch=oldFetch;}
});

test("benefícios são aceitos e validados pelo servidor",()=>{const b={id:"custom",icon:"gem",title:"Seleção especial",subtitle:"Descubra mais",visible:false};assert.deepEqual(safeSettings({benefits:[b]}),{benefits:[b]});assert.deepEqual(safeSettings({benefits:[]}),{benefits:[]});assert.throws(()=>safeSettings({benefits:[{...b,icon:"invalid"}]}));});

test('merchant header settings persist and reject unsafe logo URL',()=>{assert.deepEqual(safeSettings({logo_overlay:'https://example.com/white.webp',header_transparent:false}),{logo_overlay:'https://example.com/white.webp',header_transparent:false});assert.throws(()=>safeSettings({logo_overlay:'javascript:alert(1)'}));});

test('merchant alias login and existing email both go through Supabase Auth',async()=>{
 const oldFetch=globalThis.fetch;const calls=[];
 try{globalThis.fetch=async(url,options)=>{calls.push(JSON.parse(options.body));return response(200,{access_token:'test-token'})};
 assert.equal((await merchantLogin(' Loja-123 ','Senha123!')).access_token,'test-token');
 await merchantLogin('cliente@example.com','Senha123!');
 assert.deepEqual(calls,[{email:'loja-123@acesso.katalogofacil.com',password:'Senha123!'},{email:'cliente@example.com',password:'Senha123!'}]);
 await assert.rejects(merchantLogin('x','Senha123!'),e=>e.code==='CREDENCIAIS');assert.equal(calls.length,2);
 }finally{globalThis.fetch=oldFetch;}
});
test('admin creates confirmed internal auth account with service role',async()=>{
 const oldFetch=globalThis.fetch;
 try{globalThis.fetch=async(url,options)=>{assert.match(url,/auth\/v1\/admin\/users$/);assert.equal(options.headers.apikey,'role');assert.deepEqual(JSON.parse(options.body),{email:'loja-123@acesso.katalogofacil.com',password:'Senha123!',email_confirm:true});return response(200,{id:'test-id'})};assert.equal((await createMerchantUser('loja-123@acesso.katalogofacil.com','Senha123!')).id,'test-id');}finally{globalThis.fetch=oldFetch;}
});

test('password change reauthenticates the current user and sends only the new password to Auth',async()=>{const old=globalThis.fetch;let calls=[];try{globalThis.fetch=async(url,options)=>{calls.push({url,options});if(calls.length===1)return response(200,{id:'owner',email:'loja@acesso.katalogofacil.com'});if(calls.length===2)return response(200,{user:{id:'owner'},access_token:'fresh'});return response(200,{id:'owner'})};await changeOwnPassword('current-token','old-password','new-password');assert.equal(calls.length,3);assert.equal(calls[2].options.method,'PUT');assert.equal(calls[2].options.headers.Authorization,'Bearer fresh');assert.deepEqual(JSON.parse(calls[2].options.body),{password:'new-password'});calls=[];globalThis.fetch=async()=>{calls.push(1);return calls.length===1?response(200,{id:'owner',email:'loja@acesso.katalogofacil.com'}):response(400,{error_code:'invalid_credentials'})};await assert.rejects(changeOwnPassword('token','wrong','new-password'),/Senha atual incorreta/);assert.equal(calls.length,2);}finally{globalThis.fetch=old}});

test('V23: server persists both product layouts and header switch, rejects invalid layout',()=>{
 for(const product_layout of ['grid','carousel'])assert.deepEqual(safeSettings({product_layout,header_transparent:false}),{product_layout,header_transparent:false});
 for(const product_layout of ['other',null,{},true])assert.throws(()=>safeSettings({product_layout}),/Layout de produtos inválido/);
});
