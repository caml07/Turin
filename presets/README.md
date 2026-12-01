# Turin — Presets de la alfa

Estos archivos son **maquinas de Turing reales** segun la 7-tupla
`(Q, Sigma, Gamma, delta, q0, qaccept, qreject)`. No existe un atajo
en JavaScript para producir resultados: el motor universal lee
`transitions` del archivo JSON y ejecuta una regla por paso.

| Preset | Entrada de ejemplo | Salida | Parada |
| --- | --- | --- | --- |
| Empty / new machine | cadena vacia | cadena vacia | UNDEFINED / 0 pasos, hasta agregar reglas |
| Binary increment | `1011` | `1100` | ACCEPTED / 8 pasos |
| Busy Beaver (2 estados) | cadena vacia | `1111` | ACCEPTED / 6 pasos |
| Unary multiplication | `11#111` | `111111` | ACCEPTED / 145 pasos |

El catalogo academico [presets.json](../presets.json) contiene los tres presets requeridos; el template Empty permanece separado. Las pruebas comprueban la equivalencia con los archivos individuales y sus resultados.

## Empty / new machine

`empty.json` inicia sin transiciones y con los tres estados formales
obligatorios (`q0`, `accept` y `reject`). Abrirlo desde la web activa
EDIT para crear estados y reglas; ejecutarlo sin reglas termina en
UNDEFINED de forma segura. No es un fallo del simulador.

Los tres roles deben seguir existiendo. Si se borra un estado especial,
el editor lo reasigna a un estado disponible o crea uno nuevo; no elimina
los componentes obligatorios de la 7-tupla.

## Multiplicacion unaria

La asignacion menciona "multiplicacion de enteros" sin fijar una
codificacion de entrada y salida. Para esta alfa se elige una
**representacion formal de enteros no negativos en unario**:

- Entrada: `1^a#1^b`, con `a,b >= 0`. El signo `#` divide los operandos.
- Salida: `1^(a*b)`; una cinta vacia representa el resultado 0.
- Ejemplo: `11#111` representa `2 x 3` y produce seis `1` consecutivos.
- `#111` y `111#` representan `0 x 3` y `3 x 0`; producen salida vacia.
- Entrada sin `#` o con mas de un `#` termina en REJECTED, no ACCEPTED.
- Los negativos y el formato decimal/binario de multiplicacion no estan
  definidos en este preset; confirmarlos con la profesora si se exigen.

El conjunto `Gamma` contiene `1, #, _, X, Y, |, !`. `_` es el
blanco. `X` marca cada unidad consumida del primer operando;
`Y` marca temporalmente unidades del segundo. `|` separa el
acumulador unario del resto. `!` es un marcador temporal para
limpiar la entrada y los separadores al terminar.

La tabla de **41 transiciones deterministas** hace lo siguiente:

1. `findSeparator` y `verifySecond` comprueban que existe
   exactamente un `#` y colocan el separador `|`.
2. `findFirst` marca una unidad izquierda con `X`.
3. `findSecond` recorre las unidades derechas, las marca `Y` y
   agrega una unidad `1` al acumulador por cada una.
4. `restoreSecond` cambia las `Y` de vuelta a `1` y repite
   hasta agotar las unidades originales izquierdas.
5. `wipeLeft`, `findMarker` y `wipeSecond` eliminan entrada y
   marcadores, conservando solo `1^(a*b)` al llegar a ACCEPTED.

El algoritmo utiliza una sola cinta, un solo cabezal, y movimientos
`L`, `R` o `S`. Las transiciones se pueden inspeccionar, ejecutar
paso a paso y validar contra la traza desde CLI o web.

```bash
pnpm build:cli
node apps/cli/dist/cli.mjs --machine presets/unary-multiplication.json --input '11#111' --nmax 1000
pnpm test
pnpm smoke
```

El formato JSON es compartido con los demas presets. Para importar
otra maquina, usa Load JSON en la web o `--machine <path>` en la CLI.

**Seguimiento:** tercer preset de FRD-12/TUR-07. El comportamiento
correcto en la version alfa esta cubierto por
`packages/core/src/multiplication.test.ts` y la skill local
`.agents/skills/verify/SKILL.md`.
