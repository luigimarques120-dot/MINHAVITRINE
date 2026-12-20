-- Migração aditiva. Execute uma vez antes do deploy V7.
create table if not exists public.mv_visual_assets (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('hero','category','promo','brand','logo','favicon','share','placeholder')),
 title text not null check(char_length(title) between 1 and 100),
 target text not null default '', image text not null, mobile text not null default '',
 position integer not null default 0 check(position between 0 and 10000),
 active boolean not null default true, is_default boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.mv_visual_assets enable row level security;
revoke all on public.mv_visual_assets from anon, authenticated;
grant select, insert, update, delete on public.mv_visual_assets to service_role;
