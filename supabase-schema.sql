-- =====================================================================
-- PRX Tune · esquema de base de datos para Supabase
-- Pegar entero en Supabase > SQL Editor > New query > Run
-- =====================================================================

-- ---------- Perfiles de miembros ----------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  nombre     text,
  telefono   text,
  is_admin   boolean not null default false,
  aprobado   boolean not null default false,
  created_at timestamptz not null default now()
);

-- Crea el perfil automáticamente al dar de alta un usuario
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- prxtunes@gmail.com es el admin: entra aprobado y con permisos de admin
  insert into public.profiles (id, email, nombre, telefono, is_admin, aprobado)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)),
          new.raw_user_meta_data->>'telefono',
          lower(new.email) = 'prxtunes@gmail.com',
          lower(new.email) = 'prxtunes@gmail.com')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ¿El usuario conectado está validado por el admin?
create or replace function public.is_aprobado()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select aprobado from public.profiles where id = auth.uid()), false)
$$;

-- ¿El usuario conectado es admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

alter table public.profiles enable row level security;

drop policy if exists "perfil propio o admin" on public.profiles;
create policy "perfil propio o admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "admin edita perfiles" on public.profiles;
create policy "admin edita perfiles" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- ---------- Trabajos (calendario + archivo) ----------
create table if not exists public.trabajos (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  fecha        date not null,
  hora         time not null,
  matricula    text not null,
  coche        text not null,
  motor        text,
  ecu          text,
  tipo         text not null,
  notas        text,
  estado       text not null default 'pendiente' check (estado in ('pendiente', 'hecho')),
  archivo_ori  text,
  archivo_mod  text,
  created_at   timestamptz not null default now(),
  -- Franjas: mañana 9:00-14:00 y tarde 16:00-19:00, de hora en hora
  constraint hora_valida check (hora in ('09:00','10:00','11:00','12:00','13:00','16:00','17:00','18:00')),
  -- Un trabajo por franja (quitar esta línea si se atienden varios coches a la vez)
  constraint franja_unica unique (fecha, hora)
);

create index if not exists trabajos_user_idx  on public.trabajos (user_id);
create index if not exists trabajos_fecha_idx on public.trabajos (fecha);

-- Un miembro no puede cambiar el estado ni el archivo modificado; solo el admin
create or replace function public.proteger_trabajo()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.estado      := old.estado;
    new.archivo_mod := old.archivo_mod;
    new.user_id     := old.user_id;
  end if;
  return new;
end $$;

drop trigger if exists trabajos_proteger on public.trabajos;
create trigger trabajos_proteger before update on public.trabajos
  for each row execute function public.proteger_trabajo();

alter table public.trabajos enable row level security;

drop policy if exists "ver trabajos propios o admin" on public.trabajos;
create policy "ver trabajos propios o admin" on public.trabajos
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "crear trabajos" on public.trabajos;
create policy "crear trabajos" on public.trabajos
  for insert with check ((user_id = auth.uid() and public.is_aprobado()) or public.is_admin());

drop policy if exists "editar trabajos" on public.trabajos;
create policy "editar trabajos" on public.trabajos
  for update using (user_id = auth.uid() or public.is_admin());

drop policy if exists "borrar trabajos" on public.trabajos;
create policy "borrar trabajos" on public.trabajos
  for delete using (public.is_admin() or (user_id = auth.uid() and estado = 'pendiente'));

-- Franjas ocupadas (sin datos del cliente) para que cada miembro vea qué horas están libres
create or replace function public.ocupados(desde date, hasta date)
returns table (fecha date, hora time)
language sql stable security definer set search_path = public as $$
  select t.fecha, t.hora from public.trabajos t
  where public.is_aprobado() and t.fecha between desde and hasta
$$;

-- ---------- Solicitudes del formulario público ----------
create table if not exists public.solicitudes (
  id         bigint generated always as identity primary key,
  nombre     text not null check (char_length(nombre) between 1 and 120),
  email      text not null check (char_length(email) between 3 and 200),
  telefono   text check (char_length(telefono) <= 40),
  coche      text check (char_length(coche) <= 300),
  mensaje    text check (char_length(mensaje) <= 2000),
  created_at timestamptz not null default now()
);

alter table public.solicitudes enable row level security;

drop policy if exists "cualquiera envia solicitud" on public.solicitudes;
create policy "cualquiera envia solicitud" on public.solicitudes
  for insert to anon, authenticated with check (true);

drop policy if exists "admin lee solicitudes" on public.solicitudes;
create policy "admin lee solicitudes" on public.solicitudes
  for select using (public.is_admin());

drop policy if exists "admin borra solicitudes" on public.solicitudes;
create policy "admin borra solicitudes" on public.solicitudes
  for delete using (public.is_admin());

-- ---------- Almacenamiento privado de archivos (.bin, .ori, .mod...) ----------
-- Ruta de cada archivo: <id del miembro>/<id del trabajo>/<nombre>
insert into storage.buckets (id, name, public, file_size_limit)
values ('archivos', 'archivos', false, 52428800)
on conflict (id) do nothing;

drop policy if exists "archivos leer" on storage.objects;
create policy "archivos leer" on storage.objects for select
  using (bucket_id = 'archivos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists "archivos subir" on storage.objects;
create policy "archivos subir" on storage.objects for insert
  with check (bucket_id = 'archivos' and (((storage.foldername(name))[1] = auth.uid()::text and public.is_aprobado()) or public.is_admin()));

drop policy if exists "archivos actualizar" on storage.objects;
create policy "archivos actualizar" on storage.objects for update
  using (bucket_id = 'archivos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists "archivos borrar" on storage.objects;
create policy "archivos borrar" on storage.objects for delete
  using (bucket_id = 'archivos' and public.is_admin());

-- ---------- Admin ----------
-- Al registrarse con prxtunes@gmail.com la cuenta queda como admin automáticamente.
-- Si ya existía antes de ejecutar este script:
update public.profiles set is_admin = true, aprobado = true where lower(email) = 'prxtunes@gmail.com';
