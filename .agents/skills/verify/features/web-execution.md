# Web execution

## Sub-features

- Entrada binaria inicial `1011` y estado `READY`.
- Step (una regla), Play continuo, Pause, Reset, Speed y Nmax.
- Traza, cinta/cabezal y estado final visibles.
- Resultado de incremento `1100` despues de ocho pasos.

## How to get to it (user POV)

Abrir Turin en `http://127.0.0.1:5173/`, elegir "Binary increment" en
PRESET y usar la barra debajo de la cinta.

## Driving it with terminal-browser

El helper `scripts/smoke-browser.sh` prueba este recorrido de extremo a
extremo en una pestaña temporal. Si se inspecciona manualmente, tomar
`terminal-browser ls --all` y pasar `--browser` y `--tab` explicitamente.
Click `button[aria-label="Step"]`, observar que Event Terminal contiene
`/1 EVENTS` y el indice de cabezal es 1; click RESET; click PLAY; esperar
`ACCEPTED` y verificar `OUTPUT 1100` con `/8 EVENTS`. Guardar capturas.

## Gotchas

No usar llamadas directas a `step` desde el browser para simular clicks.
La velocidad cambia el timer de UI, no la semantica del motor. Al llegar
a `Nmax` debe verse `STEP-LIMIT`, no `REJECTED`. Pausa no es halt formal.
