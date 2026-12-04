# Turin

Proyecto final de **Theory of Computation**: simulador de maquina de Turing
con interfaz web y ejecucion ASCII en terminal.

## Estado

**Alpha 0.1 implementada:** motor determinista de una cinta en TypeScript,
validacion JSON, traza, limites de pasos, CLI ASCII independiente y web
React + Vite con cinta, controles, estados, selector de presets y cuatro
marcos CRT fotograficos. El motor y las dos interfaces se prueban con
Vitest y recorridos reales de terminal y navegador.

**Editor visual alfa:** en MODE EDIT ya se pueden crear/mover/renombrar
estados, conectar por Shift+drag, editar transiciones READ/WRITE/MOVE y
asignar roles especiales. Las reglas se validan con el mismo motor
determinista. Las interacciones avanzadas (inspector contextual de enlaces,
exportacion de diagramas y pulido del grafo) quedan para una fase posterior.
Al borrar un estado inicial, de aceptacion o de rechazo, Turin reasigna
su funcion a otro estado valido (o crea un reemplazo). El inspector
explica el cambio. Los errores de INPUT ya no bloquean la edicion;
solo impiden ejecutar la maquina.

**Integracion actual:** el nuevo workbench esta disponible en `/workbench.html`; conserva el motor, la CLI y la alfa en `/`. La cinta permite explorar posiciones, la traza en vivo se puede consultar sin pausar y la CLI imprime cada paso. Ver [cierre de Theory](docs/theory-closure.md).

El workbench guarda maquinas y ejecuciones localmente con IndexedDB. Teaching Mode y las animaciones de arranque/cinta estan integrados. El workbench compacto abre la maquina primero en pantallas pequenas y admite teclado en las pestanas. Settings incluye un banco de preescucha de muestras CC0; falta elegir los cues definitivos y conectar su reproduccion a eventos. Pendientes: zoom/pan, formularios de definicion y validacion final del diseño. Multicinta y Tauri quedan fuera del alcance acordado. No se afirma una calificacion ni aprobacion docente.

**Entrega obligatoria:** motor de una cinta basado en la 7-tupla formal,
definiciones JSON, UI web, ASCII/CLI, traza, limite de pasos y presets.
**Extensiones UX/UI:** editor visual, persistencia local, Teaching Mode y sonido, sin modificar la semantica formal.

## Documentacion

- [Cierre UX/UI: adaptacion, audio y evidencias](docs/ux-final-polish.md)

- [Contexto integral para el equipo y agentes de IA](context.md)
- [Roadmap de 7 dias: tickets, dependencias, gates y pruebas](docs/roadmap.md)
- [Skill verify local: tests, browser/CLI smoke, evidencia](.agents/skills/verify/SKILL.md)
- [Estado y limites de la alfa](docs/alpha-status.md)
- [Cierre funcional y rubrica de Theory](docs/theory-closure.md)
- [Workspace local, Library e History](docs/workspace-persistence.md)
- [Contexto de producto y restricciones](PRODUCT.md)
- [Registro de la fase 0](docs/phase-0.md)
- [Asignacion de la profesora y rubrica](docs/assignment.md)
- [FRD: requisitos funcionales](docs/requirements.md)
- [NFR: requisitos no funcionales](docs/non-functional-requirements.md)
- [Investigacion visual retro-terminal y brief preliminar](docs/design-research.md)
- [Sound design: reel de referencia, eventos UX y repositorios de SFX](docs/sound-design-research.md)
- [Integracion final aprobada (Theory + UX/UI)](docs/final-integration-plan.md)
- [CRT Lab: comparacion de Vault66 y SVG CRT](docs/crt-lab.md)
- [CRT: decision tecnica, integracion y calibracion manual](docs/crt-display.md)
- [Handoff Figma y preview funcional del nuevo workbench](docs/handoff/README.md)
- [Sketch 01 y previews estaticos del monitor](docs/design-sketch-01.md)
- [Fotos reales de los cuatro monitores (direccion aprobada)](assets/frames/photographic/README.md)
- [Exploraciones SVG previas (no aprobadas como diseño final)](assets/frames/README.md)
- [Comparacion de las cuatro fotografias](docs/previews/turin-real-monitors-contact-sheet.png)
- [Marcos fotograficos procesados y transparentes](docs/previews/turin-real-frames-processed-v1.png)
- [Prueba de TUI dentro de las cuatro pantallas](docs/previews/turin-real-frames-with-content-v1.png)
- [Comparacion de los cuatro temas CRT](docs/previews/turin-crt-themes-v1.png)
- [Interacciones del editor y adaptacion de FSM a Turing](docs/editor-interactions.md)
- [Plan por fases y entregables](docs/plan.md)
- [ADR-0001: web local y React](docs/adr/0001-web-react.md)
- [ADR-0002: motor independiente](docs/adr/0002-motor-independiente.md)
- [ADR-0003: multicinta como extension diferida](docs/adr/0003-multicinta.md)
- [ADR-0004: Tauri 2, tres interfaces y ventana redimensionable](docs/adr/0004-tauri-desktop.md)

## Inicio rápido — rama `dev`

Esta es la base de desarrollo del nuevo Turin. Para obtenerla desde un clon existente (guardar primero cualquier cambio local):

```bash
git fetch origin
git switch dev
git pull --ff-only origin dev
pnpm install --frozen-lockfile
pnpm dev
```

Si todavía no existe la rama local `dev`, usar `git switch --track origin/dev` en lugar de `git switch dev`.

Abrir **http://127.0.0.1:5173/workbench.html**. El comando `pnpm dev` también solicita al navegador abrir esa ruta; `/` conserva la alfa anterior como referencia estable. Si el navegador no se abre automáticamente, copiar la URL. Para nuevos clones: `git clone -b dev https://github.com/caml07/Turin.git`, entrar a `Turin` y ejecutar los dos comandos pnpm anteriores. El repositorio es privado: se necesita acceso al equipo.

Las ramas de cada feature deben partir de `dev`; abrir PRs hacia `dev`. No trabajar directamente en `main`.

## Desarrollo y verificación

Requiere Node.js de una rama compatible con Vitest (22.12+, 24 o 26+;
probado con Node 26.13) y pnpm (probado con 12.17). Desde la raiz:

```bash
pnpm install --frozen-lockfile
pnpm verify
pnpm verify:full
pnpm dev
```

`pnpm dev` abre Vite. Usa `http://127.0.0.1:5173/workbench.html` para el nuevo Turin y `/` para la alfa estable. `pnpm build:web` genera ambas entradas en `apps/web/dist/`; `pnpm --filter @turin/web preview` sirve el build. Para ejecutar la CLI
sin navegador, primero compilarla y cargar una maquina:

```bash
pnpm build:cli
node apps/cli/dist/cli.mjs --machine presets/binary-increment.json --input 1011 --mode run
node apps/cli/dist/cli.mjs --machine presets/busy-beaver-2.json --input '' --mode step
node apps/cli/dist/cli.mjs --machine presets/unary-multiplication.json --input '11#111' --mode run
node apps/cli/dist/cli.mjs --machine presets/empty.json --input '' --mode run
```

El archivo `presets.json` agrupa las tres maquinas requeridas; la web lo usa directamente y los archivos individuales siguen disponibles para la CLI. Las pruebas verifican que sean equivalentes. En `--mode step`, Enter ejecuta una transicion y `q` o EOF detienen la sesion sin clasificarla como rechazo. Ambos modos imprimen cinta ASCII, cabezal, estado, contador y regla aplicada en cada transicion.

### TUI interactiva

Ejecutar `pnpm tui` desde la raiz, o `node apps/cli/dist/cli.mjs --tui`
despues de compilar con `pnpm build:cli`. El archivo compilado incluye
los tres presets y el mismo motor que la web; solo necesita Node.js
para ejecutarse en Windows o Linux, sin pnpm ni navegador.

Escribir los comandos y pulsar Enter: `s` (paso), `r` (ejecutar),
`p` (play/pause), `x` (reset), `1`/`2`/`3` (presets),
`i 111#1111` (entrada), `n 1000` (limite de 1 a 10000),
`l ruta.json` (importar), `t` (transiciones) y `q` (salir).
La pantalla muestra la cinta, el cabezal y las ocho transiciones mas recientes.
La edicion de maquinas se realiza en la web o en el archivo JSON.

En el workbench, activa **Teaching Mode** en RUN y usa **Next phase** o **Run phases** para recorrer READ → ROUTE → WRITE → MOVE → STATE. La cinta y el cabezal muestran los cambios a medida que avanzan las fases. El contador y la traza registran la transicion al llegar a STATE. Pausar o cancelar las fases devuelve la vista a la ultima transicion completada.

La alfa incluye **Binary increment**, **Busy Beaver (2 states)** y
**Unary multiplication**, ademas de **Empty / new machine**, un template
sin reglas que abre directamente el modo EDIT. El incremento de `1011` debe producir `1100`,
Busy Beaver debe detenerse despues de 6 pasos dejando `1111`, y
`11#111` debe producir `111111` (2 x 3), a traves de 145 transiciones
de la maquina. La [convencion unaria](presets/README.md) representa
enteros no negativos; la notacion de enteros con signo no se ha acordado.

**Verificacion reproducible:** `pnpm verify` ejecuta tests, typecheck,
builds y smoke CLI; `pnpm verify:full` agrega los recorridos E2E Playwright
(instalar Chromium una vez con `pnpm exec playwright install chromium`).
Para smoke del navegador con una instancia existente
de `terminal-browser`, buscar la key con `terminal-browser ls --all`
y ejecutar `bash scripts/smoke-browser.sh <browser-key>`. El helper usa
servidor/puerto y pestaña temporales, guarda capturas y limpia los recursos
que creo. Ver [skill verify](.agents/skills/verify/SKILL.md) y su
[mapa de features](.agents/skills/verify/features/README.md).

No hay instalador Windows o Tauri aun; los commits y merges se realizan
manualmente.

## Arquitectura y definiciones personalizadas

- `packages/core/src/index.ts`: validacion de la 7-tupla, cinta dispersa en `Map`, transicion determinista `step`, ejecucion `run`, traza y estados de parada.
- `packages/core/src/editor.ts`: ediciones validadas de la definicion.
- `apps/web/src/useMachineSession.ts`: controlador compartido por alfa y workbench, sin reglas matematicas duplicadas. `TapeWindow` y `TraceTable` son vistas del runtime y la traza.
- `apps/cli/src/index.ts`: lectura JSON y ejecucion de `step` con salida ASCII; no depende del navegador.
- `presets.json` agrupa los tres presets, y `presets/` conserva sus archivos individuales.

La tabla formal `δ(q0,1) = (qa,0,S)` se escribe como el siguiente objeto JSON de transicion. Ejemplo completo de una maquina que acepta `1` tras sustituirlo por `0`:

```json
{
  "name": "Write then accept",
  "input": "1",
  "states": ["q0", "qa", "qr"],
  "inputAlphabet": ["0", "1"],
  "tapeAlphabet": ["0", "1", "_"],
  "blank": "_",
  "initialState": "q0",
  "acceptState": "qa",
  "rejectState": "qr",
  "transitions": [{"from":"q0","read":"1","to":"qa","write":"0","move":"S"}]
}
```

Guarda como `custom.json` e importa desde el workbench, o ejecuta `node apps/cli/dist/cli.mjs --machine custom.json --mode run`. Cada par `(from,read)` debe tener como maximo una regla; `read/write` pertenecen a Γ, `from/to` a Q y `move` es L, R o S. Los tres roles son distintos, el blanco pertenece a Γ y no a Σ, y los estados finales no tienen reglas salientes. Una transicion ausente produce UNDEFINED; un limite alcanzado produce STEP-LIMIT, no rechazo. El campo `input` es opcional. La exportacion incluye la entrada actual si es valida; en caso contrario exporta la definicion sin ese campo. Ver [presets](presets/README.md) y [cierre de Theory](docs/theory-closure.md).

## Creditos e inspiracion

Las interacciones propuestas para el editor grafico de Turin toman como
referencia [Finite State Machine Designer](https://madebyevan.com/fsm/),
creado por **Evan Wallace (2010)**. Agradecemos su trabajo como referencia
de usabilidad para dibujar maquinas de estados.

Turin es un proyecto educativo independiente. La referencia no implica
colaboracion ni respaldo del autor original. No se ha incorporado codigo
ni contenido del proyecto de Evan Wallace: la adaptacion a maquinas de
Turing se desarrollara por separado.

Las ilustraciones externas de monitores usadas como referencias estan
identificadas junto con sus autores y licencias en
[`assets/frames/ATTRIBUTION.md`](assets/frames/ATTRIBUTION.md).
Los cuatro marcos CRT panoramicos de Turin son SVG propios.
Desde el 9 de noviembre, la direccion visual aprobada usa fotografias
de **cuatro monitores reales**, cada uno con su pantalla aproximadamente
4:3. Las fotografias y sus licencias se detallan en
[assets/frames/photographic/README.md](assets/frames/photographic/README.md).
Los marcos SVG anteriores se conservan solo como exploraciones.
