-- ═══════════════════════════════════════════════════════════════════════════
-- AUREA CATERING — Estado "cancelado"
--
-- El embudo original solo contemplaba finales felices:
--   cotizado → en_negociacion → confirmado → realizado
--
-- Una cotización que se cae no tenía dónde ir, y la única salida era borrarla.
-- Eso destruye el histórico, falsea el KPI de pendientes y deja al negocio sin
-- forma de saber cuántas propuestas pierde. Se añade un estado terminal.
--
-- Ejecutar después de 01_schema.sql. Es idempotente y no toca datos.
-- ═══════════════════════════════════════════════════════════════════════════

-- Sin `begin`/`commit` a propósito: en Postgres un valor de enum añadido dentro
-- de una transacción no puede usarse hasta que esa transacción confirma. Fuera
-- de transacción, queda disponible de inmediato.
alter type public.estado_evento add value if not exists 'cancelado' after 'realizado';

comment on type public.estado_evento is
  'Embudo de una cotización. "realizado" y "cancelado" son terminales: el evento se sirvió o se perdió.';
