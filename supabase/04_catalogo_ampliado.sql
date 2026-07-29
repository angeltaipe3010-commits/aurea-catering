-- ═══════════════════════════════════════════════════════════════════════════
-- AUREA CATERING — Ampliación del catálogo
--
-- Añade 20 platos y 9 paquetes a los que ya sembró 03_seed.sql, para que el
-- catálogo público se vea poblado (13 paquetes visibles = más de 4 filas en
-- la rejilla de tres columnas).
--
-- ADITIVO E IDEMPOTENTE: no borra nada y se puede reejecutar sin duplicar,
-- porque cada inserción comprueba antes si el nombre ya existe. Al contrario
-- que 03_seed.sql, es seguro ejecutarlo sobre datos existentes.
--
-- Orden: después de 03_seed.sql. Si algún día reinicias con 03, vuelve a
-- pasar este para recuperar el catálogo ampliado.
-- ═══════════════════════════════════════════════════════════════════════════

begin;

-- ───────────────────────────────────────────────────────────────────────────
-- Platos nuevos (20)
-- ───────────────────────────────────────────────────────────────────────────

insert into public.platos (nombre, descripcion, categoria_id, foto_url)
select v.nombre, v.descripcion, c.id, v.foto_url
from (values
  ('Pan de yema con mantequilla de hierbas', 'Horneado cada mañana, servido tibio.',                        'Panadería y bollería', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=80'),
  ('Muffin de arándanos',                    'Bizcocho húmedo con arándanos frescos y costra de azúcar.',   'Panadería y bollería', 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=800&q=80'),
  ('Tequeños de queso',                      'Masa crocante rellena de queso fresco, con salsa de huacatay.','Panadería y bollería', 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=800&q=80'),
  ('Bagel de salmón ahumado',                'Queso crema, alcaparras y eneldo sobre bagel artesanal.',      'Panadería y bollería', 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=800&q=80'),

  ('Ceviche clásico en cuchara',             'Pesca del día en leche de tigre, servido en porción individual.','Entradas frías',     'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=800&q=80'),
  ('Ensalada César con pollo',               'Romana, parmesano curado, crotones y aderezo de la casa.',     'Entradas frías',       'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=800&q=80'),
  ('Carpaccio de res',                       'Láminas finas con rúcula, parmesano y aceite de oliva.',       'Entradas frías',       'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=800&q=80'),
  ('Hummus con crudités',                    'Garbanzo, tahini y limón con bastones de verdura fresca.',     'Entradas frías',       'https://images.unsplash.com/photo-1542367592-8849eb950fd8?w=800&q=80'),

  ('Empanaditas de ají de gallina',          'Versión en bocado del clásico limeño.',                        'Entradas calientes',   'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=800&q=80'),
  ('Pulpo al olivo templado',                'Pulpo cocido a baja temperatura con crema de aceituna botija.','Entradas calientes',   'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=800&q=80'),
  ('Chicharrón de calamar',                  'Rebozado ligero con salsa criolla y limón.',                   'Entradas calientes',   'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80'),
  ('Mini hamburguesa de res',                'Pan brioche, cheddar madurado y cebolla caramelizada.',        'Entradas calientes',   'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80'),

  ('Ají de gallina',                         'Crema de ají amarillo con pollo deshilachado y nuez.',         'Fondos',               'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80'),
  ('Salmón a la parrilla',                   'Con salsa de maracuyá y vegetales salteados.',                 'Fondos',               'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=80'),
  ('Pollo relleno de espinaca y ricotta',    'Suprema de pollo con reducción de vino blanco.',               'Fondos',               'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800&q=80'),
  ('Lasaña de verduras asadas',              'Berenjena, calabacín y pimiento con bechamel (vegetariana).',  'Fondos',               'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=800&q=80'),

  ('Puré de camote al tomillo',              'Camote nativo con mantequilla y tomillo fresco.',              'Guarniciones',         'https://images.unsplash.com/photo-1604908177453-7462950a6a3b?w=800&q=80'),
  ('Vegetales grillados',                    'Espárrago, zanahoria baby y pimiento a la parrilla.',          'Guarniciones',         'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80'),

  ('Cheesecake de maracuyá',                 'Base de galleta con cobertura de maracuyá fresco.',            'Postres',              'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800&q=80'),
  ('Brownie con helado de vainilla',         'Servido tibio, con nuez pecana.',                              'Postres',              'https://images.unsplash.com/photo-1607920591413-4ec007e70023?w=800&q=80')
) as v(nombre, descripcion, categoria, foto_url)
join public.categorias_platos c on c.nombre = v.categoria
where not exists (select 1 from public.platos p where p.nombre = v.nombre);

-- ───────────────────────────────────────────────────────────────────────────
-- Paquetes nuevos (9)
--
-- Repartidos entre los cinco enfoques para que el filtro del catálogo devuelva
-- resultados en todos: con uno solo por categoría el filtro parece roto.
-- ───────────────────────────────────────────────────────────────────────────

insert into public.paquetes
  (nombre, descripcion, enfoque, precio_por_persona, minimo_personas, visible, foto_url)
select v.*
from (values
  ('Coffee Break Express',
   'Formato de 30 minutos para pausas cortas entre sesiones. Café de altura, infusiones, fruta y dos bocaditos por persona. Montaje y retiro en menos de una hora.',
   'coffee_break', 19.00, 10, true,
   'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=1200&q=80'),

  ('Coffee Break Premium',
   'Barra de café de especialidad con barista, repostería fina, tabla de quesos y jugos prensados en frío. Para comités y visitas de alto perfil.',
   'coffee_break', 46.00, 20, true,
   'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80'),

  ('Desayuno Continental',
   'Bollería, panes artesanales, embutidos, quesos, fruta de estación y bebidas calientes. El clásico que nunca falla para arrancar una jornada.',
   'desayuno_corporativo', 34.00, 15, true,
   'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=1200&q=80'),

  ('Desayuno de Trabajo Ligero',
   'Pensado para reuniones tempranas de directorio: opciones frescas, sin frituras, con estación de café permanente durante toda la sesión.',
   'desayuno_corporativo', 27.00, 12, true,
   'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=1200&q=80'),

  ('Almuerzo Buffet Corporativo',
   'Servicio de buffet con dos entradas, tres fondos, guarniciones y postre. Ideal para plantillas grandes y horarios escalonados.',
   'almuerzo_ejecutivo', 58.00, 40, true,
   'https://images.unsplash.com/photo-1555244162-803834f70033?w=1200&q=80'),

  ('Almuerzo Saludable',
   'Menú equilibrado con proteína magra, granos andinos y vegetales de estación. Opciones vegetarianas y sin gluten sin coste adicional.',
   'almuerzo_ejecutivo', 49.00, 20, true,
   'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&q=80'),

  ('Cóctel Corporativo Clásico',
   'Formato de pie con seis bocaditos por persona, barra de vinos y espumantes. El estándar para cierres de trimestre y celebraciones internas.',
   'coctel', 72.00, 30, true,
   'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=1200&q=80'),

  ('Cóctel de Bienvenida',
   'Recepción breve de 45 minutos antes de una cena o conferencia. Cuatro bocaditos, espumante y jugos naturales.',
   'coctel', 38.00, 25, true,
   'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80'),

  ('Cena Corporativa Tres Tiempos',
   'Servicio en mesa con entrada, fondo y postre, montaje completo y personal de sala. Alternativa a la cena de gala para grupos medianos.',
   'cena_gala', 118.00, 30, true,
   'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1200&q=80')
) as v(nombre, descripcion, enfoque, precio, minimo, visible, foto_url)
where not exists (select 1 from public.paquetes p where p.nombre = v.nombre);

-- ───────────────────────────────────────────────────────────────────────────
-- Composición de los paquetes nuevos
-- ───────────────────────────────────────────────────────────────────────────

insert into public.paquete_platos (paquete_id, plato_id)
select pq.id, pl.id
from (values
  ('Coffee Break Express',          'Croissant de mantequilla'),
  ('Coffee Break Express',          'Muffin de arándanos'),
  ('Coffee Break Express',          'Estación de café de altura'),

  ('Coffee Break Premium',          'Croissant de mantequilla'),
  ('Coffee Break Premium',          'Muffin de arándanos'),
  ('Coffee Break Premium',          'Bagel de salmón ahumado'),
  ('Coffee Break Premium',          'Tabla de quesos y charcutería'),
  ('Coffee Break Premium',          'Tartaleta de lúcuma'),
  ('Coffee Break Premium',          'Estación de café de altura'),

  ('Desayuno Continental',          'Pan de yema con mantequilla de hierbas'),
  ('Desayuno Continental',          'Croissant de mantequilla'),
  ('Desayuno Continental',          'Muffin de arándanos'),
  ('Desayuno Continental',          'Tabla de quesos y charcutería'),
  ('Desayuno Continental',          'Estación de café de altura'),

  ('Desayuno de Trabajo Ligero',    'Pan de yema con mantequilla de hierbas'),
  ('Desayuno de Trabajo Ligero',    'Ensalada de quinua y palta'),
  ('Desayuno de Trabajo Ligero',    'Hummus con crudités'),
  ('Desayuno de Trabajo Ligero',    'Estación de café de altura'),

  ('Almuerzo Buffet Corporativo',   'Ensalada César con pollo'),
  ('Almuerzo Buffet Corporativo',   'Causa limeña de langostinos'),
  ('Almuerzo Buffet Corporativo',   'Ají de gallina'),
  ('Almuerzo Buffet Corporativo',   'Arroz con mariscos'),
  ('Almuerzo Buffet Corporativo',   'Lasaña de verduras asadas'),
  ('Almuerzo Buffet Corporativo',   'Vegetales grillados'),
  ('Almuerzo Buffet Corporativo',   'Brownie con helado de vainilla'),

  ('Almuerzo Saludable',            'Ensalada de quinua y palta'),
  ('Almuerzo Saludable',            'Hummus con crudités'),
  ('Almuerzo Saludable',            'Salmón a la parrilla'),
  ('Almuerzo Saludable',            'Pollo relleno de espinaca y ricotta'),
  ('Almuerzo Saludable',            'Vegetales grillados'),
  ('Almuerzo Saludable',            'Cheesecake de maracuyá'),

  ('Cóctel Corporativo Clásico',    'Ceviche clásico en cuchara'),
  ('Cóctel Corporativo Clásico',    'Carpaccio de res'),
  ('Cóctel Corporativo Clásico',    'Tequeños de queso'),
  ('Cóctel Corporativo Clásico',    'Empanaditas de ají de gallina'),
  ('Cóctel Corporativo Clásico',    'Chicharrón de calamar'),
  ('Cóctel Corporativo Clásico',    'Mini hamburguesa de res'),
  ('Cóctel Corporativo Clásico',    'Cheesecake de maracuyá'),

  ('Cóctel de Bienvenida',          'Tequeños de queso'),
  ('Cóctel de Bienvenida',          'Ceviche clásico en cuchara'),
  ('Cóctel de Bienvenida',          'Hummus con crudités'),
  ('Cóctel de Bienvenida',          'Empanaditas de ají de gallina'),

  ('Cena Corporativa Tres Tiempos', 'Carpaccio de res'),
  ('Cena Corporativa Tres Tiempos', 'Pulpo al olivo templado'),
  ('Cena Corporativa Tres Tiempos', 'Salmón a la parrilla'),
  ('Cena Corporativa Tres Tiempos', 'Solomillo en salsa de pimienta'),
  ('Cena Corporativa Tres Tiempos', 'Puré de camote al tomillo'),
  ('Cena Corporativa Tres Tiempos', 'Cheesecake de maracuyá')
) as v(paquete, plato)
join public.paquetes pq on pq.nombre = v.paquete
join public.platos   pl on pl.nombre = v.plato
where not exists (
  select 1 from public.paquete_platos pp
  where pp.paquete_id = pq.id and pp.plato_id = pl.id
);

commit;

-- Comprobación rápida: 38 platos, 14 paquetes (13 visibles).
select
  (select count(*) from public.platos)                     as platos,
  (select count(*) from public.paquetes)                   as paquetes,
  (select count(*) from public.paquetes where visible)     as visibles,
  (select count(*) from public.paquete_platos)             as relaciones;
