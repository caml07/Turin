# Turin — cierre funcional de Theory of Computation

Fecha: 2026-12-01. Rama `feat/prototype-integration`. Fuente: documento original `TheoryFinalProject-Fall2026.docx`, consultado de nuevo incluyendo ecuaciones OMML; [resumen fiel de requisitos](assignment.md). Esta etapa se centra en la rubrica academica, sin añadir persistencia, audio ni Teaching Mode. No constituye aprobacion docente.

## Correspondencia con la rubrica

| Criterio | Peso | Implementacion y comprobacion |
| --- | ---: | --- |
| Formal Model & Execution Engine | 30 | `Machine`, `parseMachine`, `createRuntime`, `step`: modelo de 7-tupla determinista, cinta dispersa bilateral, L/R/S, estados finales y traza. Pruebas del core. |
| UI & Visual Representation | 25 | Workbench: cinta con exploracion independiente, cabezal, estado, Play/Pause/Step/Reset/Speed, traza en vivo. CLI: puntero ASCII y estado/contador/cinta por paso, manual y continuo. |
| Configuration, Validation & Safety | 20 | JSON en ambas superficies, entrada contra Sigma, transicion ausente, validacion determinista y Nmax configurable. Importacion invalida no reemplaza la maquina anterior. |
| Preset Configurations & Verification | 15 | `presets.json` y archivos individuales equivalentes: incremento 1011→1100 (8), Busy Beaver vacio→1111 (6), multiplicacion unaria 11#111→111111 (145). Trazas completas. Ambiguedad docente abajo. |
| Code Structure & Documentation | 10 | Core compartido, adaptadores separados, README reproducible y ejemplo de transicion JSON. Build incluye workbench y alfa. |

Los pesos son los originales, no una estimacion de nota. El cuerpo del documento pide Binary Increment e Integer Multiplication; la rubrica menciona Binary Increment, `w#w` y Busy Beaver. El significado del segundo elemento necesita confirmacion: no se presenta una multiplicacion como reconocimiento de copia. Ademas, la codificacion de enteros con signo no esta especificada. La implementacion mantiene la multiplicacion de no negativos en unario explicada en `presets/README.md`. No se añade un cuarto preset sin aclaracion.

## Decisiones implementadas

- Cinta: el `Map<number,string>` contiene solo celdas no blancas. `tapeCells` acepta un centro de visualizacion opcional (por defecto, cabezal). `TapeWindow` muestra una ventana acotada de 33 celdas, desplazable con botones, flechas de teclado o rueda horizontal/Shift+rueda. Follow head/Home centra en la posicion real. Desplazar no mueve el cabezal, no escribe celdas y no afecta a la ejecucion. Reset/cambio de maquina reinicia la vista. Indices representables limitados por los enteros seguros de JS, como corresponde a una simulacion finita de cinta logicamente infinita.
- Traza: Execution trace dentro de Machine conserva el deck y no pausa. `TraceTable` muestra paginas de 100 registros (mas reciente primero dentro de cada pagina); Latest sigue la pagina final y Previous permite recuperar pasos anteriores. Cada fila es un `TraceEntry` real: paso, estado anterior, lectura, escritura, movimiento, estado siguiente y cabezal antes/despues. History sigue mostrando la sesion actual; no se confunde con historial persistente. La traza completa permanece en memoria mientras dura la sesion; no se promete rendimiento arbitrario a Nmax maximo.
- CLI: los modos step/run comparten el mismo bucle sobre `step`. Step espera Enter, q o EOF cancelan; run no espera entrada. Se imprime la cinta inicial y una instantanea por transicion con contador y estado. No se duplica logica del motor. `snapshotTape` calcula extremos por iteracion, sin expandir todas las claves como argumentos de una funcion.
- JSON: se conserva `parseMachine` como frontera de validacion. Exportar no incorpora una entrada invalida. Importar una definicion valida crea un runtime real; una invalida deja intacta la definicion actual.
- Entrega web: Vite construye ambas entradas `index.html` y `workbench.html`; `crt-lab.html` permanece exclusivamente para desarrollo. La entrada principal sigue siendo la alfa hasta completar la integracion UX/UI. No se añaden servicios de ejecucion externos.

## Verificar

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm verify:full
pnpm dev
# http://127.0.0.1:5173/workbench.html
```

Los recorridos nuevos se concentran en la cinta bilateral sin mover el cabezal, los tres presets en el workbench, Play/Pause, traza de 145 pasos paginada y entrada/JSON invalidos, transiciones ausentes y limite. Las pruebas de CLI incluyen cancelacion interactiva y comprueban la cinta/estado por paso. Resultado 2026-12-01: `pnpm verify:full` aprobado (56 pruebas Vitest, TypeScript, build dual, 11 escenarios CLI y 18 E2E Chromium). Tras el ajuste final de exportacion, TypeScript y el recorrido adicional de exportacion/importacion JSON pasaron por separado (19 escenarios E2E comprobados en total, no una sola suite de 19). Evidencia CLI `.verification/evidence/cli-2026-12-01T15-36-15.602Z.txt`; captura de la traza completa de multiplicacion en `~/Pictures/turin-theory-trace-multiplication.png`. El build se puede servir con `pnpm --filter @turin/web preview`.

## Fuera de esta etapa

No cambiar el significado del modelo por el diseño. Persistencia de maquinas y ejecuciones, formularios de definicion visual, zoom/pan, Teaching Mode, audio, calibracion final CRT y evidencias UX/UI siguen en sus gates. No son requisitos expresos de Theory. La aclaracion del preset `w#w` y la codificacion de multiplicacion corresponde a la docente. La verificacion global no equivale a una nota ni a una entrega en Blackboard.
