# Aurea Catering

Sistema de catering corporativo formado por **dos aplicaciones independientes
que comparten el sistema de diseño y los datos**. Proyecto de portafolio; Aurea
Catering es una empresa ficticia.

**Stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Vercel

---

## Qué hay aquí

```
aurea-web/     Sitio público — cataloga y vende          → puerto 5173
aurea-admin/   Panel interno — gestiona, tras login      → puerto 5174
supabase/      Esquema SQL y políticas RLS (referencia)
REPORTE.md     Análisis del estado del proyecto
```

Las dos apps van en el mismo repositorio porque comparten 1 371 líneas de
sistema de diseño y la misma semilla de datos. Se despliegan por separado:
Vercel permite publicar cada subcarpeta como un proyecto independiente mediante
la opción *Root Directory*.

| Carpeta | Root Directory en Vercel | Variables de entorno |
|---|---|---|
| `aurea-web` | `aurea-web` | ninguna |
| `aurea-admin` | `aurea-admin` | ninguna |

Ambas llevan un `vercel.json` que redirige cualquier ruta a `index.html`. Sin
eso, entrar directamente en `/catalogo` o `/cotizaciones` daría 404: son SPA con
enrutado de cliente, y el servidor no tiene un archivo en esas rutas.

---

## Modo demostración

**Las dos aplicaciones funcionan sin backend.** No hay que instalar nada aparte
ni configurar variables de entorno:

```bash
npm install --prefix aurea-web && npm run dev --prefix aurea-web
```

```bash
npm install --prefix aurea-admin && npm run dev --prefix aurea-admin
```

Panel: `demo@aurea.pe` / `demo1234`, ya rellenados en la pantalla de acceso.

Los datos parten de una semilla fija incrustada en `src/demo/semilla.ts` (14
paquetes, 38 platos, 14 cotizaciones) y se guardan en el `localStorage` de quien
visita la demo. Eso significa que quien la prueba puede **crear, editar y borrar
de verdad**: sus cambios sobreviven a recargar la página, no afectan a nadie más
y se deshacen con el botón *Restaurar datos*.

> **Limitación conocida.** Cada aplicación tiene su propio `localStorage`,
> porque el navegador lo aísla por origen y son dos puertos (y en producción
> serán dos dominios). Una cotización enviada desde el sitio público **no
> aparece** en el panel. Para que ese recorrido funcione habría que servir
> ambas desde el mismo origen, por ejemplo el panel bajo `/admin`.

### La carpeta `supabase/`

Se conserva aunque ya no se use. Contiene el esquema real —6 tablas, 26
políticas RLS, 4 triggers— y documenta cómo estaba resuelta la seguridad cuando
el proyecto tenía servidor. Volver a conectarlo es cuestión de reescribir
`src/lib/queries.ts` en cada app; las firmas de las funciones se conservaron
idénticas a propósito.

---

## Dónde vive ahora la lógica de negocio

Con Supabase, las reglas que impedían a un visitante manipular sus propias
cotizaciones vivían en el servidor: RLS decidía qué filas podía tocar y un
trigger normalizaba lo que enviaba. Sin backend, esas reglas bajan al cliente
(`src/lib/queries.ts` y `src/demo/almacen.ts`):

- solo se listan los paquetes publicados, y uno en borrador no es accesible ni
  conociendo su enlace
- una cotización nueva nace siempre como `cotizado`, con cargos a cero y el
  total recalculado desde el precio real del paquete
- borrar un paquete arrastra sus relaciones y deja en `null` el `paquete_id` de
  sus cotizaciones, replicando el `on delete cascade` del esquema

**Esto no es seguridad, y no pretende serlo.** Cualquiera puede abrir la consola
del navegador y saltárselo. Es aceptable porque no hay nada que proteger: los
datos son ficticios y viven en el navegador de quien mira. El mismo criterio se
aplica al login del panel, que es una puerta de atrezo.

---

## Sistema de diseño

Vive en `aurea-web/src/styles/` y está **copiado literalmente** en
`aurea-admin/`. Junto con los componentes de `components/ui/`, el tema y los
tipos, son 19 archivos y 1 371 líneas duplicadas.

Si cambias algo en `aurea-web`, hay que copiarlo al panel. Es la deuda técnica
principal del proyecto y está documentada como tal en el reporte.

Dirección: Soft UI profesional, azul cielo con acento de ámbar tostado, tema
claro y oscuro mediante variables CSS. Las 34 parejas de color del sistema pasan
WCAG AA en ambos temas. Detalle en
[aurea-web/README.md](aurea-web/README.md#sistema-de-diseño).

---

## Estado

| Fase | Estado |
|---|---|
| 1 — Sitio público | Construida y verificada end-to-end |
| 2 — Panel interno | Construida y verificada end-to-end |
| 3 — Despliegue | No iniciada |

Ver [REPORTE.md](REPORTE.md) para el análisis completo, las métricas medidas y
los riesgos abiertos.
