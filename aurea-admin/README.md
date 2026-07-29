# Aurea Catering — panel interno

Panel de gestión del catering. Comparte base de datos Supabase con `aurea-web`,
el sitio público.

**Stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Supabase Auth · Recharts

## Puesta en marcha

```bash
npm install
```

```bash
cp .env.example .env.local
```

Rellena `.env.local` con los datos del **mismo** proyecto Supabase que usa
`aurea-web`, y crea al menos un usuario en Supabase → Authentication → Users.

```bash
npm run dev
```

Arranca en el puerto **5174**, distinto del 5173 de `aurea-web`, para poder
tener las dos apps levantadas a la vez. Al ser otro origen, además, la sesión
del panel no comparte `localStorage` con el sitio público.

## Secciones

| Ruta            | Contenido                                                  |
| --------------- | ---------------------------------------------------------- |
| `/login`        | Acceso con Supabase Auth                                    |
| `/`             | Dashboard: 4 KPIs, eventos por mes, estado de cotizaciones  |
| `/cotizaciones` | Tabla con filtros y panel de detalle con estado y cargos    |
| `/paquetes`     | CRUD, publicar/ocultar y selector de platos incluidos       |
| `/platos`       | CRUD simple con buscador                                    |

## Decisiones

**La guarda de rutas es comodidad, no seguridad.** `RutaProtegida` evita ver
pantallas vacías, pero quien la saltase recibiría cero filas igualmente: RLS
filtra en el servidor. La seguridad real vive en `../supabase/02_rls.sql`.

**El total de un evento no se calcula aquí.** Al guardar cargos adicionales solo
se envía ese campo; el `total_estimado` lo recalcula el trigger
`eventos_calcular_total`. Duplicar la fórmula en el cliente abriría la puerta a
que las dos versiones se desincronizaran.

**La cuenta demo oculta los botones de eliminar.** Es cosmético: el candado de
verdad es `public.es_usuario_demo()` en las políticas `DELETE`. Si alguien
llamara a la API igualmente, Postgres rechazaría el borrado.

**Detalle en panel lateral y no en modal.** Al revisar cotizaciones seguidas
conviene no perder de vista la tabla. Usa `<dialog>` nativo, que aporta el foco
atrapado y el cierre con Esc sin librerías.

**Recharts no lee variables CSS.** Los colores del gráfico se leen del documento
con `getComputedStyle` en tiempo de render, para que sigan al tema como el resto
del sistema en vez de quedar clavados.

## Sistema de diseño

Es una copia literal del de `aurea-web` (`src/styles/`, `src/components/ui/`,
`src/theme/`). Si cambia allí, se copia aquí sin adaptaciones.

Dirección: Soft UI profesional, con superficies opacas y sombras suaves. Sin
translucidez, precisamente porque aquí el protagonista son los datos: el texto de
una tabla tiene que leerse igual sea lo que sea que quede por detrás.

La única diferencia de criterio frente al sitio público es la densidad. El panel
usa `panel` en todas las superficies y reserva `panel-interactivo` para las
tarjetas que son enlaces; el sitio público se permite más aire y más imagen.

## Estado

Fase 2 construida y compilando. **Sin verificar contra datos reales:** no hay
proyecto Supabase conectado en este equipo, así que las pantallas autenticadas
(dashboard, tablas, formularios) no se han visto con datos. Lo comprobado es que
compilan, que el login renderiza y que la guarda de rutas redirige.

## Nota sobre `npm audit`

Mismo aviso de React Router que en `aurea-web` (`GHSA-qwww-vcr4-c8h2`, CSRF en
modo RSC). No aplica: SPA de cliente, sin RSC ni server actions.
