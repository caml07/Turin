# CRT — decision tecnica, integracion y calibracion manual

Fecha: 1 de diciembre de 2026. Rama `feat/prototype-integration`. Estado: implementado en el preview del workbench; calibracion y promocion a produccion pendientes. Este documento registra la motivacion, el contrato de configuracion y la manera de reproducir y mantener el resultado. Complementa [CRT Lab](crt-lab.md), [handoff de Figma](handoff/README.md) y [roadmap](final-integration-plan.md).

## 1. Problema y decision

Turin es una herramienta didactica de Theory of Computation con un diseno de terminal historica de fosforo. Las referencias del repositorio (RobCo, terminales verdes y monitor de sistema en `docs/references/`) piden algo mas que texto verde y una capa de lineas: curvatura de cristal, scanlines, grano, respuesta luminosa y bordes sombreados. El efecto pertenece a UX/UI, no al modelo matematico de una maquina de Turing. Tiene que ser reversible y configurable, sin reiniciar la simulacion, perder la traza o volver inoperable el editor. No exige backend, WebGL para toda la interfaz, cuentas ni una segunda implementacion del motor.

Se compararon `vault66-crt-effect@3.1.2` y `crt-effect` v1.1.6 en Chromium sobre la misma alfa funcional. Vault66 ofrece overlays, scanlines y aspecto de cristal; SVG CRT incorpora deformacion geometrica real mediante SVG, mas mascara y grano. Vault66 remonta el contenido al alternar `enabled` (se reprodujo perdida de pasos y se corrigio en el lab manteniendo el wrapper). Ambas alternativas pasaron los recorridos de la comparacion tras esa correccion. El usuario eligio SVG CRT por fidelidad visual. No se infiere superioridad de rendimiento: no se ha medido CPU/GPU de ambos con un benchmark controlado.

## 2. Dependencia y procedencia

- Repositorio: https://github.com/therealericsun/crt-effect
- Revision fijada: [`8443357283463a0da6bd343d1c19cf9ae89816d2`](https://github.com/therealericsun/crt-effect/tree/8443357283463a0da6bd343d1c19cf9ae89816d2), distribucion v1.1.6.
- Licencia MIT conservada junto al codigo. Se verificaron los blobs al recuperar los artefactos. `npm view crt-effect` devolvio 404 durante la investigacion; no se presume un paquete npm bajo ese nombre.
- Copia sin modificaciones: `apps/web/lab/vendor/crt-effect/{crt-effect.js,crt-effect.d.ts,LICENSE}`. No se carga desde CDN, no hay instalador ni dependencia de runtime adicional para el renderer. El lab conserva Vault66 como dependencia de desarrollo para reproducibilidad; el preview elegido solo importa SVG CRT.
- La API ofrece `createCRT` para HTML vivo y `createWebGLCRT` para canvas. Turin usa la primera: React, formularios, texto y el grafo SVG siguen siendo DOM real. No se rasteriza toda la app ni se reescribe `@turin/core`.

## 3. Arquitectura

```text
DisplaySettings (inputs nativos y valores aplicados)
  -> Workbench.changeDisplay (evento del usuario)
       -> crtOptions (normaliza y calcula coeficientes)
       -> CRTInstance.update (renderer existente)
       -> estado React + localStorage (preferencias)

Workbench -> useMachineSession -> @turin/core (independiente del CRT)
```

`apps/web/src/displayPreferences.ts` define limites, valores iniciales, normalizacion y calculo de opciones. `DisplaySettings.tsx` presenta el mismo esquema de controles; no inventa efectos no disponibles en el renderer. `Workbench.tsx` crea una instancia por montaje con `useMountEffect`, aplica cambios por eventos y la destruye al desmontar. `update` ya recibe `enabled`, por lo que no es necesario aplicar el filtro dos veces ni remontar el arbol React. El renderer administra sus propios observadores, temporizadores, filtros SVG y capas visuales. El core y sus tests no dependen de DOM, CSS ni preferencias.

La proteccion `'.machine-diagram, .live-tape-viewport, [data-crt-protect]'` reduce la deformacion espacial en regiones sensibles (grafo, cinta y controles marcados); `alignControls: true` conserva alineacion de controles nativos. El grafo convierte coordenadas por CTM inversa. Se protege el panel avanzado porque leer y modificar un valor no debe exigir acertar un control deformado. Las capas CRT son no interactivas; la geometria visible puede diferir de la original, especialmente cerca de bordes. El renderer respeta `prefers-reduced-motion` para detener el grano animado y suspende su animacion en pestañas ocultas. Turin no añade flicker ni sweep. No se garantiza que todos los ajustes extremos cumplan contraste o accesibilidad.

## 4. Contrato de configuracion

En Settings > Display:

| Modo | Semantica |
| --- | --- |
| Authentic CRT | Perfil personalizable; intensidad general y ajustes individuales. |
| Clean CRT | Perfil fijo moderado: sin curvatura, grano o mascara; scanlines .06, glow .03, viñeta .12 a intensidad 100%. Sigue el master. |
| Digital | Deshabilita el renderer, conserva el perfil Authentic y su intensidad guardada. |

Intensidad general `0..100`, paso 1, default 65. El experimento de 300% se descarto por preferencia expresa del usuario: un multiplicador uniforme aumenta tambien la viñeta y distorsion aunque solo se desee una scanline mas marcada. Los sliders avanzados permiten control independiente; no hay sobrecarga artificial ni un segundo filtro CSS. Son valores del perfil a 100%, no porcentajes adicionales. El UI muestra tanto el valor seleccionado como el coeficiente efectivamente aplicado.

| Parametro (API) | Limite nativo | Paso UI | Perfil inicial | Funcion |
| --- | --- | --- | --- | --- |
| `curvature` | 0–0.15 | .005 | .025 | Curvatura cruzada del cristal; puede afectar legibilidad y bordes. |
| `scanlines` | 0–1 | .01 | .14 | Opacidad de lineas horizontales. |
| `scanlineSpacing` | 1–12 px | 1 | 3 | Separacion de las lineas, no su intensidad. |
| `grain` | 0–1 | .005 | .01 | Opacidad de ruido textural. |
| `grainFPS` | 1–60 fps | 1 | 1 | Frecuencia del grano; valores altos pueden elevar consumo. |
| `mask` | 0–1 | .005 | .02 | Mascara RGB de fosforo. |
| `glow` | 0–1 | .01 | .07 | Contribucion del desenfoque luminoso. |
| `vignette` | 0–1 | .01 | .27 | Oscurecimiento periferico. |

Los limites proceden del `CRTOptions` y la normalizacion del upstream fijado; no representan recomendaciones de usabilidad. El master escala los seis coeficientes de aspecto mediante `efectivo = coeficiente * intensidad / 100`. Espaciado (px) y frecuencia (fps) conservan sus unidades, sin escalado. Con Digital o intensidad cero `enabled=false`; no basta con dejar una capa transparente. Los ajustes individuales se editan en Authentic; Clean es una salida de lectura confiable respecto al perfil elegido y Digital permite recuperar una vista sin filtro. `Reset advanced CRT` restaura solo los ocho valores, preservando tema, modo e intensidad. `Restore display defaults` vuelve a Authentic, 65%, Phosphor y valores iniciales.

Las preferencias se guardan en `localStorage`, clave `turin.display.v1`: `{ mode, intensity, theme, tuning }`. Se conserva la clave anterior para compatibilidad: el perfil viejo sin `tuning` adquiere los defaults y una intensidad experimental superior a 100 se limita a 100. Cada campo invalido o no finito recibe su fallback o se limita al rango; no se confia en JSON almacenado arbitrario. Fallos de storage no impiden usar la pantalla. Las cuatro paletas siguen disponibles. No se almacena ninguna maquina ni dato de cuenta en esta clave. La persistencia de maquinas/historial es otro gate.

## 5. Uso y calibracion

```sh
pnpm install --frozen-lockfile
pnpm dev
# http://127.0.0.1:5173/workbench.html
```

Abrir Settings, elegir Authentic CRT, desplegar Advanced CRT. Para comparar un parametro aislado, fijar el master a 100% y modificar solo ese control. Para reproducir el aspecto previo, restaurar defaults. Un perfil de experimentacion puede comenzar con curvatura .04–.06, scanlines .20–.35, grain .02–.04 y viñeta moderada; son puntos de partida, no resultados certificados. Mantener texto del grafo y controles legibles, comprobar arrastre y ejecucion, comparar Digital. Los extremos de los rangos pueden oscurecer o deformar demasiado la pantalla, aumentar carga o producir artefactos; preferir reducir el master o volver a Clean/Digital. El panel avanzado permite scroll interno en escritorio para no extender el documento.

## 6. Verificacion y pendientes

Pruebas reproducibles: `pnpm typecheck`, `pnpm exec vitest run apps/web/src/displayPreferences.test.ts`, `pnpm exec playwright test e2e/workbench.spec.ts`. Las pruebas unitarias verifican escalado, limites, migracion y separacion de los perfiles; el E2E verifica la opacidad real del overlay, cambios individuales, persistencia, reset, continuidad de ejecucion y layout compacto. La comparacion inicial del lab y sus evidencias quedan registradas en `crt-lab.md`. Resultado de esta etapa (01/12/2026): TypeScript correcto, 3/3 pruebas unitarias de preferencias y 4/4 escenarios del workbench aprobados (tres en la suite inicial y el avanzado repetido tras corregir el selector del resumen). La prueba avanzada verifica la opacidad real .35 a 100% y .175 a 50%, continuidad de la traza, persistencia del perfil y restauracion. Captura de Chromium a 1440 × 680: `~/Pictures/turin-advanced-crt.png` (evidencia local, no versionada). No se repitio toda la suite global de alfa/CLI en esta etapa acotada.

No forma parte de esta etapa: Teaching Mode, audio, persistencia de maquinas, zoom/pan, completar mockups o cambiar la entrada principal. Antes de promocionar el preview, quedan pendientes mediciones CPU/GPU, contraste, resoluciones/zoom adicionales, navegadores alternativos y pruebas exhaustivas de hit targets en configuraciones extremas. No afirmar que las opciones extremas son seguras o legibles por el hecho de estar dentro del rango de la API. Al cerrar G2/G7, mover el vendor a la ubicacion definitiva y retirar Vault66 y el lab temporal sin perder licencia ni registro de decision. No cambiar `main` ni `dev` en esta etapa.
