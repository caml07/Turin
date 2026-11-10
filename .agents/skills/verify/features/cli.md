# ASCII CLI

## Sub-features

- JSON y entrada desde argumentos.
- Modo `run` y `step` independientes del navegador.
- Cinta ASCII con `^`, indice, estado, transicion y resultado.
- Entrada invalida con codigo de salida no cero.

## How to get to it (user POV)

Desde la raiz del checkout, compilar con `pnpm build:cli` y ejecutar
`node apps/cli/dist/cli.mjs --machine presets/binary-increment.json --input 1011`.

## Driving it with Node CLI

`pnpm smoke` ejecuta cinco escenarios con `spawnSync` y evidencia.
La ruta manual para Step es:

```bash
node apps/cli/dist/cli.mjs --machine presets/binary-increment.json --input 1011 --mode step
```

El resultado debe indicar `ACCEPTED` y `OUTPUT: 1100`.
La traza de `run` contiene los mismos pasos que `step`.

## Gotchas

La CLI es un proceso Node separado; Event Terminal en la web no la
sustituye. El punto de entrada no requiere Tauri ni un servicio en red.
La entrada vacia `--input ''` es valida para Busy Beaver; no confundirla
con opcion omitida.
