# Aurea Catering — panel interno

Panel de gestión del catering. Comparte el sistema de diseño y los datos de
demostración con `aurea-web`, el sitio público.

**Stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Recharts

## Puesta en marcha

Sin backend ni variables de entorno:

```bash
npm install && npm run dev
```

Arranca en el puerto **5174**, distinto del 5173 de `aurea-web`, para poder
tener las dos apps levantadas a la vez.

**Acceso:** `demo@aurea.pe` / `demo1234`, ya rellenados en la pantalla de login.

## Secciones

| Ruta            | Contenido                                                  |
| --------------- | ---------------------------------------------------------- |
| `/login`        | Acceso                                                      |
| `/`             | Dashboard: 4 KPIs, eventos por mes, estado de cotizaciones  |
| `/cotizaciones` | Tabla con filtros y panel de detalle con estado y cargos    |
| `/paquetes`     | CRUD, publicar/ocultar y selector de platos incluidos       |
| `/platos`       | CRUD simple con buscador                                    |

## Decisiones

**El login es de atrezo.** Compara contra una constante y guarda un indicador en
`localStorage`. Cualquiera puede escribir esa clave y entrar, o leer las
credenciales en el código. No es un descuido: sin servidor no hay nada que
firmar ni que proteger, y los datos son ficticios y viven en el navegador de
quien mira. Existe para que la demo enseñe la pantalla y el flujo de sesión.

**El total de un evento se calcula en un solo sitio.** `recalcularTotal`, en
`lib/queries.ts`. Antes era un trigger de PostgreSQL; ahora tres operaciones
distintas pueden alterarlo —editar cargos, cambiar el precio de un paquete,
crear una cotización— y todas pasan por la misma función para que no se
desincronicen.

**Borrar arrastra lo que dependía.** Eliminar un paquete quita sus relaciones
con platos y deja en `null` el `paquete_id` de sus cotizaciones, replicando el
`on delete cascade` y el `on delete set null` del esquema original.

**Detalle en panel lateral y no en modal.** Al revisar cotizaciones seguidas
conviene no perder de vista la tabla. Usa `<dialog>` nativo, que aporta el foco
atrapado y el cierre con Esc sin librerías.

**Recharts no lee variables CSS.** Los colores del gráfico se leen del documento
con `getComputedStyle` en tiempo de render, para que sigan al tema como el resto
del sistema en vez de quedar clavados.

## Sistema de diseño

Copia literal del de `aurea-web` (`src/styles/`, `src/components/ui/`,
`src/theme/`, `src/demo/`). Si cambia allí, se copia aquí sin adaptaciones.

Dirección: Soft UI profesional, con superficies opacas y sombras suaves. Sin
translucidez, precisamente porque aquí el protagonista son los datos: el texto de
una tabla tiene que leerse igual sea lo que sea que quede por detrás.

## Estado

Fase 2 construida y **verificada end-to-end**: login, dashboard con los 4 KPIs y
los dos gráficos, y el CRUD completo —crear, editar, borrar con cascada y
restaurar— comprobado contra el almacén y tras recargar la página.

## Limitación conocida

Cada aplicación tiene su propio `localStorage`, porque el navegador lo aísla por
origen y son dos puertos distintos (y en producción serán dos dominios). Una
cotización enviada desde el sitio público **no aparece** aquí. Para que ese
recorrido funcione habría que servir ambas desde el mismo origen, por ejemplo
este panel bajo `/admin`.

## Nota sobre `npm audit`

Mismo aviso de React Router que en `aurea-web` (`GHSA-qwww-vcr4-c8h2`, CSRF en
modo RSC). No aplica: SPA de cliente, sin RSC ni server actions.
