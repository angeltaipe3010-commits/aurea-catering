-- ═══════════════════════════════════════════════════════════════════════════
-- AUREA CATERING — Migrar las imágenes a Supabase Storage
--
-- Reapunta foto_url de Unsplash al bucket propio. Deja de depender de un
-- servicio externo que puede retirar una foto sin avisar (ya pasó: 2 de 29
-- URLs daban 404 al comprobarlas).
--
-- ANTES de ejecutar esto:
--   1. Crear el bucket público "catalogo" en Storage
--   2. Subir las 54 imágenes con el nombre <id-de-unsplash>.jpg
--      (la lista está en IMAGENES.md, columna "Archivo sugerido")
--
-- Y SUSTITUIR abajo el identificador del proyecto.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- ⚠️ CAMBIA ESTO por el identificador de tu proyecto (la parte antes de
--    .supabase.co en tu Project URL).
create temporary table config as
select 'pgriybvotjftdlamkoud' as proyecto, 'catalogo' as bucket;

/*
  Cómo funciona la conversión:

    https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=80
                                └──────── esto es lo que extraemos ────┘

  split_part(url, '/', 4)  → 'photo-1555507036-ab1f4038808a?w=800&q=80'
  split_part(eso, '?', 1)  → 'photo-1555507036-ab1f4038808a'
  || '.jpg'                → el nombre del archivo en el bucket

  Por eso importa subir las imágenes conservando el id de Unsplash como
  nombre: es lo que permite migrar las 54 con dos sentencias en vez de a mano.
*/

update public.platos p
set foto_url = 'https://' || c.proyecto || '.supabase.co/storage/v1/object/public/'
             || c.bucket || '/'
             || split_part(split_part(p.foto_url, '/', 4), '?', 1) || '.jpg'
from config c
where p.foto_url like 'https://images.unsplash.com/%';

update public.paquetes pq
set foto_url = 'https://' || c.proyecto || '.supabase.co/storage/v1/object/public/'
             || c.bucket || '/'
             || split_part(split_part(pq.foto_url, '/', 4), '?', 1) || '.jpg'
from config c
where pq.foto_url like 'https://images.unsplash.com/%';

commit;

-- Comprobación: no debe quedar ninguna apuntando a Unsplash.
select
  (select count(*) from public.platos   where foto_url like '%unsplash%') as platos_sin_migrar,
  (select count(*) from public.paquetes where foto_url like '%unsplash%') as paquetes_sin_migrar,
  (select count(*) from public.platos   where foto_url like '%supabase.co/storage%') as platos_migrados,
  (select count(*) from public.paquetes where foto_url like '%supabase.co/storage%') as paquetes_migrados;

-- Muestra para verificar a ojo que la URL quedó bien formada.
select nombre, foto_url from public.paquetes order by nombre limit 3;
