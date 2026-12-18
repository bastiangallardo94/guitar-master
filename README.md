# Dominando el Mástil — Guía interactiva

Aplicación web en React que convierte la guía **«Dominando el Mástil»** (intervalos, escalas, armonía y geometría de guitarra) en una experiencia navegable, con audio, índices, búsqueda, laboratorios y herramientas de práctica.

> Contenido original: `source/Libro_Guitarra_Mastil-v4.html`

## Qué incluye

### Contenido y navegación

- **14 capítulos** (metodología + 13 módulos) con el contenido de la guía original ampliado con ritmo, análisis de canciones, improvisación, técnica, repertorio y lectura.
- **Índice lateral jerárquico** con apartados desplegables.
- **Índice completo** (`/indice`) con todos los capítulos y sus apartados en una vista.
- **Song Lab** (`/canciones`): biblioteca de canciones, chart por secciones, tonalidad automática o forzada, grados romanos, funciones, cadencias, excepciones, escala sugerida, capo, transposición, audio y chart imprimible.
- **Cancionero** (`/cancionero`): las canciones que estamos tocando con letra, acordes alineados por palabra, tablaturas interactivas, transporte, auto-scroll, impresión y enlace directo a YouTube. Incluye Trátame Suavemente, Escapar, La Calle es su Lugar (Ana) —con tabs de intro, bajada, solo y break— y Quién Fuera.
- **Cancionero → Song Lab**: cada canción se puede importar a Song Lab para analizar tonalidad, grados, funciones, cadencias y excepciones; el enlace queda en `?song=songbook-…` y permite volver al cancionero.
- **Tabla de contenido por página** con seguimiento de scroll.
- **Búsqueda local** en todo el contenido (`⌘K` / `Ctrl K`), sin backend.
- **Compartir** cualquier capítulo con enlace profundo.
- **Tablaturas interactivas**: componente con reproducción nota a nota, copia y resaltado.
- **Entrenador de ritmo** con patrones editables, subdivisión y metrónomo.
- **Analizador de progresiones** y **entrenamiento auditivo armónico** dentro del contenido.
- **Impresión / PDF** con estilos de impresión.

### Laboratorios interactivos

- Entrenador de notas y octavas con modo desafío (Módulo 1).
- **Brújula bidireccional de intervalos**: raíz en cualquier cuerda, recorrido hacia las agudas, hacia las graves o ambos lados (Módulo 2).
- Explorador de inversiones de tríadas y cuatríadas, con **guardado de voicings** (Módulo 4).
- Generador del campo armónico con notas fantasma y **backing track I–IV–V–vi** (Módulo 5).
- Laboratorio libre del mástil con 18 patrones (Módulo 7).
- **Sesión guiada de 30 minutos** integrada en el Módulo 6.

### Entrenamiento diario (`/entrenamiento`)

- **Rutina diaria con 4 ejercicios visuales**: notas, intervalo, escala y acorde del día, cada uno con su mapa en el mástil, audio y tarea concreta.
- Marcar bloques, progreso diario y **registro automático de la sesión**.
- **Entrenamiento auditivo** por intervalos (ascendente, descendente o armónico).
- **Oído armónico**: calidades de acordes y progresiones comunes (I–V–vi–IV, ii–V–I, andaluza…).
- **Reto de intervalos** con corrección automática en el mástil, pistas y **entrada MIDI** opcional.
- **Repaso espaciado** con algoritmo SM-2.

### Herramientas (`/herramientas`)

- **Afinador cromático** con micrófono, detección de nota y cents.
- **Metrónomo** con BPM, acentos, compases y tap tempo.
- **Drone armónico** con tónica sola o tónica + quinta.
- **Mástiles con filtros**: escalas, tríadas, arpegios, inversiones y campo armónico, con etiquetas de intervalos/notas, juegos de cuerdas, audio y guardado de voicings.
- **Audio real con Tone.js** en todos los diapasones y herramientas.

### Progreso (`/progreso`)

- Módulos completados, último capítulo visitado y porcentaje global.
- Sesiones de práctica, minutos totales, racha y gráfico de los últimos 7 días.
- Objetivos semanales de minutos y sesiones.
- Precisión auditiva, repasos pendientes, historial y voicings guardados.
- Todo se guarda en `localStorage`.

### Producto

- **Tema claro / oscuro** con detección del sistema y persistencia.
- **Diseño responsive**, diapasón desplazable en móvil y menú lateral tipo drawer.
- **PWA instalable y offline** con `vite-plugin-pwa`.
- **Aviso y botón de actualización**: detecta una nueva versión del service worker, muestra un aviso no modal con «Actualizar ahora» y añade «Buscar actualización» en la barra lateral. Comprueba al recuperar foco, red o pestaña visible y cada 15 minutos; si se descarta, no vuelve a interrumpir hasta una nueva versión o una búsqueda manual.
- **Code splitting** de rutas, laboratorios y del motor de audio.
- **Tests** de teoría musical, afinador y repetición espaciada con Vitest.
- **Analítica opcional** privacy-first con Plausible (solo si defines `VITE_PLAUSIBLE_DOMAIN`).

## Stack

| Pieza | Uso |
| --- | --- |
| React 19 + TypeScript | UI y componentes |
| Vite 8 | Desarrollo y build |
| React Router 7 | Rutas y navegación |
| Tailwind CSS 4 | Layout y utilidades |
| CSS propio | Tipografía editorial, prose, tablas, diapasones y laboratorios |
| Tone.js | Síntesis, notas, acordes, metrónomo y drone |
| lucide-react | Iconografía |
| Fontsource | Inter, Fraunces y JetBrains Mono autoalojadas |
| vite-plugin-pwa | Manifest, service worker y offline |
| Vitest | Tests unitarios |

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

Tests y comprobación de tipos:

```bash
npm test
npm run typecheck
```

## Estructura

```text
source/                         Guía HTML original (fuente de verdad del contenido)
scripts/extract-content.py      Extrae secciones, índices y marcadores de laboratorio
src/content/                    HTML limpio por módulo + manifest.json
src/lib/music.ts                Teoría musical, patrones, voicings, spelling y campo armónico
src/lib/content.ts              Carga de contenido, índice y buscador
src/lib/audio.ts                Motor de audio con Tone.js (notas, acordes, metrónomo, drone)
src/lib/tuner.ts                Detección de pitch con micrófono
src/lib/song-analysis.ts        Parser de acordes, tonalidad, grados, funciones y excepciones
src/lib/songs.ts                Biblioteca local de canciones y ejemplos
src/lib/chordpro.ts             Parser de letras con acordes [C] y transposición
src/data/songbook.ts            Cancionero: letras, acordes, tabs, secciones y YouTube
src/lib/songbook-bridge.ts      Conversión de una canción del cancionero a Song Lab
src/lib/practice.tsx            Sesiones, rachas, objetivos, repasos y voicings
src/lib/srs.ts                  Algoritmo de repetición espaciada
src/lib/midi.ts                 Entrada MIDI opcional
src/lib/app-state.tsx           Progreso de capítulos y tema (localStorage)
src/components/fretboard/       Renderizador SVG reutilizable del diapasón
src/components/labs/            Laboratorios interactivos
src/components/tools/           Rutina diaria, metrónomo, ritmo, drone, afinador, oído, retos, repaso y analizador
src/components/content/         Render del contenido y montaje de laboratorios
src/components/layout/          Shell, sidebar, topbar y búsqueda
src/pages/                      Inicio, módulo, índice, entrenamiento, herramientas, canciones, cancionero, progreso y 404
```

## Cómo se mantiene el contenido

El HTML original se conserva en `source/`. Un script lo divide en secciones, asigna IDs estables a los títulos, genera `manifest.json` (índices, tiempos de lectura) y sustituye los laboratorios por marcadores:

```html
<!--LAB:note-trainer-->
<!--LAB:interval-compass-->
<!--LAB:inversions-->
<!--LAB:harmonic-field-->
<!--LAB:practice-timer-->
<!--LAB:rhythm-trainer-->
<!--LAB:progression-analyzer-->
<!--LAB:fretboard-lab-->
```

Para regenerar después de editar el HTML fuente:

```bash
npm run content:extract
```

Los textos, tablas, cajas de método/ejercicio, tablaturas y diagramas SVG se conservan tal cual; la app aporta la capa de navegación, los laboratorios y las herramientas. Si prefieres editar directamente, puedes modificar los archivos de `src/content/` (ten en cuenta que el script los sobrescribe).

El análisis de canciones es **simbólico**: trabaja sobre los acordes que escribes o pegas. La detección automática desde audio (Basic Pitch, CREPE, Essentia o APIs externas) queda como fase posterior para no depender de modelos pesados ni de derechos de audio.

## Analítica opcional

Copia `.env.example` a `.env` y define `VITE_PLAUSIBLE_DOMAIN` para cargar Plausible. Sin esa variable no se envía ningún dato.

## Despliegue en GitHub Pages

El repositorio incluye `.github/workflows/deploy.yml`. En cada push a `main`:

1. instala dependencias, ejecuta los tests y compila con `BASE_PATH=/guitar-master/`;
2. copia `index.html` a `404.html` para que las rutas SPA funcionen;
3. publica `dist/` en GitHub Pages.

Recuerda activar **Settings → Pages → Source: GitHub Actions** si es la primera vez. Para otro dominio o subcarpeta, cambia `BASE_PATH` (o usa `/` en la raíz).

> Nota: GitHub Pages no permite reescrituras SPA reales. Los enlaces profundos (`/mod4`) funcionan porque `404.html` es una copia de la app, pero la respuesta HTTP puede ser 404 antes de que React tome el control. Si necesitas URLs limpias con estado 200, despliega en Netlify o Vercel: ya hay `_redirects` y `vercel.json` preparados. La PWA, una vez instalada, también sirve las rutas desde caché.

