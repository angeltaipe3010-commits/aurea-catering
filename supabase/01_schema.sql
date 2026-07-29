-- ═══════════════════════════════════════════════════════════════════════════
-- AUREA CATERING — Esquema base
-- Base de datos compartida por aurea-web (público) y aurea-admin (interno).
-- Ejecutar UNA sola vez, en el SQL Editor de Supabase, en este orden:
--   01_schema.sql → 02_rls.sql → 03_seed.sql
-- ═══════════════════════════════════════════════════════════════════════════

-- gen_random_uuid() vive en pgcrypto; en Supabase ya suele estar activa.
create extension if not exists pgcrypto with schema extensions;

-- ───────────────────────────────────────────────────────────────────────────
-- Tipos
-- ───────────────────────────────────────────────────────────────────────────

do $$
begin
  if not exists (select 1 from pg_type where typname = 'estado_evento') then
    create type public.estado_evento as enum (
      'cotizado',
      'en_negociacion',
      'confirmado',
      'realizado'
    );
  end if;
end $$;

-- ───────────────────────────────────────────────────────────────────────────
-- Utilidades
-- ───────────────────────────────────────────────────────────────────────────

-- Mantiene updated_at al día en cualquier tabla que la tenga.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ───────────────────────────────────────────────────────────────────────────
-- categorias_platos
-- ───────────────────────────────────────────────────────────────────────────

create table if not exists public.categorias_platos (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null unique,
  orden       smallint not null default 0,
  created_at  timestamptz not null default now()
);

comment on table public.categorias_platos is
  'Agrupador de platos (entradas, fondos, postres...). "orden" controla la presentación en el catálogo.';

-- ───────────────────────────────────────────────────────────────────────────
-- platos
-- ───────────────────────────────────────────────────────────────────────────

create table if not exists public.platos (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null,
  descripcion   text,
  foto_url      text,
  categoria_id  uuid references public.categorias_platos(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint platos_nombre_no_vacio check (length(btrim(nombre)) > 0)
);

create index if not exists platos_categoria_id_idx on public.platos (categoria_id);

drop trigger if exists platos_touch_updated_at on public.platos;
create trigger platos_touch_updated_at
  before update on public.platos
  for each row execute function public.touch_updated_at();

-- ───────────────────────────────────────────────────────────────────────────
-- paquetes
-- ───────────────────────────────────────────────────────────────────────────

create table if not exists public.paquetes (
  id                  uuid primary key default gen_random_uuid(),
  nombre              text not null,
  descripcion         text,
  foto_url            text,
  precio_por_persona  numeric(10,2) not null,
  minimo_personas     integer not null default 10,
  enfoque             text not null,
  visible             boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint paquetes_nombre_no_vacio  check (length(btrim(nombre)) > 0),
  constraint paquetes_precio_positivo  check (precio_por_persona >= 0),
  constraint paquetes_minimo_positivo  check (minimo_personas >= 1),
  constraint paquetes_enfoque_valido   check (enfoque in (
    'coffee_break',
    'desayuno_corporativo',
    'almuerzo_ejecutivo',
    'coctel',
    'cena_gala'
  ))
);

comment on column public.paquetes.enfoque is
  'Tipo de servicio. Mantener sincronizado con ENFOQUES en src/lib/constants.ts de ambas apps.';
comment on column public.paquetes.visible is
  'false = borrador. Solo los visible=true son legibles por el rol anon (ver 02_rls.sql).';

create index if not exists paquetes_enfoque_idx on public.paquetes (enfoque);
create index if not exists paquetes_visible_idx on public.paquetes (visible) where visible;

drop trigger if exists paquetes_touch_updated_at on public.paquetes;
create trigger paquetes_touch_updated_at
  before update on public.paquetes
  for each row execute function public.touch_updated_at();

-- ───────────────────────────────────────────────────────────────────────────
-- paquete_platos  (N:N)
-- ───────────────────────────────────────────────────────────────────────────

create table if not exists public.paquete_platos (
  paquete_id  uuid not null references public.paquetes(id) on delete cascade,
  plato_id    uuid not null references public.platos(id)   on delete cascade,
  primary key (paquete_id, plato_id)
);

-- La PK ya indexa (paquete_id, plato_id); falta el sentido inverso.
create index if not exists paquete_platos_plato_id_idx on public.paquete_platos (plato_id);

-- ───────────────────────────────────────────────────────────────────────────
-- eventos  (cotizaciones que se convierten en eventos)
-- ───────────────────────────────────────────────────────────────────────────

create table if not exists public.eventos (
  id                  uuid primary key default gen_random_uuid(),
  cliente_nombre      text not null,
  empresa             text,
  email               text not null,
  telefono            text,
  paquete_id          uuid references public.paquetes(id) on delete set null,
  fecha_evento        date not null,
  num_personas        integer not null,
  tipo_evento         text,
  estado              public.estado_evento not null default 'cotizado',
  cargos_adicionales  numeric(10,2) not null default 0,
  total_estimado      numeric(12,2) not null default 0,
  comentarios         text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint eventos_nombre_no_vacio  check (length(btrim(cliente_nombre)) > 0),
  constraint eventos_email_valido     check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint eventos_personas_valido  check (num_personas between 1 and 5000),
  constraint eventos_cargos_validos   check (cargos_adicionales >= 0),
  constraint eventos_total_valido     check (total_estimado >= 0)
);

comment on column public.eventos.total_estimado is
  'precio_por_persona * num_personas + cargos_adicionales. Lo recalcula el trigger eventos_calcular_total.';

create index if not exists eventos_estado_idx       on public.eventos (estado);
create index if not exists eventos_fecha_evento_idx on public.eventos (fecha_evento desc);
create index if not exists eventos_created_at_idx   on public.eventos (created_at desc);
create index if not exists eventos_paquete_id_idx   on public.eventos (paquete_id);

drop trigger if exists eventos_touch_updated_at on public.eventos;
create trigger eventos_touch_updated_at
  before update on public.eventos
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Blindaje del INSERT anónimo.
--
-- RLS decide QUÉ FILAS se pueden insertar, no QUÉ COLUMNAS. Sin esto, un
-- visitante podría enviar estado='confirmado' o total_estimado=0 directamente
-- contra la API REST. El trigger normaliza esos campos cuando el rol es anon
-- y recalcula el total desde el precio real del paquete.
-- ---------------------------------------------------------------------------

create or replace function public.eventos_calcular_total()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_precio  numeric(10,2) := 0;
  -- auth.role() lee el claim del JWT, no el rol de la conexión: es lo único
  -- fiable aquí, porque dentro de una función SECURITY DEFINER current_user
  -- pasa a ser el dueño (postgres) y nunca valdría 'anon'.
  --
  -- El coalesce cae a '' y no a 'anon' a propósito: sin JWT no hay PostgREST
  -- de por medio (SQL Editor, psql, seed), y eso es acceso de confianza.
  v_es_anon boolean := (coalesce(auth.role(), '') = 'anon');
begin
  if tg_op = 'INSERT' and v_es_anon then
    -- El público solo cotiza: nunca fija estado, cargos ni total.
    new.estado             := 'cotizado';
    new.cargos_adicionales := 0;

    if new.fecha_evento < current_date then
      raise exception 'La fecha del evento no puede estar en el pasado';
    end if;

    -- Solo se puede cotizar sobre un paquete publicado.
    if new.paquete_id is not null
       and not exists (
         select 1 from public.paquetes
         where id = new.paquete_id and visible
       )
    then
      raise exception 'El paquete indicado no está disponible';
    end if;
  end if;

  select p.precio_por_persona into v_precio
  from public.paquetes p
  where p.id = new.paquete_id;

  new.total_estimado :=
    round(coalesce(v_precio, 0) * new.num_personas + new.cargos_adicionales, 2);

  return new;
end;
$$;

drop trigger if exists eventos_calcular_total on public.eventos;
create trigger eventos_calcular_total
  before insert or update of paquete_id, num_personas, cargos_adicionales
  on public.eventos
  for each row execute function public.eventos_calcular_total();

-- ───────────────────────────────────────────────────────────────────────────
-- mensajes  (contacto general)
-- ───────────────────────────────────────────────────────────────────────────

create table if not exists public.mensajes (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  email       text not null,
  mensaje     text not null,
  leido       boolean not null default false,
  created_at  timestamptz not null default now(),

  constraint mensajes_nombre_no_vacio  check (length(btrim(nombre)) > 0),
  constraint mensajes_email_valido     check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint mensajes_texto_valido     check (length(btrim(mensaje)) between 10 and 4000)
);

create index if not exists mensajes_created_at_idx on public.mensajes (created_at desc);
