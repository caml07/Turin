# Validation, limits and halting

## Sub-features

- Maquina determinista con simbolos validos y estados explicitos.
- Rechazar transiciones duplicadas e ids invalidos.
- Validar INPUT contra Sigma y Nmax positivo.
- Diferenciar ACCEPTED, REJECTED, UNDEFINED y STEP-LIMIT.

## How to get to it (user POV)

En web, editar INPUT STRING o NMAX antes de ejecutar. En CLI, pasar
`--input 2` o `--nmax 2`. Las transiciones indefinidas se prueban
con una maquina JSON sin reglas para el par (estado, lectura).

## Driving it with terminal-browser

En un tab Turin propio, llenar `input[aria-label="Input string"]`
con `2` y comprobar `[role="alert"]` con texto sobre Sigma. PLAY y
STEP deben estar deshabilitados. Borrar y escribir `10` para recuperar
el control. Vaciar NMAX y comprobar que STEP no ejecuta con valor
invalido.

Para casos de core sin GUI, ejecutar `pnpm test`; para CLI real,
`pnpm smoke` incluye input invalido y Nmax=2 con estado STEP-LIMIT.

## Gotchas

Llamar al limite "rechazo" es un error academico. El estado del reproductor
(pausado) no es un estado formal de parada. Los tests no deben extraer
valores de miembros privados de React: usar comportamiento visible.
