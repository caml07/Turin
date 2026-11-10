# Editor visual alfa — user journeys

## Sub-features implementadas

- MODE EDIT permite crear estados desde el inspector o doble clic del fondo.
- Nodo seleccionable por clic/teclado; drag lo mueve; Shift+drag enlaza.
- Cambiar el identificador conserva las referencias en delta.
- Asignar inicial, aceptacion y rechazo sin quebrar la 7-tupla.
- Inspector permite añadir/editar/borrar reglas READ/WRITE/MOVE.
- Duplicados deterministas devuelven error visible; no alteran la maquina.
- MODE RUN ejecuta las transiciones creadas; PLAY/STEP conservan semantica.

## Recorrido reproducible (interfaz)

1. Entrar en Turin, elegir Binary increment, seleccionar MODE EDIT.
2. Agregar un estado `q0` y convertirlo en inicial.
3. Crear una regla `(q0, 1) -> (accept, 1, S)` desde el inspector.
4. Cambiar a RUN, INPUT `1`, pulsar STEP.
5. Verificar ACCEPTED, 1 evento y OUTPUT `1`.
6. Volver a EDIT. Usar doble clic en el fondo para añadir `q1`.
7. Mover un nodo con el puntero y crear enlace con Shift+drag.
8. Intentar duplicar regla y comprobar error de determinismo.

## Tests

```bash
pnpm exec vitest run packages/core/src/editor.test.ts apps/web/src/App.test.tsx
pnpm test:e2e
bash scripts/smoke-browser.sh <browser-key>
```

`e2e/alpha.spec.ts` comprueba creacion, doble clic, Shift+drag,
desplazamiento, errores, y simulacion posterior. Las capturas y traces
estan en `.verification/evidence/`.

## Limitaciones

No existe aun seleccion contextual directa de aristas ni exportacion
de diagramas. La manipulacion del grafo esta probada en Chromium Linux;
no se afirma soporte verificado de instaladores o WebView2.
