-- ═══════════════════════════════════════════════════════════════════════════
-- AUREA CATERING — Row Level Security
--
-- Modelo mental:
--   anon (aurea-web)          → lee catálogo publicado, escribe cotizaciones
--   authenticated (aurea-admin) → control total, salvo el usuario demo
--
-- Ejecutar después de 01_schema.sql.
-- ═══════════════════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────────────────
-- Usuario demo (previsto en la Fase 3)
--
-- Se define aquí para que las políticas DELETE nazcan ya con el candado y no
-- haya que reescribirlas después. Mientras no exista demo@demo.com, la función
-- devuelve false para todo el mundo y no cambia nada.
-- ───────────────────────────────────────────────────────────────────────────

create or replace function public.es_usuario_demo()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'demo@demo.com';
$$;

comment on function public.es_usuario_demo is
  'true si la sesión es la cuenta de demostración de solo-lectura-destructiva. Usada en las políticas DELETE.';

-- ───────────────────────────────────────────────────────────────────────────
-- Privilegios base. RLS solo puede restringir lo ya concedido, así que primero
-- se define el techo por rol y luego las políticas recortan desde ahí.
-- ───────────────────────────────────────────────────────────────────────────

revoke all on all tables in schema public from anon, authenticated;

grant select on
  public.categorias_platos,
  public.platos,
  public.paquetes,
  public.paquete_platos
to anon;

grant insert on public.eventos, public.mensajes to anon;

grant select, insert, update, delete on
  public.categorias_platos,
  public.platos,
  public.paquetes,
  public.paquete_platos,
  public.eventos,
  public.mensajes
to authenticated;

-- ───────────────────────────────────────────────────────────────────────────
-- Activar RLS en todas las tablas
-- ───────────────────────────────────────────────────────────────────────────

alter table public.categorias_platos enable row level security;
alter table public.platos            enable row level security;
alter table public.paquetes          enable row level security;
alter table public.paquete_platos    enable row level security;
alter table public.eventos           enable row level security;
alter table public.mensajes          enable row level security;

-- ═══════════════════════════════════════════════════════════════════════════
-- categorias_platos
--
-- Nota: el enunciado no la listaba como lectura pública, pero el catálogo
-- necesita el nombre de la categoría para agrupar los platos de un paquete.
-- Solo contiene etiquetas ("Entradas", "Postres"), sin dato sensible.
-- ═══════════════════════════════════════════════════════════════════════════

drop policy if exists "categorias: lectura pública"     on public.categorias_platos;
drop policy if exists "categorias: escritura interna"   on public.categorias_platos;
drop policy if exists "categorias: edición interna"     on public.categorias_platos;
drop policy if exists "categorias: borrado interno"     on public.categorias_platos;

create policy "categorias: lectura pública"
  on public.categorias_platos for select
  to anon, authenticated
  using (true);

create policy "categorias: escritura interna"
  on public.categorias_platos for insert
  to authenticated
  with check (true);

create policy "categorias: edición interna"
  on public.categorias_platos for update
  to authenticated
  using (true) with check (true);

create policy "categorias: borrado interno"
  on public.categorias_platos for delete
  to authenticated
  using (not public.es_usuario_demo());

-- ═══════════════════════════════════════════════════════════════════════════
-- platos
-- ═══════════════════════════════════════════════════════════════════════════

drop policy if exists "platos: lectura pública"   on public.platos;
drop policy if exists "platos: alta interna"      on public.platos;
drop policy if exists "platos: edición interna"   on public.platos;
drop policy if exists "platos: borrado interno"   on public.platos;

create policy "platos: lectura pública"
  on public.platos for select
  to anon, authenticated
  using (true);

create policy "platos: alta interna"
  on public.platos for insert
  to authenticated
  with check (true);

create policy "platos: edición interna"
  on public.platos for update
  to authenticated
  using (true) with check (true);

create policy "platos: borrado interno"
  on public.platos for delete
  to authenticated
  using (not public.es_usuario_demo());

-- ═══════════════════════════════════════════════════════════════════════════
-- paquetes — el público solo ve los publicados; el panel ve también borradores
-- ═══════════════════════════════════════════════════════════════════════════

drop policy if exists "paquetes: lectura pública de visibles" on public.paquetes;
drop policy if exists "paquetes: lectura interna total"       on public.paquetes;
drop policy if exists "paquetes: alta interna"                on public.paquetes;
drop policy if exists "paquetes: edición interna"             on public.paquetes;
drop policy if exists "paquetes: borrado interno"             on public.paquetes;

create policy "paquetes: lectura pública de visibles"
  on public.paquetes for select
  to anon
  using (visible);

create policy "paquetes: lectura interna total"
  on public.paquetes for select
  to authenticated
  using (true);

create policy "paquetes: alta interna"
  on public.paquetes for insert
  to authenticated
  with check (true);

create policy "paquetes: edición interna"
  on public.paquetes for update
  to authenticated
  using (true) with check (true);

create policy "paquetes: borrado interno"
  on public.paquetes for delete
  to authenticated
  using (not public.es_usuario_demo());

-- ═══════════════════════════════════════════════════════════════════════════
-- paquete_platos
--
-- El público solo ve la composición de paquetes publicados: de lo contrario
-- se filtraría el contenido de los borradores por la tabla puente.
-- ═══════════════════════════════════════════════════════════════════════════

drop policy if exists "paquete_platos: lectura pública de visibles" on public.paquete_platos;
drop policy if exists "paquete_platos: lectura interna total"       on public.paquete_platos;
drop policy if exists "paquete_platos: alta interna"                on public.paquete_platos;
drop policy if exists "paquete_platos: edición interna"             on public.paquete_platos;
drop policy if exists "paquete_platos: borrado interno"             on public.paquete_platos;

create policy "paquete_platos: lectura pública de visibles"
  on public.paquete_platos for select
  to anon
  using (
    exists (
      select 1 from public.paquetes p
      where p.id = paquete_platos.paquete_id and p.visible
    )
  );

create policy "paquete_platos: lectura interna total"
  on public.paquete_platos for select
  to authenticated
  using (true);

create policy "paquete_platos: alta interna"
  on public.paquete_platos for insert
  to authenticated
  with check (true);

create policy "paquete_platos: edición interna"
  on public.paquete_platos for update
  to authenticated
  using (true) with check (true);

-- El borrado aquí es parte de editar un paquete (quitar un plato), no una
-- destrucción de datos: el usuario demo debe poder hacerlo.
create policy "paquete_platos: borrado interno"
  on public.paquete_platos for delete
  to authenticated
  using (true);

-- ═══════════════════════════════════════════════════════════════════════════
-- eventos — buzón de una sola dirección para el público
--
-- anon puede INSERT y nada más: sin SELECT, no puede leer las cotizaciones de
-- otros clientes ni recuperar la suya. Los campos internos (estado, cargos,
-- total) los normaliza el trigger eventos_calcular_total de 01_schema.sql.
-- ═══════════════════════════════════════════════════════════════════════════

drop policy if exists "eventos: cotización pública"  on public.eventos;
drop policy if exists "eventos: lectura interna"     on public.eventos;
drop policy if exists "eventos: edición interna"     on public.eventos;
drop policy if exists "eventos: borrado interno"     on public.eventos;

create policy "eventos: cotización pública"
  on public.eventos for insert
  to anon
  with check (true);

create policy "eventos: lectura interna"
  on public.eventos for select
  to authenticated
  using (true);

create policy "eventos: edición interna"
  on public.eventos for update
  to authenticated
  using (true) with check (true);

create policy "eventos: borrado interno"
  on public.eventos for delete
  to authenticated
  using (not public.es_usuario_demo());

-- ═══════════════════════════════════════════════════════════════════════════
-- mensajes — mismo patrón que eventos
-- ═══════════════════════════════════════════════════════════════════════════

drop policy if exists "mensajes: envío público"    on public.mensajes;
drop policy if exists "mensajes: lectura interna"  on public.mensajes;
drop policy if exists "mensajes: edición interna"  on public.mensajes;
drop policy if exists "mensajes: borrado interno"  on public.mensajes;

create policy "mensajes: envío público"
  on public.mensajes for insert
  to anon
  with check (true);

create policy "mensajes: lectura interna"
  on public.mensajes for select
  to authenticated
  using (true);

create policy "mensajes: edición interna"
  on public.mensajes for update
  to authenticated
  using (true) with check (true);

create policy "mensajes: borrado interno"
  on public.mensajes for delete
  to authenticated
  using (not public.es_usuario_demo());
