# Propuestas de evolución

## Estado de implementación (v2)

| Propuesta | Estado |
| --- | --- |
| Notas, intervalos, escalas, acordes y progresiones con audio (Tone.js) | ✅ Implementado |
| Backing track I–IV–V–vi desde el campo armónico | ✅ Implementado |
| Nueva sección 2.3 (brújula inversa) + laboratorio bidireccional | ✅ Implementado |
| Clic sonoro en el diapasón y botones «Oír» en los laboratorios | ✅ Implementado |
| Metrónomo con BPM, compases, acentos y tap tempo | ✅ Implementado |
| Drone armónico | ✅ Implementado |
| Afinador cromático con micrófono y cents | ✅ Implementado |
| Entrenamiento auditivo de intervalos | ✅ Implementado |
| Retos de intervalos con corrección automática y pistas | ✅ Implementado |
| Entrada MIDI opcional | ✅ Implementado |
| Rutina diaria con 4 ejercicios visuales y registro de sesión | ✅ Implementado |
| Página de Herramientas con afinador, metrónomo, drone y mástiles filtrables | ✅ Implementado |
| Tablaturas interactivas con reproducción y copia | ✅ Implementado |
| Sesión guiada de 30 minutos y registro de sesiones | ✅ Implementado |
| Racha, historial, estadísticas y objetivos semanales | ✅ Implementado |
| Repetición espaciada SM-2 | ✅ Implementado |
| Voicings guardados | ✅ Implementado (guardar/listar) |
| Enlaces compartibles de capítulos | ✅ Implementado |
| Deep links con el estado exacto de cada laboratorio | ⏳ Pendiente |
| Enseñanza de notas con ortografía contextual (G# vs Ab) | ✅ Implementado |
| PWA instalable y offline | ✅ Implementado |
| Code splitting y carga diferida del audio | ✅ Implementado |
| Tests unitarios de teoría, afinador y SRS | ✅ Implementado |
| Analytics privacy-first | ✅ Implementado como integración opcional con Plausible |
| Compartir tarjetas Open Graph generadas | ⏳ Pendiente (hay metadatos OG estáticos) |
| Exportar PDF maquetado con `@react-pdf/renderer` | ⏳ Pendiente (ya existe impresión/PDF del navegador) |
| Cuentas y sincronización con Supabase | ⏳ Pendiente: requiere proyecto y credenciales |
| Notación con alphaTab / VexFlow | ⏳ Pendiente: evaluación futura |
| i18n completa ES/EN | ⏳ Pendiente |
| Migración de contenido a MDX | ⏳ Pendiente: el pipeline HTML actual es estable |
| Modo profesor / aulas | ⏳ Pendiente: requiere backend |

Todo lo pendiente está aislado para poder añadirse sin rehacer la app. Las integraciones con servicios externos necesitan credenciales o una decisión de producto.

La base actual ya cubre lo esencial: contenido completo, navegación clara, búsqueda y los cuatro laboratorios. Estas son las mejoras con más impacto, ordenadas por relación valor/esfuerzo.

## 1. Audio: el salto de calidad más grande

La guía ya enseña geometría visual; el siguiente paso natural es **escuchar** lo que se ve.

| Librería | Para qué | Por qué |
| --- | --- | --- |
| **Tone.js** | Diapasón sonoro, intervalos, escalas, acordes, drone y metrónomo | API de alto nivel sobre Web Audio; programación precisa y síntesis suficiente para guitarra/piano |
| **Howler.js** | Reproducir samples de guitarra o backing tracks | Fallback sencillo y control de audio fiable |
| **Web Audio API** | Efectos y análisis (afinador, detección de pitch) | Nativo, sin dependencias; combina con `AnalyserNode` |

Ideas concretas:

- **Clic en cualquier nota del diapasón → reproducirla.** En el `Fretboard` basta añadir `onNoteClick` y un sintetizador. Es la mejora con mejor retorno por hora invertida.
- **Botón «Escuchar intervalo / escala / acorde»** en cada laboratorio, con reproducción ascendente, descendente y armónica.
- **Metrónomo integrado** con BPM, acentos y subdivisiones (2/4, 3/4, 4/4). Se puede enganchar al plan de 30 minutos del Módulo 6.
- **Drone armónico**: mantener una tónica sonando mientras se practica una escala o se improvisa.
- **Entrenamiento auditivo**: escuchar un intervalo oculto y elegir la respuesta. Aprovecha toda la tabla del Módulo 2.
- **Afinador** con micrófono (`getUserMedia` + detección de pitch). Útil como herramienta diaria.
- **Backing tracks** cortos generados con acordes del campo armónico (Módulo 5) para aplicar chord tone targeting.

## 2. Práctica guiada y seguimiento

| Librería / técnica | Para qué |
| --- | --- |
| **Zustand** o Context + reducer | Estado de sesión de práctica si crece (hoy basta Context) |
| **localStorage / IndexedDB** | Historial de práctica, rachas y estadísticas |
| **date-fns** | Rachas, calendario y recordatorios |
| **Supabase** (opcional) | Cuentas, progreso sincronizado y ranking entre dispositivos |

Propuestas:

- **Sesión de 30 minutos guiada**: el plan del Módulo 6 convertido en un temporizador por bloques con cuenta atrás, siguiente ejercicio y registro de sesión.
- **Racha diaria** y estadísticas: minutos practicados, notas dominadas, precisión en el modo desafío.
- **Repetición espaciada** para intervalos, notas y acordes: un pequeño algoritmo tipo SM-2 para decidir qué repasar cada día (sin librería o con `ts-fsrs`).
- **Objetivos semanales** («una nota por día», «3 tonalidades nuevas») y checklist.
- **Historial de intentos** en el entrenador de notas: guardar fallos por cuerda/traste y sugerir refuerzos.

## 3. Contenido y autoría

- **MDX** (`@mdx-js/rollup`): migrar los fragmentos HTML a contenido JSX/MDX editable con componentes (`<Tip>`, `<Exercise>`, `<Fretboard>`). Mantiene el texto cerca de React y permite insertar labs sin marcadores.
- **`react-markdown` + `remark-gfm`** si prefieres Markdown puro para nuevas lecciones.
- **Editor visual de voicings** para que el usuario guarde sus propias posiciones (drag & drop con **dnd-kit**) y las comparta por enlace.
- **Enlaces profundos compartibles** a un módulo, apartado o voicing concreto (ya hay base con hash; se puede añadir serialización del estado del lab en la URL).
- **Exportar a PDF** por módulo o guía completa (la impresión ya está preparada; se puede añadir `@react-pdf/renderer` si se quiere un PDF maquetado).
- **i18n** con `react-i18next` (ES/EN) si la guía se publica fuera del ámbito hispanohablante.

## 4. Notación y ejercicios avanzados

| Librería | Para qué | Nota |
| --- | --- | --- |
| **VexFlow** | Renderizar pentagramas y notación estándar | Maduro, SVG/canvas, ideal para lectura |
| **alphaTab** | Tablaturas interactivas, reproducción y cursor | Muy completo; más peso |
| **ABCJS** | Notación a partir de texto ABC | Ligero para ejemplos sencillos |

- **Ejercicios con corrección automática**: «toca esta tríada», «encuentra la 5ª», «construye el acorde». Se puede validar clicando el diapasón (ya accesible vía `onCellClick`) o con entrada MIDI.
- **Web MIDI API**: conectar un teclado/guitarra MIDI y validar notas en tiempo real. Sin dependencias.
- **Generador aleatorio de retos**: raíz + intervalo + cuerda + límite de trastes, con puntuación.
- **Modo profesor**: crear una sesión, compartir un enlace y recibir resultados.

## 5. Producto, rendimiento y calidad

- **PWA** con `vite-plugin-pwa`: instalación, funcionamiento offline y cache del contenido. La búsqueda ya es local; encaja perfecto.
- **Code splitting** de los laboratorios con `React.lazy` si el bundle crece (hoy ~123 KB gzip).
- **Tests**:
  - **Vitest** para funciones de teoría musical (`findCleanVoicings`, `buildScaleTriads`, búsqueda).
  - **Playwright** para los flujos de laboratorios, búsqueda, progreso y navegación.
- **Accesibilidad**: navegación por teclado del diapasón (hoy los botones de nota son accesibles; el mástil del quiz usa clics). Añadir `aria-live` al feedback y celdas enfocables.
- **Analítica privacy-first** (Plausible/Umami) para saber qué módulos se completan y dónde se abandona.
- **Internacionalización de notación**: sostenidos/bemoles, latino/americano y cifrado inglés/español.
- **Ortografía enharmónica contextual**: hoy se usa una tabla fija de nombres (p. ej. `Ab` en vez de `G#` al mostrar La Mayor). Un pequeño motor de deletreo por tonalidad haría los diagramas y fórmulas más correctos sin cambiar la lógica de intervalos.
- **Compartir progreso** con una tarjeta Open Graph generada (`satori` + `resvg`) para redes.

## 6. Orden sugerido de implementación

### Fase 1 — Sonido y práctica (alto impacto, bajo riesgo)

1. `Tone.js` + clic sonoro en el diapasón y botones «escuchar» en labs.
2. Metrónomo global y temporizador del plan de 30 minutos.
3. Entrenamiento auditivo de intervalos reutilizando la tabla del Módulo 2.

### Fase 2 — Retención

4. Racha, historial y estadísticas en `localStorage`/IndexedDB.
5. Repetición espaciada de notas/intervalos.
6. PWA offline.

### Fase 3 — Plataforma

7. Cuentas y sincronización con Supabase (opcional).
8. Editor de voicings propios y enlaces compartibles.
9. MIDI y corrección automática.
10. MDX para autoría de nuevas lecciones.

## 7. Recomendación corta

Si solo se implementan tres cosas: **audio al hacer clic en el diapasón**, **metrónomo + temporizador de práctica** y **entrenamiento auditivo de intervalos**. Son las que convierten una guía excelente para leer en una herramienta que se usa todos los días.
