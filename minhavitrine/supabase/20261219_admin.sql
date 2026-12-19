-- MinhaVitrine: conceder acesso administrativo a uma conta Auth existente.
-- Execute somente no projeto MinhaVitrine, após schema.sql.
-- Antes: crie/confirme o usuário em Authentication > Users.
-- Substitua SEU_EMAIL_AQUI pelo e-mail exato da conta criada.
-- Não insira sua senha neste arquivo.
BEGIN;
DO $$
DECLARE
  v_email text := 'SEU_EMAIL_AQUI';
  v_user_id uuid;
BEGIN
  SELECT id INTO STRICT v_user_id
  FROM auth.users WHERE lower(email) = lower(trim(v_email));
  INSERT INTO public.admins (user_id) VALUES (v_user_id)
  ON CONFLICT (user_id) DO NOTHING;
EXCEPTION WHEN no_data_found THEN
  RAISE EXCEPTION 'Usuário não encontrado. Crie a conta no Auth e informe o e-mail correto.';
END $$;
COMMIT;
SELECT u.email, 'ADMIN' AS permissao FROM public.admins a
JOIN auth.users u ON u.id = a.user_id;
