# Aurea Catering

Sistema de catering corporativo formado por **dos aplicaciones independientes
que comparten una base de datos**. Proyecto de portafolio; Aurea Catering es una
empresa ficticia.

**Stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Supabase · Vercel

---

## Qué hay aquí

```
aurea-web/     Sitio público — cataloga y vende          → puerto 5173
aurea-admin/   Panel interno — gestiona, tras login      → puerto 5174
supabase/      Esquema SQL, políticas RLS y datos demo
REPORTE.md     Análisis del estado del proyecto
```

Están en un solo repositorio porque comparten la base de datos y 1 371 líneas de
sistema de diseño. Son dos despliegues distintos: Vercel permite publicar cada
subcarpeta como un proyecto independiente mediante la opción *Root Directory*.

---

## Puesta en marcha

### 1. Base de datos

Crea un proyecto en [supabase.com](https://supabase.com) y ejecuta en el **SQL
Editor**, uno por uno y en orden, los scripts de [`supabase/`](supabase/).
El detalle está en [supabase/README.md](supabase/README.md).

### 2. Aplicaciones

Cada una por separado:

```bash
cd aurea-web && npm install && cp .env.example .env.local
```

```bash
cd aurea-admin && npm install && cp .env.example .env.local
```

Rellena ambos `.env.local` con la *Project URL* y la *anon key* del **mismo**
proyecto Supabase.

> La URL va sin ruta: `https://abcdefgh.supabase.co`, no
> `https://abcdefgh.supabase.co/rest/v1/`. La librería añade `/rest/v1` y
> `/auth/v1` por su cuenta.

### 3. Usuario del panel

En Supabase → **Authentication → Users → Add user**, con *Auto Confirm User*
marcado. Sin eso, Supabase espera una confirmación por correo que nunca llega.

### 4. Arrancar

```bash
npm run dev --prefix aurea-web
```

```bash
npm run dev --prefix aurea-admin
```

---

## Cómo funciona la seguridad

La clave `anon` es pública por diseño y ambas apps usan la misma. Lo que separa
lo que puede hacer un visitante de lo que puede hacer un administrador son las
**políticas RLS de PostgreSQL**, evaluadas en el servidor.

Consecuencia: la guarda de rutas del panel es una comodidad de interfaz, no una
barrera. Quien la saltase recibiría cero filas igualmente.

El rol público solo puede leer el catálogo publicado y escribir cotizaciones.
No puede leerlas de vuelta, ni modificar precios, ni ver los paquetes en
borrador. Las pruebas que lo demuestran están en
[REPORTE.md](REPORTE.md#4-verificación-de-seguridad).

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
| 1 — Sitio público | Construida y verificada con datos reales |
| 2 — Panel interno | Construida; pantallas autenticadas sin verificar |
| 3 — Despliegue | No iniciada |

Ver [REPORTE.md](REPORTE.md) para el análisis completo, las métricas medidas y
los riesgos abiertos.
