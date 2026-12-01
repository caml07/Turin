# Handoff Figma a React

Fuente original: [prototipo interactivo Retro Turing, nodo 56:3](https://www.figma.com/proto/Sqi5Gx14KUgUPvWeCb7OW3/Retro-Turing?node-id=56-3&starting-point-node-id=56%3A3). Se recuperaron `App.tsx` e `index.css` sin modificaciones en `figma-56-3/`, y 20 SVG y favicon en `assets/figma-turin/`. Los dos archivos de referencia no participan en el build ni se ejecuta el codigo de simulacion ilustrativa del prototipo. El CSS de la aplicacion adapta reglas exportadas de sidebar, encabezado, tabs, paneles y deck. Kode Mono se carga localmente mediante Fontsource; no depende de los endpoints de Figma.

## Preview funcional (desarrollo)

```sh
pnpm install --frozen-lockfile
pnpm dev
# http://127.0.0.1:5173/workbench.html
pnpm exec playwright test e2e/workbench.spec.ts
```

La entrada principal `/` y CRT Lab permanecen disponibles como baseline. `workbench.html` ya forma parte del build estatico junto con `/`, sin sustituir aun la entrada principal. El preview tiene la estructura del prototipo de codigo y reutiliza `useMachineSession`, `SessionInspector`, `StateGraph` y el motor `@turin/core`. No hay logica paralela de incremento binario. La tabla, input, grafo, cinta, contador y salida derivan de la misma sesion. La biblioteca ofrece los tres presets academicos, el selector permite abrirlos, New machine abre el template vacio para editar y se mantiene importacion/exportacion JSON. El grafo mejorado agrupa reglas por par de estados, muestra etiquetas y direccion, roles y la ultima arista recorrida; las coordenadas usan la CTM inversa del SVG para respetar el escalado.

History muestra la traza actual y las ultimas 20 ejecuciones detenidas guardadas en IndexedDB. Library ofrece maquinas propias, copias editables de presets y recuperacion de la configuracion activa. Ver [persistencia local](../workspace-persistence.md). El tab Execution trace permite observar el log en vivo sin pausar, con paginas de 100 transiciones y seguimiento Latest. La cinta tiene ventana bilateral desplazable, Follow head y atajos de teclado. Settings permite comparar Digital, Clean CRT y Authentic CRT con el renderer elegido en G2. Authentic CRT arranca al 65% de intensidad como valor provisional del preview. Settings ofrece intensidad global 0–100% y Advanced CRT para ajustar los ocho parametros nativos de Authentic por separado, con Clean como perfil moderado y Digital para desactivar el filtro. Las preferencias se guardan en localStorage. Ver [configuracion e integracion CRT](../crt-display.md); falta calibracion definitiva de legibilidad y rendimiento. No hay controles de audio ficticios. La edicion exige reiniciar la sesion; la navegacion fuera de Machine pausa la ejecucion.

## Pendientes antes de cerrar los gates

- Contrastar las 12 vistas nativas del documento Figma (`128:10`) y el Design System (`159:1212`) con la implementacion. La fuente recuperada corresponde al prototipo original, no a los 12 mockups como codigo independiente.
- Persistencia IndexedDB implementada, con indicador de guardado y fallback a memoria/exportacion JSON. Pendientes verificacion de cuota extrema, cierre abrupto y navegadores alternativos.
- Formularios de definicion/alfabeto, nombre y creacion/importacion, vista Library completa, zoom/pan/fit y layout de grafos grandes; no se han implementado todos los affordances de G4.
- Teaching Mode manual/automatico con las cinco fases y animaciones de cinta. La exploracion de cinta y las pruebas de traza larga, importacion invalida y Nmax se trabajan en el cierre de Theory.
- Seleccion auditiva de muestras, controles de volumen, calibracion CRT por tema y viewport, accesibilidad, rendimiento y navegador alternativo. Retirar Vault66 y laboratorio experimental cuando se cierre G2.

Capturas reales de Chromium guardadas localmente en `~/Pictures/turin-workbench-handoff.png` y `~/Pictures/turin-workbench-editor-handoff.png`. Pruebas E2E nuevas: coherencia entre tabs y runtime, cambio a Authentic sin perder estado, traza, Busy Beaver y creacion de una regla en maquina vacia. El preview no sustituye aun la interfaz principal ni implica entrega final de la asignatura.

## Ajuste de viewport (01/12/2026)

En escritorio el shell ocupa el viewport; el grafo usa el espacio flexible y la cinta, el inspector y los controles permanecen visibles. Las tablas, formularios y paneles extensos tienen scroll interno. Los grafos pequenos se distribuyen horizontalmente para aprovechar pantallas bajas. En pantallas estrechas se mantiene el reflow y scroll natural.

Prueba Chromium a 1440 × 680: sin overflow del documento, deck visible, modo EDIT accesible, cambio de intensidad, 0% sin filtro, retorno a la maquina sin reinicio y preferencias recuperadas tras recargar. Tres pruebas de workbench aprobadas. Capturas locales: `~/Pictures/turin-compact-680.png`, `~/Pictures/turin-crt-intensity-settings.png`, `~/Pictures/turin-compact-editor.png`. No se ha validado todavia todo el rango de pantallas, zoom, rendimiento ni navegadores alternativos.
