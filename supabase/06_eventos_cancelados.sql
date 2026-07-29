-- ═══════════════════════════════════════════════════════════════════════════
-- AUREA CATERING — Cotizaciones perdidas en los datos de demostración
--
-- Marca dos cotizaciones existentes como canceladas, para que el estado nuevo
-- aparezca en el panel y en el gráfico del dashboard. Un embudo de demo donde
-- nunca se pierde nada no se parece a un negocio real.
--
-- Va en un archivo aparte de 05_estado_cancelado.sql a propósito: Postgres no
-- permite usar un valor de enum recién añadido dentro de la misma transacción
-- que lo creó, y el editor SQL de Supabase envuelve cada ejecución en una.
--
-- Ejecutar DESPUÉS de 05_estado_cancelado.sql, como ejecución independiente.
-- Idempotente: si ya están canceladas, no cambia nada.
-- ═══════════════════════════════════════════════════════════════════════════

update public.eventos
set estado = 'cancelado',
    comentarios = coalesce(comentarios || ' ', '') ||
                  '[Interno] Cerrada sin acuerdo: el cliente eligió otro proveedor por precio.'
where cliente_nombre = 'Silvia Rocha'
  and estado <> 'cancelado';

update public.eventos
set estado = 'cancelado',
    comentarios = coalesce(comentarios || ' ', '') ||
                  '[Interno] El cliente aplazó el evento sin nueva fecha.'
where cliente_nombre = 'Marco Zevallos'
  and estado <> 'cancelado';

-- Comprobación: reparto del embudo tras el cambio.
select estado, count(*) as total
from public.eventos
group by estado
order by estado;
