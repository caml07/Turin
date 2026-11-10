# Unary multiplication

## Sub-features

- Multiplicacion de no negativos codificados `1^a#1^b`.
- Tercera maquina JSON real con 41 transiciones de una cinta.
- El blanco representa resultado cero.
- Entrada malformada sin separador o con varios `#` termina REJECTED.
- STEP, PLAY y NMAX conservan la misma semantica que los otros presets.

## How to get to it (user POV)

En web: abrir Turin, seleccionar `Unary multiplication` en PRESET.
La entrada inicial es `11#111`. En terminal, ejecutar:

```bash
node apps/cli/dist/cli.mjs --machine presets/unary-multiplication.json --input '11#111' --nmax 1000
```

## Driving it with terminal-browser

El script `scripts/smoke-browser.sh` cambia al preset y usa el
control real SPEED para ejecutar a 12 pasos por segundo. Espera
`ACCEPTED`, comprueba `/145 EVENTS` y `OUTPUT 111111`, y guarda
`05-multiplication-accepted.png` con la traza y el monitor CRT.
`pnpm smoke` verifica tambien multiplicacion por cero, entradas
malformadas y el resultado de la CLI.

`packages/core/src/multiplication.test.ts` valida 9 casos de
multiplicacion, cinco entradas malformadas y el limite de pasos.

## Gotchas

- `11#111` representa `2 x 3`, no una multiplicacion decimal.
- No se ha implementado soporte para enteros negativos. La profesora
  no dio un formato de entrada especifico; ver `presets/README.md`.
- En la web los ejemplos grandes pueden tardar varios segundos en
  animar paso a paso; `NMAX` detiene loops y SPEED controla la
  reproduccion, **no** el motor.
- El resultado no se calcula con multiplicacion numerica de JavaScript.
  Los tests deben fallar si se alteran las transiciones, no solo
  si cambia la etiqueta del preset.
