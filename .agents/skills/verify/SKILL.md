---
name: verify
description: >-
  Verificacion real de Turin (maquina de Turing): ejecutar tests TDD, CLI ASCII
  y smoke tests del workbench React mediante terminal-browser, con capturas,
  diagnostico y limpieza de recursos propios. Usar despues de implementar
  features, antes de PR o al pedir "verify Turin", "smoke tests" o QA.
---

# Verify Turin

**Estado comprobado:** alfa web/CLI con motor de una cinta y editor visual
basico conectado al core. Esta skill no afirma que el editor avanzado
completo ni Tauri existan. La
multiplicacion de enteros no negativos en unario esta implementada.
**Fuentes:** [roadmap](../../../docs/roadmap.md),
[FRD](../../../docs/requirements.md),
[NFR](../../../docs/non-functional-requirements.md),
[modelo y contrato](../../../packages/core/src/index.ts).

## 1. Alcance y precondiciones

Trabaja en la rama activa sin cambiarla ni crear commits. Revisa primero
`git status --short --branch` y preserva trabajo ajeno. Usa `cam-route` para
seleccionar el nivel de verificacion; en cambios de codigo, la ruta es
`ai-native-workflow` -> `verify`. Un pass de tests unitarios no reemplaza
el recorrido real. No inventes resultados ni captures datos de otras pestañas.

**Seams reales, no internos:**

- Core: `parseMachine`, `createRuntime`, `step` y `run` desde el paquete
  `@turin/core`; las pruebas validan semantica de una cinta.
- CLI: archivo JSON + entrada + flags -> terminal ASCII y codigo de salida.
- Presets: binario, Busy Beaver 2 y multiplicacion en unario con
  `11#111 -> 111111`.
- Web: acciones del usuario (Preset, Input, Step, Play, Reset, Theme, EDIT) ->
  cinta, cabezal, estado, transiciones y eventos visibles en el DOM.
- El wrapper Tauri no existe en la alfa y no es una superficie verificable
  todavia. El editor soporta creacion, drag de nodos, Shift+drag y
  formularios de reglas, pero no inspector contextual completo de enlaces.

## 2. Launch

Desde la raiz del repositorio, con Node.js 22.12+, 24 o 26+ y pnpm:

```bash
pnpm install --frozen-lockfile
pnpm verify
pnpm exec playwright install chromium
pnpm test:e2e
```

`pnpm verify` ejecuta Vitest, TypeScript, build web/CLI y smoke tests de la
CLI; no necesita servidor ni browser. `pnpm verify:full` agrega Playwright
headless y usa un servidor Vite aislado; su instalacion de Chromium es
un requisito aparte. Para exploracion manual:

```bash
pnpm dev
```

La web deberia estar en `http://127.0.0.1:5173/`, con el selector HARDWARE,
MODE, MACHINE, la cinta y Event Terminal visibles. **No declarar readiness
solo porque el puerto responde**; comprobar el HTML y los cuatro PNG:

```bash
node scripts/doctor.mjs http://127.0.0.1:5173
```

Para el smoke de navegador **no es necesario tener `pnpm dev` abierto**:
`scripts/smoke-browser.sh` inicia su propio Vite en `127.0.0.1:5174`,
crea su propia pestaña, recorre la app y cierra exactamente ambos recursos.
El puerto puede cambiarse con `TURIN_VERIFY_PORT=5175`. Si el puerto de
verificacion esta ocupado, el script falla sin matar procesos ajenos.

**Alternativa sin terminal-browser:** `pnpm test:e2e` ejecuta cinco
recorridos reales Chromium headless (incluyendo gestos del editor y
layout movil). El comando inicia y cierra su propio servidor Vite.
`pnpm verify:full` combina la bateria de core/CLI con ese E2E.

## 3. Doctor

Si el smoke falla o el navegador parece desactualizado:

1. `git status --short --branch`: comprobar rama y archivos cambiados.
2. `node --version`, `pnpm --version`, `pnpm test`: herramientas y tests.
3. `node scripts/doctor.mjs <base-url>`: HTML Turin y PNG de los cuatro CRT.
4. `terminal-browser ls --all`: verificar la instancia real y pestañas
   disponibles, sin interactuar con Blackboard u otras paginas.
5. Si la app parece distinta, volver a lanzar el servidor **propio** con el
   script de smoke, no reutilizar un servidor de otra sesion de agente.

## 4. Drive: CLI

```bash
pnpm smoke
```

`scripts/smoke.mjs` construye la CLI y prueba con `spawnSync`:
incremento binario continuo, paso a paso, Busy Beaver de dos estados,
multiplicacion unaria (incluido cero y rechazo de entrada malformada),
`Nmax` y entrada invalida. Comprueba resultado, traza, codigo de salida y
escribe una transcripcion en `.verification/evidence/cli-*.txt`.

Recorrido manual adicional:

```bash
pnpm build:cli
node apps/cli/dist/cli.mjs --machine presets/binary-increment.json --input 1011 --mode run
node apps/cli/dist/cli.mjs --machine presets/busy-beaver-2.json --input '' --mode step
node apps/cli/dist/cli.mjs --machine presets/unary-multiplication.json --input '11#111' --mode run
```

Expected: binario `ACCEPTED` con `OUTPUT: 1100`; Busy Beaver 2
`ACCEPTED` en 6 pasos con `OUTPUT: 1111`. El limite de pasos no debe
contar como rechazo. La multiplicacion unaria termina en
`ACCEPTED` tras 145 pasos con `OUTPUT: 111111` para `11#111`.

## 5. Drive: browser real con terminal-browser

Se necesita una instancia de `terminal-browser` existente. Consultarla con:

```bash
terminal-browser ls --all
```

Si no hay ninguna, abrir una desde el terminal del usuario, por ejemplo con
`terminal-browser open http://127.0.0.1:5173 --split right` **despues**
de iniciar `pnpm dev`. Cuando exista, copiar su **browser key** y ejecutar:

```bash
bash scripts/smoke-browser.sh <browser-key>
```

El helper crea una pestaña **temporal propia**, usa selectores semanticos
como `button[aria-label="Step"]` y `select[aria-label="Preset"]`,
y comprueba estos estados observables:

1. STEP ejecuta una regla y avanza el cabezal.
2. RESET restaura contador/traza.
3. PLAY con binario `1011` llega a `ACCEPTED`, 8 eventos, output `1100`.
4. Cambiar a Amber conserva los 8 eventos y carga el PNG fotografico.
5. Busy Beaver llega a `ACCEPTED`, 6 eventos, output `1111`.
6. Multiplicacion unaria `11#111` llega a `ACCEPTED`,
   145 eventos y salida `111111`.
7. La pantalla Paper a 390 px conserva cinta, controles y carcasa, sin
   overflow horizontal.

El recorrido completo tambien comprueba que un estado y una regla
agregados en EDIT puedan ejecutarse en RUN. Playwright verifica aparte
la conexion Shift+drag y el movimiento de nodos.

No usar `eval` para cambiar estado React ni llamar funciones privadas.
Se permite `eval` **solo para observar DOM**, y los cambios de estado se
hacen mediante clicks, selects, inputs y acciones reales de browser.

**Ejemplo de observacion dirigida** (solo si hace falta diagnosticar un fallo,
seleccionando el tab real obtenido por `terminal-browser ls --all`):

```bash
terminal-browser action --browser <browser-key> --tab <tab-id> -- snapshot
terminal-browser action --browser <browser-key> --tab <tab-id> -- eval "document.querySelector('.status-chip')?.textContent"
```

No ejecutar `terminal-browser shutdown` ni cerrar la instancia del usuario.

## 6. Evidence

La evidencia se conserva fuera de Git por defecto en
`.verification/evidence/` (ignorado en `.gitignore`):

- `cli-<timestamp>.txt`: transcripciones y codigos de salida.
- `browser-<timestamp>/server.log`: servidor Vite **propio** de la prueba.
- `browser-<timestamp>/01-step.png`: cabeza/cinta tras STEP.
- `02-binary-accepted.png` y `03-amber-preserves-runtime.png`:
  resultado y persistencia del runtime al cambiar tema.
- `04-beaver-accepted.png` y `05-multiplication-accepted.png`:
  presets y sus trazas.
- `06-editor-executable.png` y `07-editor-inspector-add.png`:
  editor, creacion desde grafo/inspector y ejecucion con core real.
- `08-mobile-paper.png`: layout reducido.
- `result.txt`: resumen PASS del recorrido completo.

Una prueba es valida si se ejecuto desde la interfaz publica, se observo
el resultado y los artefactos permanecen tras cleanup. Si algo falla,
reporta el comando, la asercion exacta, el archivo de evidencia y el
estado final; no reduzcas aserciones solo para conseguir verde.

## 7. Cleanup y aislamiento

- `scripts/smoke-browser.sh` arranca **un proceso Vite identificable**,
  lo detiene por PID y cierra **solo su pestaña de prueba** incluso ante error.
- La CLI no mantiene procesos ni datos persistentes.
- No borrar la evidencia de `.verification/evidence/`; no borrar archivos
  del usuario. No matar procesos por nombre ni cerrar pestañas preexistentes.
- Si usaste `pnpm dev` manualmente, detener el **session_id/terminal exacto**
  desde el cual lo iniciaste, sin `pkill`.
- No commitear capturas por defecto; incluir enlace a ruta local en reporte.

## 8. Feature map

Lee [features/README.md](features/README.md) y ejecuta las features
afectadas. Si cambia un selector, contrato JSON o recorrido de UI, actualiza
mapa y helper en el mismo feature commit. La skill solo se considera verificada
cuando se ejecutan sus instrucciones sobre la app real; no basta crearla.
