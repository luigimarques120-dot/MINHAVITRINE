-- Execute no SQL Editor antes do deploy. Não modifica produtos, variantes ou lojas.
begin;
create table if not exists public.mv_fragrance_profiles (
 product_id uuid primary key references public.products(id) on delete cascade,
 profile jsonb not null default '{}'::jsonb check(jsonb_typeof(profile)='object'),
 published boolean not null default false,
 updated_at timestamptz not null default now()
);
create table if not exists public.mv_note_images (
 note_key text primary key check(length(note_key) between 1 and 100),
 label text not null check(length(label) between 1 and 100),
 image text not null check(length(image)<=1000 and image like 'https://%')
);
alter table public.mv_fragrance_profiles enable row level security;
alter table public.mv_note_images enable row level security;
revoke all on public.mv_fragrance_profiles, public.mv_note_images from anon, authenticated;
grant select,insert,update,delete on public.mv_fragrance_profiles, public.mv_note_images to service_role;
notify pgrst, 'reload schema';
commit;
