# CRT Lab - comparacion de renderizadores

Estado: comparacion realizada; SVG CRT elegido por el usuario para la integracion final (01/12/2026). La calibracion de produccion sigue pendiente.

## Ejecutar

```sh
pnpm install --frozen-lockfile
pnpm dev
# Abrir http://127.0.0.1:5173/crt-lab.html
pnpm exec playwright test e2e/crt-lab.spec.ts
```

El lab es una entrada HTML de desarrollo, no forma parte del build final de Vite. Usa el App real de la alfa, no un mock de la simulacion. Cambiar renderer conserva el runtime y el editor. El control Digital desactiva ambos efectos; Vault66 y SVG CRT nunca se superponen. La barra de configuracion queda fuera de los filtros.

## Origen y licencias

- Vault66: https://github.com/mdombrov-33/vault66-crt-effect, npm `vault66-crt-effect@3.1.2`, MIT. Dependencia de desarrollo fijada en pnpm-lock.yaml. El preset Fallout ofrece scanlines, sombreado y reflejo de cristal; no altera geometricamente los pixeles del contenido. Se desactivan flicker, sweep, glitch y ruido animado en este experimento. No usar `enabled=false` para alternar el wrapper: en 3.1.2 cambia su estructura y remonta sus hijos; el test reprodujo la perdida de pasos. Se mantiene el wrapper montado y se desactivan las capas visuales individualmente.
- SVG CRT: https://github.com/therealericsun/crt-effect/tree/8443357283463a0da6bd343d1c19cf9ae89816d2, v1.1.6, MIT. `npm view crt-effect` devolvio 404. Se incorporan sin cambios los artefactos upstream `dist/crt-effect.js`, `dist/crt-effect.d.ts` y `LICENSE` en `apps/web/lab/vendor/crt-effect/`. Verificacion: cada archivo coincide con el SHA del blob GitHub consultado en ese commit. No se ejecuta un script de instalacion ni se depende de un CDN. Su modo HTML usa filtros SVG y overlays, no WebGL sobre DOM. El modo WebGL solo trabaja con canvas; no es necesario rasterizar la UI.

## Comparacion inicial

Se ejecutaron los dos recorridos Playwright de `e2e/crt-lab.spec.ts` en Chromium con movimiento reducido: cambiar efecto con una transicion previa conserva la sesion; Step/Reset, creacion y arrastre de nodo, formulario de reglas y regreso a Digital funcionan sin errores de pagina. La prueba SVG protege `.machine-diagram` de la distorsion, y conserva alineacion de controles. El lab permite quitar la proteccion para explorar el riesgo, no es la configuracion aprobada para produccion.

Capturas `run.png` y `editor.png` por variante en `.verification/evidence/playwright-run/` (no versionadas). Comparativa local `~/Pictures/turin-crt-lab-compare.jpg`. La captura SVG revela deformacion de bordes; Vault66 tiene una capa de lineas mas marcada y menos profundidad geometrica. Comparar con `docs/references/crt-terminal-system-monitor.png` y las referencias RobCo. La foto de monitor de la alfa se mantiene solo para tener un baseline comun; la nueva UI no deberia distorsionar una foto de carcasa dentro de otra pantalla.

**Decision aprobada:** SVG CRT (`crt-effect` v1.1.6, revision fijada arriba) sera el unico renderer CRT de produccion. Vault66 queda descartado para la app final; se conserva temporalmente en el laboratorio para reproducir la comparacion. Calibrar sobre la interfaz final del prototipo, con grafos protegidos, tema por tema, y medir CPU/GPU y legibilidad antes de cerrar G2. La captura actual no acredita contraste WCAG ni rendimiento; tampoco verifica Firefox, Safari, touch o curvatura no protegida. Retirar Vault66 y el laboratorio de la rama final al completar la integracion; conservar el registro y la licencia del renderer elegido.

## Integracion en el workbench

La comparacion dio paso al adaptador documentado en [CRT: decision, integracion y calibracion](crt-display.md). El usuario prefirio ajuste manual independiente antes que el multiplicador experimental de 300%; el preview final de esta etapa conserva un master 0–100%.
