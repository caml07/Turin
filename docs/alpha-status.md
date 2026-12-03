# Turin — Estado de la alfa

**Fecha de verificacion local:** 2026-11-09
**Rama:** `alpha/web-interface`
**Tipo:** Handoff / evidencia de lo implementado y limites

## Alcance comprobado

| Area | Incluido en alpha | Evidencia |
| --- | --- | --- |
| Motor | 7-tupla determinista, cinta bilateral, L/R/S, traza y Nmax | Tests del core y CLI |
| JSON | Importar, validar y exportar definiciones de una cinta | Vitest y smoke web |
| Presets | Incremento binario, Busy Beaver 2, multiplicacion unaria no negativa y template Empty | Tests + CLI/web |
| CLI | Ejecucion ASCII independiente en modos step/run | `pnpm smoke` |
| Web | Cinta, cabezal, estado, log, Play/Pause/Step/Reset/Speed | Vitest + navegador |
| Diseño | Los 4 temas fotograficos (Phosphor/Amber/Ice/Paper), responsive | Chromium y terminal-browser |
| Editor basico | Agregar, renombrar, eliminar y mover estados; Shift+drag conecta; inspector de reglas READ/WRITE/MOVE; cambiar q0/accept/reject | Vitest y pruebas E2E |

**Correccion del editor:** Delete state funciona sobre estados ordinarios
y especiales. El motor reasigna los roles obligatorios sin perder la
validez de la 7-tupla y muestra un aviso en el inspector. EDIT permite
seguir modificando el automata con una entrada invalida; RUN no la acepta.

**Importante:** El editor altera definiciones JSON reales mediante
`applyEdit` (con validacion de determinismo). Al volver a RUN se simula
la maquina editada con el mismo core de la CLI. No se inyecta un resultado
calculado por React.

## Como repetir la verificacion

Desde la raiz del proyecto, con Node 22.12+ (o 24/26) y pnpm:

```bash
pnpm install --frozen-lockfile
pnpm verify               # Vitest, tipos, build, CLI smoke
pnpm exec playwright install chromium
pnpm test:e2e             # 9 recorridos de navegador headless
```

Para comprobar affordances en un navegador terminal real abierto:

```bash
terminal-browser ls --all
bash scripts/smoke-browser.sh <browser-key>
```

El driver usa un puerto y una pestaña **propios**, genera capturas y cierra
solamente esos recursos. La evidencia queda en
`.verification/evidence/`, ignorada por Git.

**Ultima corrida local:** 51 pruebas Vitest aprobadas; 9/9 escenarios
Playwright aprobados; el recorrido en terminal-browser aprobo
incremento, Busy Beaver, multiplicacion, creacion/ejecucion en editor,
doble clic sobre grafo, cambio CRT y pantalla de 390 px. Un resultado de
Linux/Chromium no acredita prueba en Windows ni empaquetado Tauri.

## Limites explicitos

- El inspector aun no selecciona enlaces del SVG directamente para editar
  sus varias reglas agrupadas. Se pueden editar por la lista del estado.
- No hay export de grafo a PNG/SVG/LaTeX, ni pan/zoom avanzado del editor.
- El preset de multiplicacion usa `1^a#1^b` para **enteros no negativos**;
  multiplicacion con signo o representacion binaria no estan definidas.
- El requisito academico de un `presets.json` agregado debe contrastarse
  con el docente: ahora existen tres maquinas de demostracion en `presets/` y selector
  web/CLI; no hay un archivo agregado con ese nombre.
- No hay contenedor Tauri 2, instaladores Windows/Linux ni tests reales
  de dichas distribuciones. Multicinta sigue diferida por ADR-0003.
- No es correcto afirmar que la rubrica completa esta aprobada por
  la profesora: faltan revision final de alcance y demostracion formal.

## Puntos de partida para desarrollo posterior

- [Contexto](../context.md) (si fue renombrado localmente a
  `CONTEXT.md`, coordinar ese cambio de nombre en otro commit).
- [Roadmap y trazabilidad FRD/NFR](roadmap.md).
- [Editor: gestos aprobados](editor-interactions.md).
- [Skill verify y su mapa de features](../.agents/skills/verify/SKILL.md).
- [Convencion de los presets](../presets/README.md).

**Handoff:** continuar sobre una rama de feature, no directamente en
`main`. Cada cambio debe incluir tests, smoke de la interfaz afectada,
y commits por feature. Esta alfa no se ha mergeado a `dev` ni `main`.
