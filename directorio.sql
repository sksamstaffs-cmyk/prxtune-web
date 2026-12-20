begin;
create table public.prx_locales (
 propietario uuid primary key references public.profiles(id) on delete cascade,
 nombre text not null check(length(trim(nombre)) between 1 and 90),
 ciudad text not null check(length(trim(ciudad)) between 1 and 80),
 provincia text not null check(length(trim(provincia)) between 1 and 80),
 direccion text not null default '' check(length(direccion)<=150),
 telefono text not null default '' check(length(telefono)<=30),
 email text not null default '' check(length(email)<=120),
 activo boolean not null default false,
 check(length(trim(telefono))>0 or length(trim(email))>0)
);
alter table public.prx_locales enable row level security;
revoke all on public.prx_locales from public, anon, authenticated;
grant select,insert,update on public.prx_locales to authenticated;
create policy ficha_propia on public.prx_locales for all to authenticated
 using (propietario=auth.uid())
 with check (propietario=auth.uid() and exists(select 1 from public.profiles p where p.id=auth.uid() and (p.aprobado or p.is_admin)));
create function public.prx_directorio()
returns table(nombre text,ciudad text,provincia text,direccion text,telefono text,email text)
language sql stable security definer set search_path='' as $$
 select l.nombre,l.ciudad,l.provincia,l.direccion,l.telefono,l.email
 from public.prx_locales l join public.profiles p on p.id=l.propietario
 where l.activo and (p.aprobado or p.is_admin) order by l.provincia,l.ciudad,l.nombre
$$;
revoke all on function public.prx_directorio() from public;
grant execute on function public.prx_directorio() to anon,authenticated;
notify pgrst,'reload schema';
commit;
