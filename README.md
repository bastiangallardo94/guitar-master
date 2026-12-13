# Dominando el Mástil — Guía interactiva

Aplicación web en React que convierte la guía **«Dominando el Mástil»** (intervalos, escalas, armonía y geometría de guitarra) en una experiencia navegable, con índices, búsqueda y laboratorios interactivos.

> Contenido original: `source/Libro_Guitarra_Mastil-v4.html`

## Qué incluye

- **8 capítulos** (metodología + 7 módulos) con el contenido completo de la guía original.
- **Índice lateral jerárquico** con apartados desplegables.
- **Índice completo** (`/indice`) con todos los capítulos y sus apartados en una vista.
- **Tabla de contenido por página** con seguimiento de scroll.
- **Búsqueda local** en todo el contenido (`⌘K` / `Ctrl K`), sin backend.
- **4 laboratorios interactivos** portados de la guía original:
  - Entrenador de notas y octavas con modo desafío (Módulo 1).
  - Explorador de inversiones de tríadas y cuatríadas (Módulo 4).
  - Generador del campo armónico con notas fantasma (Módulo 5).
  - Laboratorio libre del mástil con 18 patrones (Módulo 7).
- **Progreso guardado** en `localStorage`: módulos completados y último módulo visitado.
- **Tema claro / oscuro** con detección del sistema y persistencia.
- **Diseño responsive**, con diapasón desplazable en móvil y menú lateral tipo drawer.
- **Impresión / PDF** con estilos de impresión.
- **Copiar tablaturas** con un clic desde los bloques de ejercicio.

## Stack

| Pieza | Uso |
| --- | --- |
| React 19 + TypeScript | UI y componentes |
| Vite 8 | Desarrollo y build |
| React Router 7 | Rutas `/` y `/:sectionId` |
| Tailwind CSS 4 | Layout y utilidades |
| CSS propio | Tipografía editorial, prose, tablas, diapasones y laboratorios |
| lucide-react | Iconografía |
| Fontsource | Inter, Fraunces y JetBrains Mono autoalojadas |

## Arrancar

```bash
npm install
npm run dev
```

Build de producción:

```bash
npm run build
npm run preview
```

## Estructura

```text
source/                         Guía HTML original (fuente de verdad del contenido)
scripts/extract-content.py      Extrae secciones, índices y marcadores de laboratorio
src/content/                    HTML limpio por módulo + manifest.json
src/lib/music.ts                Teoría musical, patrones, voicings y campo armónico
src/lib/content.ts              Carga de contenido, índice y buscador
src/lib/app-state.tsx           Progreso y tema (localStorage)
src/components/fretboard/       Renderizador SVG reutilizable del diapasón
src/components/labs/            Los 4 laboratorios interactivos
src/components/content/         Render del contenido y montaje de laboratorios
src/components/layout/          Shell, sidebar, topbar y búsqueda
src/pages/                      Inicio, módulo y 404
```

## Cómo se mantiene el contenido

El HTML original se conserva en `source/`. Un script lo divide en secciones, asigna IDs estables a los títulos, genera `manifest.json` (índices, tiempos de lectura) y sustituye los laboratorios antiguos por marcadores:

```html
<!--LAB:note-trainer-->
<!--LAB:inversions-->
<!--LAB:harmonic-field-->
<!--LAB:fretboard-lab-->
```

Para regenerar después de editar el HTML fuente:

```bash
npm run content:extract
```

Los textos, tablas, cajas de método/ejercicio, tablaturas y diagramas SVG se conservan tal cual; la app solo aporta la capa de navegación y los laboratorios en React. Si prefieres editar directamente, puedes modificar los archivos de `src/content/` (ten en cuenta que el script los sobrescribe).

## Despliegue en GitHub Pages

El repositorio incluye `.github/workflows/deploy.yml`. En cada push a `main`:

1. instala dependencias y compila con `BASE_PATH=/guitar-master/`;
2. copia `index.html` a `404.html` para que las rutas SPA funcionen;
3. publica `dist/` en GitHub Pages.

Recuerda activar **Settings → Pages → Source: GitHub Actions** si es la primera vez. Para otro dominio o subcarpeta, cambia `BASE_PATH` (o usa `/` en la raíz).

> Nota: GitHub Pages no permite reescrituras SPA reales. Los enlaces profundos (`/mod4`) funcionan porque `404.html` es una copia de la app, pero la respuesta HTTP puede ser 404 antes de que React tome el control. Si necesitas URLs limpias con estado 200, despliega en Netlify o Vercel: ya hay `_redirects` y `vercel.json` preparados para ello.

## Próximos pasos

Las propuestas de librerías y funcionalidades (audio, metrónomo, PWA, cuentas, ejercicios con corrección automática, etc.) están en [`PROPUESTAS.md`](./PROPUESTAS.md).
