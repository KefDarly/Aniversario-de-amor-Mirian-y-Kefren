-- Pega TODO en Supabase > SQL Editor > Run.
-- Se puede ejecutar varias veces sin borrar datos.
-- Aviso: la página no tiene login, así que quien tenga el enlace puede ver y añadir contenido.

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('gallery','hero','keepsake')),
  path text not null,
  caption text,
  photo_date date,
  created_at timestamptz not null default now()
);
create table if not exists public.capsule_letters (
  id uuid primary key default gen_random_uuid(),
  from_name text not null,
  to_name text not null,
  title text not null,
  body text not null,
  unlock_date date not null,
  created_at timestamptz not null default now()
);
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  wish_date date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.photos enable row level security;
alter table public.capsule_letters enable row level security;
alter table public.wishes enable row level security;

-- Quita las reglas anteriores (pedían iniciar sesión)
drop policy if exists pareja on public.photos;
drop policy if exists pareja on public.capsule_letters;
drop policy if exists pareja on public.wishes;
drop policy if exists pareja_fotos on storage.objects;

grant usage on schema public to anon, authenticated;
grant select, insert, delete on public.photos to anon, authenticated;
grant select, insert on public.capsule_letters, public.wishes to anon, authenticated;

drop policy if exists fotos_ver on public.photos;
create policy fotos_ver on public.photos for select to anon, authenticated using (true);
drop policy if exists fotos_subir on public.photos;
create policy fotos_subir on public.photos for insert to anon, authenticated with check (true);
drop policy if exists fotos_borrar on public.photos;
create policy fotos_borrar on public.photos for delete to anon, authenticated using (true);

drop policy if exists cartas_ver on public.capsule_letters;
create policy cartas_ver on public.capsule_letters for select to anon, authenticated using (true);
drop policy if exists cartas_crear on public.capsule_letters;
create policy cartas_crear on public.capsule_letters for insert to anon, authenticated with check (true);

drop policy if exists deseos_ver on public.wishes;
create policy deseos_ver on public.wishes for select to anon, authenticated using (true);
drop policy if exists deseos_crear on public.wishes;
create policy deseos_crear on public.wishes for insert to anon, authenticated with check (true);

-- Bucket privado, solo imágenes de hasta 10 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recuerdos', 'recuerdos', false, 10485760, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists recuerdos_ver on storage.objects;
create policy recuerdos_ver on storage.objects for select to anon, authenticated using (bucket_id = 'recuerdos');
drop policy if exists recuerdos_subir on storage.objects;
create policy recuerdos_subir on storage.objects for insert to anon, authenticated with check (bucket_id = 'recuerdos');
drop policy if exists recuerdos_borrar on storage.objects;
create policy recuerdos_borrar on storage.objects for delete to anon, authenticated using (bucket_id = 'recuerdos');

insert into public.capsule_letters (from_name, to_name, title, body, unlock_date)
select
 'Kefren','Mirian','Para nuestro mes 35',
 'Mi amor Mirian: si estás leyendo esto un mes después, quiero que sepas que sigo enamorado de tu sonrisa igual que hoy. Gracias por caminar conmigo hasta nuestro mes 35 y por preparar el corazón para celebrar muy pronto nuestros 3 años juntos. Te escribi esto el dia de nuestro aniversario, pero hoy es otro dia pero ya acabe con mi sorpresa, te amo.',
 '2027-01-17'
where not exists (select 1 from public.capsule_letters where title = 'Para nuestro mes 35');
