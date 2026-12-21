import {validateNewStore} from './admin-stores-model.mjs';
// The caller must authorize an admin before invoking this workflow.
export async function createStoreWithOwner(input,{db,q,createUser,deleteUser},now=Date.now()){
 const v=validateNewStore(input,now);
 if((await db(`stores?slug=eq.${q(v.slug)}&select=id&limit=1`)).length)throw Error('Este endereço já está em uso. Escolha outro.');
 const user=await createUser(v.email,v.password);
 const id=user?.id;
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id||''))throw Error('Não foi possível confirmar a conta criada. Confira o Supabase Auth.');
 try{
  const rows=await db('stores','POST',{name:v.name,slug:v.slug,owner_id:id,plan:v.plan,active:true,expires_at:v.expires_at,settings:{whatsapp:v.whatsapp,onboarding:{version:2,states:{},finished:false}}});
  if(!rows?.[0]?.id)throw Error('Cadastro não confirmado');
  return rows[0];
 }catch{
  // An uncertain network response may have committed the insert. Reconcile before deleting.
  let found;try{found=await db(`stores?owner_id=eq.${q(id)}&select=*`);}catch{throw Error('Não foi possível confirmar o cadastro. Atualize a lista e confira o Supabase Auth antes de tentar novamente.');}
  const existing=found.find(s=>s.slug===v.slug);if(existing)return existing;
  if(found.length)throw Error('Conta criada com vínculo inesperado. Confira o Supabase antes de tentar novamente.');
  try{await deleteUser(id);}catch{throw Error('A loja não foi criada e a conta ficou pendente no Supabase Auth. Confira antes de repetir.');}
  throw Error('Não foi possível criar a loja. A conta nova foi removida; tente novamente.');
 }
}
