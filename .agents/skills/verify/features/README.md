# Turin / Verification feature map

**Estado:** Alfa 0.1 — React + core puro + CLI. Este indice describe
comportamientos implementados, no el backlog futuro.

| Feature | Superficie | Prueba automatizada |
| --- | --- | --- |
| Workspace local: maquinas, restauracion e historial | React + IndexedDB | `e2e/workspace.spec.ts` |
| Workbench / Theory: cinta bilateral, traza en vivo y presets | React | `e2e/workbench.spec.ts` |
| [Ejecutar en web](web-execution.md) | React | `scripts/smoke-browser.sh` + `App.test.tsx` |
| [CLI ASCII](cli.md) | Node | `pnpm smoke` + `format.test.ts` |
| [Multiplicacion unaria](multiplication.md) | Core, CLI y React | `multiplication.test.ts` + `pnpm smoke` + browser |
| [Editor visual alfa](visual-editor.md) | Core + React | `editor.test.ts` + `App.test.tsx` + `pnpm test:e2e` |
| [Importar / seleccionar maquina](machine-loading.md) | React | `App.test.tsx` y recorrido manual de upload |
| [CRT y responsive](hardware-themes.md) | React | `scripts/smoke-browser.sh` |
| [Validacion y detenciones](validation.md) | Core + web/CLI | `pnpm test` + `pnpm smoke` |

Para una verificacion completa: `pnpm verify:full` y, si existe una sesion,
`bash scripts/smoke-browser.sh <browser-key>`. Los tests no sustituyen
probar una instalacion Tauri cuando esa superficie exista.
