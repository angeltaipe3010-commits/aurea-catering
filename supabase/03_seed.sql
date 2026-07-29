-- ═══════════════════════════════════════════════════════════════════════════
-- AUREA CATERING — Datos de demostración
--
-- Idempotente: se puede reejecutar. Borra el contenido de las tablas de
-- catálogo y eventos antes de reinsertar, así que NO ejecutar sobre datos
-- reales. Ejecutar después de 02_rls.sql.
--
-- Las fotos apuntan a Unsplash (hotlink permitido por su licencia). En la
-- Fase 3 se pueden sustituir por un bucket de Supabase Storage.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

truncate table
  public.paquete_platos,
  public.eventos,
  public.mensajes,
  public.paquetes,
  public.platos,
  public.categorias_platos
restart identity cascade;

-- ───────────────────────────────────────────────────────────────────────────
-- Categorías
-- ───────────────────────────────────────────────────────────────────────────

insert into public.categorias_platos (nombre, orden) values
  ('Panadería y bollería', 1),
  ('Entradas frías',       2),
  ('Entradas calientes',   3),
  ('Fondos',               4),
  ('Guarniciones',         5),
  ('Postres',              6),
  ('Bebidas',              7);

-- ───────────────────────────────────────────────────────────────────────────
-- Platos (18)
-- ───────────────────────────────────────────────────────────────────────────

insert into public.platos (nombre, descripcion, categoria_id, foto_url)
select v.nombre, v.descripcion, c.id, v.foto_url
from (values
  ('Croissant de mantequilla',      'Hojaldre artesanal de 72 horas de fermentación.',                          'Panadería y bollería', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=80'),
  ('Mini sándwich de pollo al olivo','Pan brioche, pollo deshilachado y aceituna botija.',                       'Panadería y bollería', 'https://images.unsplash.com/photo-1553909489-cd47e0907980?w=800&q=80'),
  ('Empanada de lomo saltado',      'Masa criolla rellena de lomo salteado con cebolla y tomate.',              'Panadería y bollería', 'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=800&q=80'),
  ('Causa limeña de langostinos',   'Papa amarilla prensada con ají amarillo y langostinos al limón.',          'Entradas frías',       'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=800&q=80'),
  ('Tiradito de lenguado',          'Láminas de lenguado en leche de tigre de ají amarillo.',                   'Entradas frías',       'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?w=800&q=80'),
  ('Tabla de quesos y charcutería', 'Selección de quesos madurados, jamón serrano y frutos secos.',             'Entradas frías',       'https://images.unsplash.com/photo-1452195100486-9cc805987862?w=800&q=80'),
  ('Ensalada de quinua y palta',    'Quinua tricolor, palta, tomate cherry y vinagreta de maracuyá.',           'Entradas frías',       'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80'),
  ('Anticuchos de corazón',         'Brochetas marinadas en ají panca con papa dorada.',                        'Entradas calientes',   'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=800&q=80'),
  ('Croquetas de ají de gallina',   'Croquetas cremosas con costra crocante y salsa huancaína.',                'Entradas calientes',   'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=800&q=80'),
  ('Brochetas de langostino',       'Langostinos al ajillo sobre reducción de vino blanco.',                    'Entradas calientes',   'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=800&q=80'),
  ('Lomo saltado',                  'Res salteada al wok con cebolla, tomate y papas nativas.',                 'Fondos',               'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=800&q=80'),
  ('Arroz con mariscos',            'Arroz meloso con mariscos frescos y culantro.',                            'Fondos',               'https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&q=80'),
  ('Solomillo en salsa de pimienta', 'Solomillo de res término medio con reducción de pimienta negra.',          'Fondos',               'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80'),
  ('Risotto de hongos silvestres',  'Arborio cremoso con hongos portobello y parmesano (opción vegetariana).',  'Fondos',               'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800&q=80'),
  ('Papas huayro al romero',        'Papas nativas asadas con romero fresco y sal de maras.',                   'Guarniciones',         'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&q=80'),
  ('Suspiro a la limeña',           'Manjar blanco con merengue al oporto en vaso individual.',                 'Postres',              'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80'),
  ('Tartaleta de lúcuma',           'Base de masa sablé con crema pastelera de lúcuma.',                        'Postres',              'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=800&q=80'),
  ('Estación de café de altura',    'Café de Chanchamayo en grano, molido al momento. Barista incluido.',       'Bebidas',              'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&q=80')
) as v(nombre, descripcion, categoria, foto_url)
join public.categorias_platos c on c.nombre = v.categoria;

-- ───────────────────────────────────────────────────────────────────────────
-- Paquetes (5)
-- ───────────────────────────────────────────────────────────────────────────

insert into public.paquetes
  (nombre, descripcion, enfoque, precio_por_persona, minimo_personas, visible, foto_url)
values
  ('Coffee Break Ejecutivo',
   'Pausa de media mañana para reuniones y capacitaciones. Bollería recién horneada, bocaditos salados y estación de café de altura atendida por barista.',
   'coffee_break', 28.00, 15, true,
   'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=1200&q=80'),

  ('Desayuno Corporativo Andino',
   'Apertura de jornada con producto peruano: panes artesanales, fruta de estación, jugos prensados en frío y una entrada caliente.',
   'desayuno_corporativo', 42.00, 20, true,
   'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=1200&q=80'),

  ('Almuerzo Ejecutivo Tres Tiempos',
   'Servicio en mesa de entrada, fondo y postre para directorios y reuniones con clientes. Incluye mozos, vajilla y montaje.',
   'almuerzo_ejecutivo', 78.00, 25, true,
   'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80'),

  ('Cóctel de Lanzamiento',
   'Formato de pie con circulación de bocaditos fríos y calientes, barra de autor y estaciones temáticas. Pensado para prensa y networking.',
   'coctel', 95.00, 40, true,
   'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1200&q=80'),

  ('Cena de Gala Fin de Año',
   'Menú de cinco tiempos con maridaje, servicio de sommelier y montaje completo de salón. Disponible de noviembre a enero.',
   'cena_gala', 165.00, 60, false,
   'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=80');

-- ───────────────────────────────────────────────────────────────────────────
-- Composición de los paquetes
-- ───────────────────────────────────────────────────────────────────────────

insert into public.paquete_platos (paquete_id, plato_id)
select pq.id, pl.id
from (values
  ('Coffee Break Ejecutivo',           'Croissant de mantequilla'),
  ('Coffee Break Ejecutivo',           'Mini sándwich de pollo al olivo'),
  ('Coffee Break Ejecutivo',           'Empanada de lomo saltado'),
  ('Coffee Break Ejecutivo',           'Estación de café de altura'),

  ('Desayuno Corporativo Andino',      'Croissant de mantequilla'),
  ('Desayuno Corporativo Andino',      'Empanada de lomo saltado'),
  ('Desayuno Corporativo Andino',      'Croquetas de ají de gallina'),
  ('Desayuno Corporativo Andino',      'Ensalada de quinua y palta'),
  ('Desayuno Corporativo Andino',      'Estación de café de altura'),

  ('Almuerzo Ejecutivo Tres Tiempos',  'Causa limeña de langostinos'),
  ('Almuerzo Ejecutivo Tres Tiempos',  'Ensalada de quinua y palta'),
  ('Almuerzo Ejecutivo Tres Tiempos',  'Lomo saltado'),
  ('Almuerzo Ejecutivo Tres Tiempos',  'Risotto de hongos silvestres'),
  ('Almuerzo Ejecutivo Tres Tiempos',  'Papas huayro al romero'),
  ('Almuerzo Ejecutivo Tres Tiempos',  'Suspiro a la limeña'),

  ('Cóctel de Lanzamiento',            'Tiradito de lenguado'),
  ('Cóctel de Lanzamiento',            'Tabla de quesos y charcutería'),
  ('Cóctel de Lanzamiento',            'Causa limeña de langostinos'),
  ('Cóctel de Lanzamiento',            'Anticuchos de corazón'),
  ('Cóctel de Lanzamiento',            'Brochetas de langostino'),
  ('Cóctel de Lanzamiento',            'Croquetas de ají de gallina'),
  ('Cóctel de Lanzamiento',            'Tartaleta de lúcuma'),

  ('Cena de Gala Fin de Año',          'Tiradito de lenguado'),
  ('Cena de Gala Fin de Año',          'Tabla de quesos y charcutería'),
  ('Cena de Gala Fin de Año',          'Brochetas de langostino'),
  ('Cena de Gala Fin de Año',          'Solomillo en salsa de pimienta'),
  ('Cena de Gala Fin de Año',          'Arroz con mariscos'),
  ('Cena de Gala Fin de Año',          'Papas huayro al romero'),
  ('Cena de Gala Fin de Año',          'Suspiro a la limeña'),
  ('Cena de Gala Fin de Año',          'Tartaleta de lúcuma')
) as v(paquete, plato)
join public.paquetes pq on pq.nombre = v.paquete
join public.platos   pl on pl.nombre = v.plato;

-- ───────────────────────────────────────────────────────────────────────────
-- Eventos (14)
--
-- Las fechas son relativas a current_date para que el dashboard de aurea-admin
-- siempre tenga histórico y futuro, sin importar cuándo se ejecute el seed.
-- total_estimado lo calcula el trigger eventos_calcular_total.
-- ───────────────────────────────────────────────────────────────────────────

insert into public.eventos
  (cliente_nombre, empresa, email, telefono, paquete_id, fecha_evento,
   num_personas, tipo_evento, estado, cargos_adicionales, comentarios, created_at)
select
  v.cliente, v.empresa, v.email, v.telefono, pq.id,
  current_date + v.dias_evento,
  v.personas, v.tipo, v.estado::public.estado_evento, v.cargos, v.comentarios,
  now() + make_interval(days => v.dias_creado)
from (values
  ('Mariana Céspedes',  'Grupo Andino Consultores', 'mariana.cespedes@andinoconsultores.pe', '+51 987 445 210', 'Coffee Break Ejecutivo',          -95,  40,  'Capacitación interna',   'realizado',      120.00, 'Necesitaron 2 opciones sin gluten.',                          -110),
  ('Rodrigo Pastor',    'Textiles del Sur SAC',     'rpastor@textilesdelsur.com',           '+51 954 118 322', 'Almuerzo Ejecutivo Tres Tiempos', -78,  30,  'Reunión de directorio',  'realizado',      450.00, 'Montaje en mesa imperial. Repetirían.',                       -95),
  ('Ana Lucía Vergara', 'Fintech Nova',             'alvergara@fintechnova.io',             '+51 911 776 043', 'Cóctel de Lanzamiento',           -60,  120, 'Lanzamiento de producto','realizado',     1800.00, 'Barra de autor ampliada y DJ contratado aparte.',             -80),
  ('Julio Mendieta',    'Constructora Prisma',      'jmendieta@prisma.com.pe',              '+51 998 220 517', 'Coffee Break Ejecutivo',          -34,  60,  'Reunión con proveedores','realizado',        0.00, null,                                                          -48),
  ('Patricia Huamán',   'Clínica San Bernardo',     'phuaman@csanbernardo.pe',              '+51 963 401 889', 'Desayuno Corporativo Andino',     -12,  45,  'Aniversario institucional','realizado',    260.00, 'Servicio en dos turnos por rotación de personal.',            -30),

  ('Diego Salcedo',     'Minera Altamar',           'dsalcedo@altamar.com.pe',              '+51 977 512 664', 'Almuerzo Ejecutivo Tres Tiempos',   9,  35,  'Visita de inversionistas','confirmado',    600.00, 'Requieren sala privada y proyector.',                          -21),
  ('Camila Ferreyros',  'Estudio Ferreyros Abogados','cferreyros@ferreyros-legal.pe',       '+51 942 306 771', 'Cóctel de Lanzamiento',            23,  85,  'Aniversario de estudio', 'confirmado',     900.00, 'Confirmado con 50% de adelanto.',                              -16),
  ('Fernando Alcázar',  'Agroindustrias Valle Verde','falcazar@valleverde.pe',              '+51 936 887 145', 'Desayuno Corporativo Andino',      31,  70,  'Junta de accionistas',   'confirmado',     310.00, null,                                                            -9),

  ('Silvia Rocha',      'Educatec Perú',            'srocha@educatec.pe',                   '+51 921 664 038', 'Coffee Break Ejecutivo',           18,  90,  'Congreso educativo',     'en_negociacion',   0.00, 'Piden descuento por volumen. Pendiente aprobar.',              -11),
  ('Marco Zevallos',    'Naviera Pacífico',         'mzevallos@navierapacifico.com',        '+51 909 233 470', 'Cena de Gala Fin de Año',         126,  150, 'Cena de fin de año',     'en_negociacion',2500.00, 'Cotización tentativa, fecha por confirmar con gerencia.',       -7),
  ('Lorena Bustamante', 'Seguros Horizonte',        'lbustamante@horizonte.pe',             '+51 918 550 926', 'Almuerzo Ejecutivo Tres Tiempos',  40,  28,  'Reunión regional',       'en_negociacion', 180.00, 'Evalúan subir a 40 personas.',                                  -5),

  ('Andrés Palomino',   'Logística Interandina',    'apalomino@interandina.pe',             '+51 987 001 334', 'Coffee Break Ejecutivo',           27,  25,  'Taller interno',         'cotizado',         0.00, null,                                                            -3),
  ('Valeria Núñez',     'Studio Kaizen',            'vnunez@studiokaizen.design',           '+51 999 812 007', 'Cóctel de Lanzamiento',            54,  60,  'Apertura de oficina',    'cotizado',         0.00, '¿Incluyen mobiliario lounge?',                                  -2),
  ('Héctor Ramírez',    'Distribuidora El Roble',   'hramirez@elroble.com.pe',              '+51 945 227 619', 'Desayuno Corporativo Andino',      16,  22,  'Reunión de ventas',      'cotizado',         0.00, 'Necesita respuesta esta semana.',                                0)
) as v(cliente, empresa, email, telefono, paquete, dias_evento, personas,
       tipo, estado, cargos, comentarios, dias_creado)
join public.paquetes pq on pq.nombre = v.paquete;

-- ───────────────────────────────────────────────────────────────────────────
-- Mensajes de contacto
-- ───────────────────────────────────────────────────────────────────────────

insert into public.mensajes (nombre, email, mensaje, leido, created_at) values
  ('Gabriela Ortiz', 'gortiz@corporacionlima.pe',
   '¿Atienden eventos en el norte chico? Tenemos una planta en Huaral y necesitamos servicio mensual para 40 personas.',
   true,  now() - interval '9 days'),
  ('Renzo Ibáñez',   'renzo.ibanez@gmail.com',
   'Quisiera saber si manejan menús veganos completos y si tienen certificación HACCP vigente. Gracias.',
   true,  now() - interval '4 days'),
  ('Karina Suárez',  'ksuarez@grupovertice.com',
   'Buenas tardes, necesito una cotización para un coffee break recurrente los martes durante tres meses.',
   false, now() - interval '1 day');

commit;
