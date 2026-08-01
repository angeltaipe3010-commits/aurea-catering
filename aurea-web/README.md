# Aurea Catering — sitio público

Sitio de venta de un servicio de catering corporativo ficticio. Comparte el
sistema de diseño y los datos de demostración con `aurea-admin`, el panel
interno.

**Stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS 4

## Puesta en marcha

Sin backend ni variables de entorno:

```bash
npm install && npm run dev
```

Los datos salen de `src/demo/semilla.ts` y se guardan en el `localStorage` del
visitante. Ver el [README raíz](../README.md#modo-demostración).

## Páginas

| Ruta            | Contenido                                                         |
| --------------- | ----------------------------------------------------------------- |
| `/`             | Hero, cómo funciona, 3 paquetes destacados, confianza, CTA        |
| `/catalogo`     | Grid de paquetes con filtro por enfoque (el filtro vive en la URL) |
| `/paquete/:id`  | Detalle, platos incluidos y formulario de cotización              |
| `/nosotros`     | Historia, zona de cobertura con mapa, contacto y WhatsApp         |

Los identificadores son slugs, no UUID: `/paquete/coffee-break-express` es
legible y, sobre todo, un enlace compartido funciona en otro navegador.

## Estado

Fase 1 construida y **verificada end-to-end**: catálogo, filtros, detalle,
bloqueo de paquetes en borrador y envío de una cotización con sus reglas de
negocio (estado forzado, cargos a cero, total recalculado).

## Sistema de diseño

Vive en `src/styles/` y es **idéntico en las dos apps**. Si cambia aquí, se
copia al otro repo sin adaptaciones: es el contrato visual común.

### Las tres capas de `tokens.css`

1. **Primitivas** (`@theme`) — la paleta cruda: `--color-azul-600`,
   `--color-gris-200`. No cambian con el tema.
2. **Semánticas** (`:root` y `.dark`) — qué significa cada color: `--surface`,
   `--fg-muted`, `--brand`. **Aquí, y solo aquí, vive claro/oscuro.**
3. **Puente** (`@theme inline`) — expone las semánticas como utilidades de
   Tailwind: `bg-surface`, `text-fg-muted`, `border-line`.

> **Regla:** los componentes usan solo la capa semántica. Escribir
> `bg-azul-600` en un componente lo deja clavado en un tono y rompe el tema
> oscuro; lo correcto es `bg-brand`.

Los nombres de las primitivas (`azul`, `ámbar`, `gris`) son deliberadamente
descriptivos y no de marca: así no se confunden con los semánticos `brand` y
`accent`, que son los que sí deben usarse en los componentes.

El modificador `inline` es lo que hace que esto funcione: Tailwind emite
`var(--brand)` en lugar de resolver el valor, así que la utilidad sigue al tema.

### Dirección visual

**Soft UI profesional.** Superficies opacas, sombras suaves en capas y radios
generosos. Sin cristal ni translucidez: el texto se lee igual sobre cualquier
fondo, y en el panel eso no es un lujo sino un requisito.

El redondeo es la mitad de la sensación de cercanía; la otra mitad es la
tipografía. Ninguna de las dos necesita efectos.

### Marca

- **Azul de cielo** (`--color-azul-*`) como color principal. Luminoso y cordial:
  más claro y menos verdoso que un azul petróleo, que resulta severo. Tampoco es
  el azul por defecto de Bootstrap, más saturado y frío.
- **Ámbar tostado** (`--color-ambar-*`) como acento. El azul aporta confianza
  pero es frío, y esto es comida: el acento cálido es lo que despierta el
  apetito. Terracota antes que dorado, que quedaba distante.
- **Neutros casi puros** (`--color-gris-*`), con un punto mínimo de azul. Un gris
  frío junto a un azul cordial lo enfría de vuelta.

En tema oscuro el azul **sube** de claridad (600 → 300) y el texto que va encima
se oscurece. No es el tema claro invertido.

### Tipografía

| Familia           | Uso                                     |
| ----------------- | --------------------------------------- |
| Poppins           | Titulares (`font-display`)              |
| Plus Jakarta Sans | Texto e interfaz (`font-sans`, defecto) |
| JetBrains Mono    | Cifras del panel (`font-mono`)          |

Poppins es geométrica de trazo circular: esa redondez es lo que la hace cordial
sin dejar de ser corporativa. Plus Jakarta Sans para el texto, muy legible en
cuerpos pequeños.

### Contraste

Las 34 parejas de color del sistema pasan WCAG AA (≥ 4.5:1) en ambos temas. Tres
tokens se ajustaron por este motivo y conviene no revertirlos a ojo:

- `--color-ambar-600` es `#b5561a` y no un naranja más vivo, para que el acento
  aguante como color de texto (4.87:1) y no solo como adorno.
- `--fg-subtle` usa medios pasos propios (`gris-450` en oscuro, `gris-550` en
  claro); `gris-500` se quedaba en 4.1:1 en los dos temas.
- El botón de peligro usa `--fg-on-danger`, no blanco: en oscuro `--danger` es
  un salmón claro y el blanco encima daba 2.4:1.

### Toque y cursor

Dos correcciones que la capa base aplica una vez para todo el sistema:

- **Cursor.** Tailwind 4 retiró el `cursor: pointer` que su preflight ponía en
  los botones, así que el navegador les deja la flecha y no parecen pulsables.
  `base.css` lo restituye para `button`, `[role=button]`, `summary` y `label[for]`.
- **Área táctil.** La clase `toque-amplio` lleva los controles de icono al mínimo
  de 44×44 px, pero solo bajo `@media (pointer: coarse)`. Con ratón se quedan
  compactos, que es lo que una interfaz densa como el panel agradece.

### Utilidades propias

`contenedor` (ancho de contenido común a ambas apps), `panel` (la superficie del
sistema), `panel-interactivo` (la misma, con respuesta al cursor, para tarjetas
que son enlaces), `filete` (el trazo de ámbar bajo los titulares), `velo-marca`
(degradado tenue para secciones destacadas), `trama` (fondo de sección),
`texto-marca` (degradado sobre texto grande).

`panel-interactivo` anima la sombra y un desplazamiento de 2 px, nunca la
escala: escalar una tarjeta dentro de una grilla empuja a sus vecinas. Y respeta
`prefers-reduced-motion`.

### Tema claro/oscuro

`ThemeProvider` escribe la clase `.dark` en `<html>`; el CSS no consulta
`prefers-color-scheme` directamente, para que una elección explícita del usuario
gane siempre a la preferencia del sistema.

El selector expone dos estados, claro y oscuro. En la primera visita, sin
elección guardada, se sigue la preferencia del sistema operativo y se marca como
activo el tema que realmente se está viendo. Contrapartida asumida: una vez
elegido uno explícitamente, no hay forma desde la interfaz de volver al modo
automático.

El script en línea de `index.html` aplica el tema antes del primer pintado. Si
tocas la lógica de `ThemeProvider.tsx`, hay que actualizarlo también.

## Estructura

```
src/
  components/ui/   Primitivos compartidos con aurea-admin
  demo/            semilla.ts (datos fijos) y almacen.ts (CRUD + localStorage)
  lib/             queries.ts, constantes de dominio, cn()
  styles/          tokens.css · base.css · utilities.css
  theme/           ThemeProvider y su contexto
  types/           tipos del modelo de datos
```

`src/demo/semilla.ts` está **generado** desde `../supabase/03_seed.sql` y
`04_catalogo_ampliado.sql`; no se edita a mano. `src/lib/constants.ts` y
`src/types/database.ts` siguen reflejando el esquema de `../supabase/`, que se
conserva como referencia por si se vuelve a conectar un backend.

## Comandos

```bash
npm run dev
```

```bash
npm run build
```

## Nota sobre `npm audit`

Queda un aviso de React Router (`GHSA-qwww-vcr4-c8h2`, CSRF en modo RSC) que
afecta a todo el rango 7.12–7.18. No aplica a esta app: es una SPA de cliente,
sin RSC ni server actions. Bajar a 7.11 no es solución — esa versión arrastra 14
avisos, varios sí relevantes.
