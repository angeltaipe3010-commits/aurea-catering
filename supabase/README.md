# Base de datos — Aurea Catering

Una sola base de datos Supabase para las dos aplicaciones:

| App           | Rol que usa     | Qué puede hacer                                  |
| ------------- | --------------- | ------------------------------------------------ |
| `aurea-web`   | `anon`          | Leer el catálogo publicado, enviar cotizaciones   |
| `aurea-admin` | `authenticated` | Todo, salvo borrar si es la cuenta demo           |

## Orden de ejecución

En el **SQL Editor** de Supabase, uno detrás de otro:

1. `01_schema.sql` — tipos, tablas, índices y triggers
2. `02_rls.sql` — privilegios por rol y políticas RLS
3. `03_seed.sql` — datos de demostración (opcional, pero necesario para ver algo)
4. `04_catalogo_ampliado.sql` — amplía el catálogo a 38 platos y 14 paquetes
5. `05_estado_cancelado.sql` — añade el estado terminal `cancelado`
6. `06_eventos_cancelados.sql` — marca dos cotizaciones de demo como perdidas

`05` y `06` van separados por una restricción de Postgres: un valor de enum
recién añadido no puede usarse dentro de la misma transacción que lo creó, y el
editor SQL de Supabase envuelve cada ejecución en una. Hay que ejecutarlos como
dos pasos distintos.

Los dos scripts de datos se comportan de forma **opuesta**, y la diferencia
importa:

- `03_seed.sql` hace `truncate` de todas las tablas antes de insertar. Deja la
  base en un estado conocido, pero **borra lo que haya**. No lo ejecutes sobre
  datos reales.
- `04_catalogo_ampliado.sql` es aditivo e idempotente: no borra nada y se puede
  reejecutar sin duplicar, porque cada inserción comprueba antes si el nombre ya
  existe. Es seguro sobre datos existentes.

Si algún día reinicias la demo con `03`, vuelve a pasar `04` después para
recuperar el catálogo ampliado.

El editor SQL de Supabase avisará de "operaciones destructivas" en los tres
primeros. Es por los `drop ... if exists` y `create or replace`, que están para
que los scripts se puedan reejecutar. En `03_seed.sql` el aviso sí es real: ese
`truncate` borra de verdad.

## Decisiones que no se ven en el diagrama

**El público no puede fijar campos internos.** RLS decide qué *filas* se
insertan, no qué *columnas*. Sin protección, cualquiera podría lanzar un POST
a `/rest/v1/eventos` con `estado='confirmado'` y `total_estimado=0`. El trigger
`eventos_calcular_total` normaliza `estado`, `cargos_adicionales` y recalcula el
total desde el precio real del paquete cuando quien inserta es `anon`.

Distingue el rol con `auth.role()` (el claim del JWT) y no con `current_user`:
dentro de una función `SECURITY DEFINER`, `current_user` es siempre el dueño de
la función y nunca valdría `anon`. El `coalesce` cae a `''` a propósito — sin
JWT no hay PostgREST de por medio (SQL Editor, `psql`, el seed), y eso es
acceso de confianza.

**`paquete_platos` filtra por visibilidad.** Si la tabla puente fuese de lectura
pública sin condición, se podría reconstruir la composición de los paquetes en
borrador. Su política `anon` comprueba que el paquete padre tenga `visible`.

**`categorias_platos` es de lectura pública.** No estaba en la especificación
original, pero el catálogo necesita el nombre de la categoría para agrupar los
platos de un paquete. Solo contiene etiquetas, sin dato sensible.

**Una cotización perdida se cancela, no se borra.** El embudo original solo
contemplaba finales felices (`cotizado → en_negociacion → confirmado →
realizado`), así que lo único que se podía hacer con una propuesta caída era
eliminarla. Eso destruye el histórico, falsea el KPI de pendientes y deja al
negocio sin saber cuántas oportunidades pierde. `cancelado` es el cierre
correcto; el `DELETE` queda para errores y pruebas.

**El candado de la cuenta demo ya está puesto.** `public.es_usuario_demo()`
compara el email del JWT con `demo@demo.com` y aparece en todas las políticas
`DELETE`. Mientras esa cuenta no exista, la función devuelve `false` para todos
y no cambia nada — así la Fase 3 no obliga a reescribir políticas.

Excepción: el `DELETE` sobre `paquete_platos` sí lo permite la cuenta demo,
porque ahí borrar es *editar un paquete* (quitar un plato de la lista), no
destruir datos.

## Estado

El SQL está revisado pero **no se ha ejecutado** contra ninguna instancia: en
este equipo no hay Postgres, Docker ni la CLI de Supabase. La primera ejecución
en el SQL Editor es también su primera prueba real.
