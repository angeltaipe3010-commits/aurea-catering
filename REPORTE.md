# Aurea Catering — Reporte de proyecto

Sistema de catering corporativo compuesto por dos aplicaciones independientes
que comparten una base de datos Supabase.

Fecha del reporte: **28 de julio de 2026**

---

## 1. Resumen ejecutivo

| | |
|---|---|
| **Fase 1** — sitio público | Construida y verificada con datos reales |
| **Fase 2** — panel interno | Construida; **pantallas autenticadas sin verificar** |
| **Fase 3** — despliegue | No iniciada |

El proyecto está funcionalmente completo en las fases 1 y 2. Compila sin errores
ni avisos de lint en ambas aplicaciones, y la base de datos está desplegada y
operativa en Supabase con datos de demostración cargados.

**El punto débil principal no es el código, sino la verificación:** todo el
panel de administración por detrás del login se ha comprobado únicamente a nivel
de compilación. Nunca se ha visto funcionando con datos.

---

## 2. Arquitectura

```
                     ┌──────────────────────────┐
                     │   Supabase (nube)        │
                     │   PostgreSQL + Auth      │
                     │   6 tablas · 26 políticas│
                     └────────┬────────┬────────┘
                     rol anon │        │ rol authenticated
                  ┌───────────┘        └───────────┐
        ┌─────────▼─────────┐          ┌───────────▼────────┐
        │    aurea-web      │          │    aurea-admin     │
        │  sitio público    │          │  panel interno     │
        │  puerto 5173      │          │  puerto 5174       │
        │  sin sesión       │          │  con Supabase Auth │
        └───────────────────┘          └────────────────────┘
```

Las dos aplicaciones son repositorios independientes. No comparten código por
importación: **el sistema de diseño está duplicado por copia** (ver §8, riesgo
principal).

### Decisión de seguridad central

La seguridad no vive en el cliente. Ambas apps usan la misma clave `anon`, que
es pública por diseño. Lo que separa lo que puede hacer un visitante de lo que
puede hacer un administrador son las políticas RLS de PostgreSQL, evaluadas en
el servidor.

Consecuencia práctica: la guarda de rutas del panel (`RutaProtegida`) es una
comodidad de interfaz, no una barrera. Quien la saltase recibiría cero filas.

---

## 3. Base de datos

### Objetos

| Objeto | Cantidad |
|---|---|
| Tablas | 6 |
| Políticas RLS | 26 |
| Índices | 9 |
| Triggers | 4 |
| Funciones | 3 |
| Restricciones `CHECK` | 25 |

### Modelo

```
categorias_platos ──< platos >──< paquete_platos >──< paquetes
                                                          │
                                                          ˅
                                                       eventos
mensajes  (independiente)
```

### Scripts

| Archivo | Naturaleza | Qué hace |
|---|---|---|
| `01_schema.sql` | Idempotente | Tipos, tablas, índices, triggers |
| `02_rls.sql` | Idempotente | Privilegios por rol y 26 políticas |
| `03_seed.sql` | **Destructivo** | `truncate` + datos base |
| `04_catalogo_ampliado.sql` | Aditivo | Amplía a 38 platos y 14 paquetes |
| `05_estado_cancelado.sql` | Idempotente | Añade el estado terminal `cancelado` |
| `06_eventos_cancelados.sql` | Idempotente | Marca 2 cotizaciones como perdidas |

`03` es el único que borra datos. `04` comprueba existencia antes de insertar,
así que se puede reejecutar sin duplicar.

`05` y `06` van separados por una restricción de PostgreSQL: un valor de enum
recién añadido no puede usarse dentro de la misma transacción que lo creó.

### Blindaje del INSERT anónimo

RLS decide **qué filas** se insertan, no **qué columnas**. Sin protección
adicional, cualquiera podría enviar un POST a `/rest/v1/eventos` con
`estado='confirmado'` y `total_estimado=0`.

El trigger `eventos_calcular_total`, cuando detecta rol `anon`:

- fuerza `estado = 'cotizado'`
- anula `cargos_adicionales`
- rechaza fechas pasadas
- rechaza referencias a paquetes no publicados
- recalcula `total_estimado` desde el precio real del paquete

Detalle de implementación relevante: distingue el rol con `auth.role()` (claim
del JWT) y no con `current_user`. Dentro de una función `SECURITY DEFINER`,
`current_user` es siempre el dueño de la función y nunca valdría `anon` — el
blindaje no se activaría jamás.

### Estado actual de los datos (consultado en vivo)

| Tabla | Filas visibles para `anon` |
|---|---|
| `paquetes` | 13 (de 14; 1 en borrador) |
| `platos` | 38 |
| `categorias_platos` | 7 |
| `paquete_platos` | 70 (de 78) |

Las 8 relaciones ocultas corresponden exactamente a los platos del paquete en
borrador. La tabla puente filtra por visibilidad del paquete padre, de modo que
no se puede reconstruir la composición de un borrador.

---

## 4. Verificación de seguridad

Pruebas ejecutadas contra la base de datos real, usando la clave `anon` pública.
Solo casos negativos: ninguna dejó datos.

| Prueba | Resultado esperado | Resultado real |
|---|---|---|
| Leer paquete con `visible=false` | Sin resultados | `[]` |
| Cotizar con fecha pasada | Rechazo del trigger | `P0001 · "La fecha del evento no puede estar en el pasado"` |
| Modificar precio de un paquete | Denegado | `HTTP 401` |
| Borrar un plato | Denegado | `HTTP 401` |
| Leer tabla `eventos` | Denegado | `HTTP 401` |
| Leer tabla `mensajes` | Denegado | `HTTP 401` |

**Las seis pasan.** El modelo de permisos funciona como se diseñó.

**No verificado:** que el trigger fuerce `estado` y `cargos_adicionales` en un
INSERT válido. No es observable desde el rol `anon`, porque este no tiene
permiso de lectura sobre `eventos` — precisamente la protección que se quería.
Requiere comprobarlo desde el panel autenticado.

---

## 5. Aplicaciones

### aurea-web — sitio público

| Ruta | Contenido |
|---|---|
| `/` | Hero, cómo funciona, 3 destacados, confianza, CTA |
| `/catalogo` | Rejilla con filtro por enfoque (el filtro vive en la URL) |
| `/paquete/:id` | Detalle, platos agrupados por categoría, formulario |
| `/nosotros` | Historia, cobertura con mapa, contacto y WhatsApp |
| `*` | 404 |

### aurea-admin — panel interno

| Ruta | Contenido |
|---|---|
| `/login` | Supabase Auth |
| `/` | 4 KPIs, eventos por mes, estado de cotizaciones, últimas recibidas |
| `/cotizaciones` | Tabla con 4 filtros y panel lateral de detalle |
| `/paquetes` | CRUD, publicar/ocultar, selector de platos |
| `/platos` | CRUD con buscador |

Las pantallas de detalle y edición usan paneles laterales deslizantes sobre
`<dialog>` nativo, que aporta foco atrapado y cierre con Esc sin librerías.

### Embudo de cotizaciones

```
cotizado → en_negociacion → confirmado → realizado
                         ↘  cancelado
```

`realizado` y `cancelado` son terminales. El KPI de pendientes se deriva de un
flag `cerrado` en la definición de estados, no de una lista de estados escrita a
mano, para que añadir un estado nuevo no lo desactualice en silencio.

---

## 6. Sistema de diseño

Dirección: **Soft UI profesional**. Superficies opacas, sombras suaves en capas,
radios generosos. Sin translucidez.

### Tres capas de tokens

1. **Primitivas** (`@theme`) — paleta cruda: `--color-azul-600`, `--color-gris-200`
2. **Semánticas** (`:root` / `.dark`) — significado: `--surface`, `--brand`. Aquí vive el tema
3. **Puente** (`@theme inline`) — expone las semánticas como utilidades de Tailwind

El modificador `inline` es lo que hace que funcione: Tailwind emite `var(--brand)`
en lugar de resolver el valor, así que la utilidad sigue al tema.

### Marca

| Rol | Color | Razón |
|---|---|---|
| Principal | Azul cielo `#2c5fb4` | Luminoso y cordial, no severo |
| Acento | Ámbar tostado `#b5561a` | El azul es frío y esto es comida |
| Neutros | Grises casi puros | Un gris frío enfriaría el azul |

Tipografía: **Poppins** (titulares, geométrica y redonda) + **Plus Jakarta Sans**
(texto) + **JetBrains Mono** (cifras del panel).

### Accesibilidad

- **34 parejas de color verificadas**, todas ≥ 4.5:1 en ambos temas
- Tres tokens se ajustaron por contraste y no deben revertirse a ojo:
  `--color-ambar-600`, `--fg-subtle` (medios pasos propios) y `--fg-on-danger`
- `cursor: pointer` restituido en la capa base — Tailwind 4 lo retiró de su preflight
- `toque-amplio` lleva los controles de icono a 44×44 px bajo `pointer: coarse`
- `prefers-reduced-motion` respetado en las animaciones de tarjeta

### Componentes compartidos

`Badge · Button · Card · Field · Imagen · Logo · Skeleton · ThemeToggle`

---

## 7. Métricas

| | aurea-web | aurea-admin | supabase |
|---|---|---|---|
| Archivos fuente | 34 | 38 | 7 |
| Líneas TS/TSX | 2 281 | 2 944 | — |
| Líneas CSS | 452 | 452 | — |
| Líneas SQL | — | — | 812 |
| Bundle JS | 501 KB | 872 KB | — |
| Bundle CSS | 33 KB | 29 KB | — |

Stack: React 19 · TypeScript 6 · Vite 8 · Tailwind CSS 4 · Supabase JS 2 ·
Recharts 3 (solo panel).

Calidad: `tsc` en modo estricto con `noUncheckedIndexedAccess`, y `oxlint`.
Ambas apps: **sin errores ni avisos**.

---

## 8. Riesgos y deuda técnica

Ordenados por severidad.

### Alto

**1. El panel autenticado nunca se ha visto funcionando.**
Dashboard, tablas, formularios CRUD y paneles laterales solo se han verificado a
nivel de compilación. Los cálculos de KPIs, el agrupado por mes, la
sincronización de platos de un paquete y el recálculo de totales son lógica no
trivial sin comprobar. *Mitigación: entrar al panel y recorrer las cuatro
secciones.*

**2. Sistema de diseño duplicado por copia.**
`src/styles/`, `src/components/ui/`, `src/theme/`, `src/lib/constants.ts` y
`src/types/database.ts` son copias literales entre los dos repositorios. Nada
impide que diverjan; el único mecanismo es la disciplina de copiar a mano.
*Mitigación: extraer a un paquete compartido, o aceptar la duplicación y
documentar el procedimiento (hoy está documentado).*

**3. Cero pruebas automatizadas.**
No hay ningún archivo de test. Toda la verificación ha sido manual o mediante
consultas puntuales. Cualquier regresión pasaría inadvertida.

### Medio

**4. Sin control de versiones.**
El proyecto no es un repositorio git. No hay historial ni posibilidad de
revertir. Los `.gitignore` ya están preparados y excluyen los `.env`.

**5. Bundle del panel en 872 KB.**
Supera el umbral de aviso de Vite. Recharts es el grueso. Sin división de código
por ruta ni carga diferida del gráfico.

**6. Imágenes enlazadas a Unsplash.**
Todo el catálogo depende de un servicio externo que puede retirar una foto sin
aviso. Ya ocurrió: 2 de 29 URLs daban 404 al comprobarlas. Mitigado con el
componente `Imagen`, que degrada a un marcador, pero la dependencia sigue.

**7. Aviso de `npm audit` sin resolver.**
React Router `GHSA-qwww-vcr4-c8h2` (CSRF en modo RSC) afecta al rango 7.12–7.18.
No aplica a estas apps —SPA de cliente, sin RSC ni server actions— y bajar a
7.11 es peor: esa versión arrastra 14 avisos.

### Bajo

**8. `useConsulta` desactiva `exhaustive-deps`.**
El hook acepta un array de dependencias arbitrario y silencia la regla. Si se
pasa una función no memorizada, entra en bucle de peticiones.

**9. Sin paginación.**
Las tablas del panel y el catálogo cargan todas las filas. Con 14 eventos es
irrelevante; con 2 000 dejaría de serlo.

**10. Una cotización cancelada puede reabrirse.**
El selector de estado permite volver a cualquier valor. Puede ser deseable o no;
es una decisión de negocio pendiente.

---

## 9. Qué falta para terminar

### Inmediato

- [ ] Recorrer el panel autenticado y verificar las cuatro secciones con datos
- [ ] Comprobar que el trigger fuerza `estado` en una cotización enviada desde la web
- [ ] Crear la cuenta `demo@demo.com` y confirmar que no puede eliminar

### Fase 3

- [ ] Inicializar git y subir ambos repositorios
- [ ] Desplegar en Vercel con variables de entorno separadas
- [ ] Capturas de pantalla para los README
- [ ] Enlaces de demo en la documentación

### Mejoras sugeridas

- [ ] División de código en el panel para bajar el bundle
- [ ] Pruebas de las funciones de cálculo del dashboard
- [ ] Migrar imágenes a Supabase Storage

---

## 10. Nota sobre este reporte

Todas las cifras proceden de mediciones sobre el código y de consultas en vivo a
la base de datos, no de estimaciones. Las pruebas de seguridad de §4 se
ejecutaron contra la instancia real durante la elaboración del reporte.

Lo que aparece marcado como **no verificado** es exactamente eso: no se ha
comprobado, y no debe darse por bueno.
