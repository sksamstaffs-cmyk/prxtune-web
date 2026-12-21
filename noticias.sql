begin;
create table public.prx_noticias(
  id uuid primary key default gen_random_uuid(),
  titulo text not null check(length(trim(titulo)) between 1 and 130),
  categoria text not null default 'Novedades',
  contenido text not null check(length(trim(contenido)) between 1 and 6000),
  fecha date not null default current_date,
  publicada boolean not null default false
);
alter table public.prx_noticias enable row level security;
revoke all on public.prx_noticias from public,anon,authenticated;
grant select on public.prx_noticias to anon,authenticated;
grant insert,update,delete on public.prx_noticias to authenticated;
create policy lectura_publicada on public.prx_noticias for select to anon,authenticated using(publicada);
create policy gestion_boss on public.prx_noticias for all to authenticated using(public.is_admin()) with check(public.is_admin());
notify pgrst,'reload schema';
commit;
