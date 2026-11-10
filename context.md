# Turin — Contexto de proyecto

**Tipo:** Reference / contexto de producto, arquitectura y trabajo para personas y agentes de IA
**Actualizado:** 2026-11-09
**Estado:** planificacion consolidada; software sin implementar
**Equipo:** dos desarrolladores (usuario y Josue), asistidos por IA
**Plan de ejecucion:** [docs/roadmap.md](docs/roadmap.md) (objetivo agresivo de 7 dias, no una garantia)

> **Empieza aqui cuando entres al repositorio.** Este archivo resume el contexto y los acuerdos, pero no sustituye a la especificacion docente, los requisitos ni los ADR. Lee los documentos originales cuando una tarea afecte a sus invariantes.

## 1. Proposito y criterio de exito

**Turin** es un simulador de maquinas de Turing para el proyecto final de **Theory of Computation**. Debe permitir cargar una maquina determinista desde JSON, introducir una cadena, ejecutarla paso a paso o continuamente, observar la cinta y su cabezal, y seguir la traza formal de transiciones. La misma semantica de ejecucion debe compartirse entre **web**, **CLI ASCII** y, como destino adicional, una aplicacion **desktop Tauri 2** para Windows y Linux.

**Importante:** *multi-interface* en la asignacion significa **GUI/web + terminal ASCII**, **no** multicinta. Primero maquina de **una cinta** y siete componentes. No sacrificar puntos de la rubrica por agregar complejidad visual o multicinta.

**Plazo orientativo comunicado por el equipo:** unas tres semanas desde 2026-11-09 (alrededor del 30 de noviembre; **no es una fecha docente confirmada**). El equipo quiere una primera version evaluable en **siete dias de trabajo intensivo con IA** y usar el tiempo restante como buffer para pruebas y correcciones; la velocidad no sustituye evidencia de funcionamiento.

### Rubrica docente (100 puntos)

| Criterio | Puntos | Consecuencia |
| --- | ---: | --- |
| Modelo formal y motor | 30 | 7-tupla, δ, L/R/S, cinta bidireccional |
| Interfaz y visualizacion | 25 | **Web/GUI y CLI ASCII**, ambas reales |
| Configuracion, validacion y seguridad | 20 | JSON, entrada en Sigma, parada segura, Nmax |
| Presets y verificaciones | 15 | Incremento binario, multiplicacion, Busy Beaver |
| Estructura y documentacion | 10 | Modulos claros, README reproducible |
| **Total** | **100** | |

**Fuente docente resumida:** [docs/assignment.md](docs/assignment.md). No modificar su contenido para acomodar una implementacion.

## 2. Orden de las fuentes y decisiones

Leer en este orden al recibir una tarea nueva:

1. [docs/assignment.md](docs/assignment.md) — lo exigido por la profesora y dudas originales.
2. [docs/requirements.md](docs/requirements.md) — **FRD-01 a FRD-18** y **CA-01 a CA-15**; indica origen Docente o Equipo.
3. [docs/non-functional-requirements.md](docs/non-functional-requirements.md) — **NFR-01 a NFR-11**, verificaciones y limites.
4. [docs/adr/0001-web-react.md](docs/adr/0001-web-react.md) — React + Vite, sin backend.
5. [docs/adr/0002-motor-independiente.md](docs/adr/0002-motor-independiente.md) — dominio compartido, sin React/DOM/Tauri.
6. [docs/adr/0003-multicinta.md](docs/adr/0003-multicinta.md) — multicinta **diferida**.
7. [docs/adr/0004-tauri-desktop.md](docs/adr/0004-tauri-desktop.md) — desktop Tauri 2 adicional, Windows/Linux y responsive.
8. [PRODUCT.md](PRODUCT.md), [docs/design-sketch-01.md](docs/design-sketch-01.md), [docs/editor-interactions.md](docs/editor-interactions.md), [docs/design-research.md](docs/design-research.md) — producto, UI, editor, paletas.
9. [assets/frames/photographic/README.md](assets/frames/photographic/README.md) — fuentes, licencias, recortes fotograficos y montaje.
10. [docs/roadmap.md](docs/roadmap.md) — desglose operativo, prioridades, gates y resultados de prueba. [docs/plan.md](docs/plan.md) conserva el plan original por fases.

**Precedencia ante contradicciones:** asignacion docente > FRD/NFR basados en ella > ADR aprobados > decisiones visuales aprobadas > roadmap/propuestas de implementacion. Las partes aun marcadas *propuesto/pendiente* no se convierten en hechos por estar aqui resumidas; registrar explicitamente una nueva decision si cambia el alcance. El campo *Estado* de algun ADR antiguo puede seguir diciendo "propuesto" aunque el equipo haya ratificado despues la direccion general; respetar el detalle no cerrado.

## 3. Superficies y arquitectura acordada

~~~text
         machine.json / presets.json
                    |
             Validacion + core TM
             /                \
      CLI ASCII           React + Vite
      (Node candidato)      /        \
                        Navegador   Tauri 2
                                   (Windows/Linux)
~~~

- **Core / dominio:** determinista y *headless*, independiente de IO, DOM, React y Tauri. Un unico contrato de entrada, runtime, resultado y traza. Sus pruebas deben poder correr sin interfaz.
- **CLI ASCII:** ejecutable separado (Node.js es candidato). Lee archivo/entrada y representa realmente cinta, `^`, indice, estado y paso; modos `step` y `run`. No confundir con el Event Terminal del frontend.
- **Web:** React + Vite en navegador; componentes para grafo, cinta, controles, inspector y traza. El build web **no** depende del contenedor Tauri.
- **Desktop:** Tauri **2** envuelve el mismo frontend React; agrega ventanas, instaladores, dialogos/FS locales mediante permisos minimos. No mover el core a Rust por el mero hecho de usar Tauri.
- **Archivos:** interfaz comun de importar/exportar definiciones con adaptadores web (file input / descarga) y desktop (dialogo nativo / FS). La validacion se hace una sola vez en el core.
- **Offline:** frontend, presets y fotografias deben distribuirse localmente, sin servidor ni CDN; en Windows distinguir ejecucion offline de instalacion offline (WebView2).
- **No backend, login, base de datos ni servicios externos** para la simulacion.

**Sugerencia de stack por cerrar en Fase 1:** TypeScript + pnpm + Vitest, con core separado de frontend y CLI. No es una dependencia instalada ni una decision documental irreversible. Arbol de modulos sugerido (no existe aun):

~~~text
packages/core/            # JSON, modelo, cinta, ejecucion, validacion, tests
apps/cli/                 # CLI independiente
apps/web/                 # React + Vite
src-tauri/                # Shell desktop (despues de web funcional)
presets/                  # Definiciones y fixtures
assets/frames/photographic/  # Fotos y geometria existentes
docs/                     # Requisitos, ADR, roadmap y evidencias
~~~

Mantener pequena la **interfaz** del core, profundizar su implementacion y probar a traves de la misma interfaz que usan CLI y web.

## 4. Modelo formal e invariantes de simulacion

Una cinta, maquina determinista de **7-tupla**:

`M = (Q, Sigma, Gamma, delta, q0, qaccept, qreject)`

`delta(q, read) = (next, write, move)` con `move ∈ {L,R,S}`.

**Invariantes a cumplir:**

- `Q` y alfabetos finitos, `Sigma ⊆ Gamma`, simbolo blanco explicito y bien definido en el formato concreto; distinguir entrada de alfabeto de cinta.
- `q0`, `qaccept` y `qreject` definidos y pertenecientes a `Q`. Estados especiales no deben confundirse.
- Determinismo: como maximo **una** regla por par `(estado, simbolo leido)`. Rechazar duplicados e identificadores invalidos antes de ejecutar.
- Cinta conceptualmente ilimitada a ambos lados: indices negativos y positivos; una estructura dispersa permite materializar solo celdas no vacias. El cabezal puede estar sobre blanco fuera de la entrada inicial.
- `L` resta una posicion, `R` suma una, `S` conserva posicion. Escritura y cambio de estado se aplican en un paso coherente.
- `qaccept` y `qreject` terminan con resultados distintos. Una regla **indefinida** termina con causa explicita, nunca aceptacion implicita. Alcanzar `Nmax` termina por **limite**, no por rechazo.
- Un paso produce un estado de ejecucion y un evento de traza verificables: numero, estado anterior y siguiente, posicion de cabezal, lectura/escritura/movimiento y motivo de parada cuando aplique.
- `Reset` restaura cinta, cabezal, estado y contador desde la entrada configurada. Cambiar entrada durante RUN esta deshabilitado; el comportamiento exacto durante PAUSE sigue pendiente.
- Distinguir estado del dominio (aceptado, rechazado, falta regla, limite) de estado de reproduccion de la UI (ready/running/paused). No acoplar la semantica formal a timers o frames.

**Aun no cerrar arbitrariamente:** claves concretas de `machine.json`, serializacion del blanco, convencion de entrada/salida de multiplicacion, variante Busy Beaver y valor predeterminado de `Nmax`. Primero escribir ejemplos, fixtures y pruebas para aprobar esas decisiones. Ver [roadmap](docs/roadmap.md).

## 5. Requisitos por prioridad

**P0 — imprescindible para la nota:** FRD-01..FRD-13; NFR-01..NFR-08; CA-01..CA-12. Core correcto + JSON + Nmax + tres presets + CLI independiente + web utilizable + pruebas/documentacion. La entrega no esta completa sin las dos superficies obligatorias.

**P1 — identidad del producto, si P0 ya funciona o en paralelo sin bloquearlo:** FRD-14 (editor visual inspirado en Evan Wallace), FRD-16..18 (Tauri, resize, importar/exportar), NFR-09..11; temas CRT, UX responsive, inspector y accesibilidad. **No confundir** "no exigido por la profesora" con "descartado": forma parte del objetivo aprobado del equipo.

**P2 — diferido:** FRD-15 (multicinta) y ADR-0003, exportes de diagramas avanzados, efectos CRT intensos, plataformas adicionales. Aplazar sin perjudicar P0/P1.

## 6. UI visual aprobada: workbench TUI / CRT

**Direccion:** TUI moderna, bicromatica, modular, con bordes/separadores, tipografia monoespaciada legible y componentes interactivos reales. No hacer una terminal falsa no interactiva; los colores y marcos evocan hardware historico sin sacrificar claridad.

**Composicion funcional dentro de pantalla:**

~~~text
  [MONITOR / THEME]         (foto CRT real, no vector)
  +------------------------------------------------------+
  | MODE RUN/EDIT  |       GRAFO       | INSPECTOR        |
  | MACHINE       |   estado + regla   | nodo / conexion  |
  | Load JSON     |-------------------|                 |
  | Presets       | INPUT > 1011_     |                 |
  |               | [CINTA + CABEZAL] |                 |
  |               | [Play Pause Step Reset Speed Nmax]   |
  |               | Event Terminal / trace / errors     |
  +------------------------------------------------------+
~~~

- Grafo **protagonista** y cinta **siempre visible** en la region inferior del workbench. `MODE` alterna RUN/EDIT sin cambiar pagina ni distribucion.
- Izquierda: `MODE` (RUN/EDIT) y `MACHINE` (Load JSON / Presets). Derecha: inspector contextual de **nodo** o **conexion**.
- `INPUT` compacto inmediatamente encima de la cinta. Barra de ejecucion entre cinta y Event Terminal: Play/Pause/Step/Reset/Speed/Nmax.
- Event Terminal: paso, estado, transicion, errores de validacion y resultado. No es la CLI requerida.
- En RUN: resaltar nodo, enlace, cabezal y celda; impedir editar el grafo. En EDIT: permitir crear, mover y borrar estados, conectar y configurar reglas; cambios invalidos no llegan al core.
- Gestos de referencia aprobados: doble clic fondo crea nodo; Shift+drag conecta; arrastrar reposiciona; Delete elimina; doble clic nodo marca aceptacion. Completar aparte las acciones de q0, qreject, bucles y teclado.
- Para conexiones usar campos READ/WRITE en Gamma, MOVE L/S/R, origen/destino y preview de delta; prohibir dos reglas para mismo `(q, read)`. Cambios simples de nodo pueden aplicarse directamente; una regla incompleta se mantiene como borrador, no como maquina ejecutable.
- El editor original de [Evan Wallace](https://madebyevan.com/fsm/) es **referencia de interaccion**, no codigo copiado. Conservar atribucion en la app.
- Accesibilidad: alternativas de teclado/controles a drag, estado de foco visible, etiquetas y status no basados solo en color, movimiento reducido; no usar texto microscopico ni scanlines/glow que reduzcan legibilidad.

### Temas y assets: usar las fotografias realmente aprobadas

| Tema | Fondo | Texto/tinta | Hardware |
| --- | --- | --- | --- |
| **Phosphor (default)** | `#07120D` | `#A7F0B0` | IBM 5151 |
| Amber | `#191208` | `#FFD28B` | Wyse 120 |
| Ice | `#0A1320` | `#B4DAF5` | iMac G3 Blueberry |
| Paper | `#F5F0DA` | `#2D3A2E` | Atari SM124 |

Los archivos **de produccion a integrar** se encuentran en
[assets/frames/photographic/processed/](assets/frames/photographic/processed/):
`<tema>-frame.png` (fotografia RGBA real: fondo y pantalla transparentes),
`<tema>-screen-mask.svg` y `geometry.json` (dimensiones y bounds normalizados).
Montar el HTML detras de la abertura enmascarada y la imagen de la carcasa
encima con `pointer-events: none`. Recalcular geometria al cambiar tema.
No dibujar ni vectorizar de nuevo los monitores; las SVG solo son mascaras.

Las fotos originales/alternativas, autores y licencias Creative Commons estan
en [assets/frames/photographic/README.md](assets/frames/photographic/README.md).
Respetar creditos, modificaciones y obligaciones de redistribucion.

**Responsive/Tauri:** la ventana externa de desktop es **libremente redimensionable**,
no tiene obligacion de ser 4:3. Los huecos CRT tienen geometria historica
aproximadamente 4:3 y cada foto mantiene proporciones originales. Para
ventanas estrechas usar paneles colapsables, zoom/pan del grafo y scroll
local en terminal; no esconder la cinta, cortar botones esenciales ni
estirar el monitor. Fijar tamaños minimos solo tras probarlos.

**Previews estaticos, NO una app:** [marcos transparentes](docs/previews/turin-real-frames-processed-v1.png), [contenido demostrativo](docs/previews/turin-real-frames-with-content-v1.png), [comparacion de fuentes](docs/previews/turin-real-monitors-contact-sheet.png). Los SVG panoramicos viejos en `assets/frames/` son **exploraciones descartadas**, no el diseño final.

## 7. Flujo de usuario objetivo

1. Abre web o app de escritorio; ve un preset de incremento binario con tema Phosphor por defecto.
2. Selecciona preset o importa JSON. Las reglas y entrada se validan y cualquier error se explica sin cerrar el programa.
3. Escribe `INPUT` valido. Observa grafo, cinta, cabezal, estado, controls y traza.
4. `Step` aplica una sola regla; `Play` ejecuta con velocidad configurable; `Pause` detiene manteniendo runtime; `Reset` restaura la entrada.
5. Si alcanza accept, reject, undefined o Nmax, el resultado se distingue explicitamente.
6. Si entra en EDIT, modifica nodos y transiciones; no modifica una maquina que sigue ejecutandose. Elige RUN para validar y ejecutar el resultado.
7. Cambia tema o tamaño de ventana sin perder una simulacion activa ni deformar el hardware fotografiado.
8. En terminal realiza la misma prueba con `step` o `run` y obtiene una traza equivalente.

## 8. Estado real del repositorio (snapshot 2026-11-09)

- Rama de documentacion: `docs/tauri-2-desktop-architecture`, basada en `feat/photographic-crt-frames`. `main` aun no contiene esta rama; preservar las decisiones y no asumir merge.
- Existen ADR-0001..0004, requisitos, sketch, editor-interactions, PRODUCT, plan de fases, fotos originales y overlays PNG con mascaras/metadata.
- El procesamiento fotografico tiene `process.py`, `preview.py` y `verify.py`. La verificacion de transparencia de las cuatro carcasas paso previamente; **no** es una prueba del simulador.
- **No existen** todavia motor, scripts de build, `package.json`, `src-tauri/`, presets ejecutables, tests del core, CLI, pagina React ni instaladores. No atribuir pruebas que no ocurrieron.
- Los archivos de Tauri y otros cambios documentales estan locales y pueden no estar commiteados; comprobar `git status` antes de trabajar. No mezclar trabajo ajeno sin revisar.

## 9. Trabajo colaborativo con IA: reglas y handoff

- El equipo humano decide alcance, contrato y merges. La IA acelera implementacion, no sustituye tests ni comprobacion de Windows real.
- **Cam-route:** usar ruta minima pertinente; `ai-native-workflow` cuando haya codigo, `impeccable` cuando se implemente UI, `doc-system` para documentacion. No activar todos los skills a la vez.
- Antes de empezar un ticket, leer: este `context.md`, [roadmap](docs/roadmap.md), FRD/NFR/ADR relevantes y codigo **real** del modulo. Establecer dependencias y criterio de terminado.
- Dos personas pueden trabajar en paralelo **despues de congelar el contrato JSON y la interfaz del core**. Evitar dos implementaciones independientes de la maquina; dividir por superficies, no por logica duplicada.
- Usar ramas cortas y revisiones con PR; cambios de un contrato compartido requieren coordinarse entre usuario y Josue. Nunca hacer auto-commit, push, merge o deploy sin autorizacion explicita.
- En cada entrega: indicar archivos tocados, referencias FRD/NFR, decisiones tomadas, comandos de test realmente ejecutados, limitaciones y tareas bloqueadas.
- Mantener consistentes ejemplos JSON, outputs de CLI, snapshots de web y trazas del core. Si difieren, el bug es bloqueante.
- No guardar secretos en Git. Aplicar chequeo de archivos preparados antes de cualquier commit autorizado.

## 10. Definition of Done y preguntas abiertas

**Entrega academica evaluable:** FRD-01..13 + NFR-01..08 demostrados; los tres presets correctos; web interactiva y CLI ASCII real; JSON y README reproducibles; pruebas automatizadas del motor; sin resultados matematicos falsos. Ver gates detallados en [docs/roadmap.md](docs/roadmap.md).

**Desktop/visual:** aceptar por separado cuando NFR-09..11 y CA-13..15 se verifiquen en condiciones reales. **No prometer que un instalador Windows sirve hasta probarlo.**

**Decisiones pendientes, con propuesta de resolucion:**

- Contrato `machine.json` / `presets.json` y `blank`: redactar un ejemplo simple y validarlo con casos de prueba.
- Convencion de multiplicacion y variante Busy Beaver: fijar y documentar antes de generar los presets.
- TypeScript frente a JS, package manager y runner de tests: decidir al crear el workspace.
- `Nmax` por defecto, velocidad y politica de edicion al pausar: elegir valores verificables y registrarlos.
- Editor: reglas de q0/qreject y feedback de borradores invalidos; especificar sin acoplar a la rubrica.
- Desktop: tamaño minimo funcional, ID de app, empaquetado Windows/Linux y WebView2.
- **Fecha exacta de entrega docente** y convencion de reparto de tareas: confirmar cuando se conozcan; no detener el desarrollo por ello.

**Siguiente accion autorizada por este documento:** planificar y luego implementar el contrato de Fase 1 cuando el equipo inicie coding. **Este documento por si solo no autoriza** instalar paquetes, modificar codigo, commitear ni pushear.
