# Turin — Roadmap de implementacion (7 dias objetivo)

**Tipo:** Change / plan de ejecucion basado en requisitos y decisiones
**Estado:** en ejecucion; alpha web/CLI funcional, P0 todavia incompleto
**Actualizado:** 2026-11-09
**Equipo:** dos desarrolladores (usuario y Josue) + asistencia de IA
**Contexto operativo:** [../context.md](../context.md) · **Plan original:** [plan.md](plan.md)

> **Objetivo:** conseguir una version **academicamente evaluable** en aproximadamente siete dias de trabajo coordinado. Es una meta, **no una estimacion garantizada**. El plazo docente comunicado es de unas tres semanas (aprox. 2026-11-30, por confirmar); el margen sobrante debe reservarse para integracion, pruebas reales de Windows y pulido. No anteponer efectos esteticos a la semantica de Turing.

### Snapshot de la alfa (2026-11-09)

Ya existe `packages/core` (Turing determinista de una cinta), `apps/cli`
(ASCII independiente), `apps/web` (React/Vite), contrato JSON, incremento
binario, Busy Beaver 2 y multiplicacion unaria de enteros no negativos
(separador `#`, 41 transiciones). El navegador muestra cinta, cabezal, estados,
Play/Pause/Step/Reset/Speed/Nmax, import/export de JSON, inspector
de lectura y cuatro temas CRT fotograficos. Las pruebas unitarias, build
y recorridos reales estan definidos en la
[skill verify](../.agents/skills/verify/SKILL.md).

**No logrado aun:** el inspector contextual completo de enlaces y pulido
avanzado del editor, Tauri/instaladores, multicinta y QA final
contra los 100 puntos de rubrica. El editor basico ahora es funcional
(ver actualizacion inferior). No marcar P0 completo hasta
que la demo docente completa pase. La multiplicacion unaria no admite
representacion de numeros negativos; si la profesora la exige,
extender el contrato del preset y las pruebas.

### Actualizacion: editor alfa y QA (2026-11-09)

**TUR-13 parcialmente implementado**: la capa pura de edicion valida
altas, bajas y renombres de estados, asignacion de roles y cambios a
reglas deterministas. La UI permite doble clic sobre el fondo para crear,
Shift+arrastrar para conectar, arrastrar para mover, y usar el inspector
como alternativa por teclado. Una maquina editada se ejecuta luego en
RUN con el mismo core; no es un grafo falso.

**Alcance del editor aun abierto:** seleccionar enlaces directamente y
editar todas sus reglas desde inspector contextual, exportacion avanzada
de diagramas y refinamiento de controles/zoom del grafo.
Ver [estado alfa](alpha-status.md) para evidencia y limites.

## 1. Marco de decisiones

### Fuentes de verdad

- [Asignacion de la profesora](assignment.md): 100 puntos, web/GUI y CLI ASCII exigidas.
- [FRD](requirements.md): FRD-01..13 obligatorios; FRD-14..18 deseos del equipo.
- [NFR](non-functional-requirements.md): NFR-01..08 base; NFR-09..11 desktop/responsive/offline.
- ADR: [0001 React/Vite](adr/0001-web-react.md), [0002 core independiente](adr/0002-motor-independiente.md), [0003 multicinta diferida](adr/0003-multicinta.md), [0004 Tauri 2](adr/0004-tauri-desktop.md).
- Diseño: [sketch](design-sketch-01.md), [interacciones](editor-interactions.md), [investigacion](design-research.md), [fotografias/mascaras](../assets/frames/photographic/README.md).

### Prioridad del backlog

| Nivel | Definicion | Alcance |
| --- | --- | --- |
| **P0 — docente** | No negociable para declarar el proyecto evaluable | FRD-01..13, NFR-01..08, CA-01..12: core, JSON, CLI, web, presets, pruebas, documentacion |
| **P1 — producto aprobado** | Deseado en la semana de desarrollo; puede ir en paralelo con P0, nunca bloquearlo | FRD-14 editor visual, FRD-16..18 desktop/resize/archivos; NFR-09..11; diseño CRT/TUI y responsive |
| **P2 — futuro** | Solo si P0 y P1 estan verificados | FRD-15 multicinta, exportes sofisticados de diagrama, efectos visuales y plataformas adicionales |

**Meta de fin de semana 1:** P0 verificado y P1 tan avanzado como sea posible. Si Tauri o el editor consumen mas de lo previsto, no degradar P0 para cumplir un plazo arbitrario.

## 2. Dependencias reales y trabajo paralelo

~~~text
D1 Contrato JSON + contrato del core + workspace
   |
   +-- Core + tests --------------------+--- CLI ASCII ---+
   |                                    |                 |
   +-- Frontend React (mock temporal) --+--- Web real -----+-- QA P0
                                            |
                                UI CRT / Editor (P1)
                                            |
                                  Tauri / Installers (P1)
~~~

- **Contrato primero.** Core, CLI y web solo pueden avanzar en paralelo una vez definidos nombres de campos, forma de resultado, errores y traza. No permitir tres variantes del mismo motor.
- **Core sin DOM ni Tauri**, con semantica de 7-tupla fija.
- **El frontend puede empezar con fixtures**; deben reemplazarse por el core real antes del gate Web. El Event Terminal no cumple el requisito de CLI.
- **Tauri se acopla al frontend existente**, nunca debe convertir la web en dependiente de funciones nativas.
- **Editor visual y multicinta no son equivalentes:** editor trabaja sobre JSON de una cinta; multicinta altera el modelo y queda diferida.

## 3. Paquetes de trabajo y trazabilidad

Los identificadores `TUR-xx` son tickets propuestos, no issues existentes. `DoD` significa evidencia comprobable y repetible, no solo codigo generado.

| Ticket / prioridad | Features y entregable | Fuentes | Verificacion / DoD |
| --- | --- | --- | --- |
| **TUR-01 P0** | Workspace de desarrollo, TypeScript/JS decidido, scripts build/test, estructura independiente de modulos | ADR-0001/0002/0004, NFR-02/08 | Web, CLI y core resuelven una sola version del motor; no dependencias circulares |
| **TUR-02 P0** | Esquema `machine.json` y `presets.json`; blank, alfabetos, estados, reglas y errores formalizados | FRD-01/02/03/04/12, CA-01/02, ADR-0002 | Fixtures validos/invalidos; decision de multiplicacion y Busy Beaver registrada |
| **TUR-03 P0** | Validador determinista de maquinas + input; rechaza reglas duplicadas/invalidas | FRD-02/03/04/13, NFR-03/07, CA-01/02/09 | Tests de Sigma/Gamma, ids, estados especiales, movimiento, no determinismo |
| **TUR-04 P0** | Cinta dispersa bilateral e inicializacion del runtime | FRD-01/05, NFR-02/07, CA-03/04 | Tests L/R/S, indices negativos, lectura/escritura y blanco |
| **TUR-05 P0** | `step` puro, traza, accept/reject/undefined/Nmax y reset | FRD-01/04/08/11/13, CA-03/06/08/09/10/12, ADR-0002 | Tests de reglas, resultados distintos, bucles, Nmax y pasos consistentes |
| **TUR-06 P0** | CLI ASCII independiente: lectura JSON, `step` / `run`, cinta, `^`, indice y traza | FRD-09/10/11, NFR-01/03/06, CA-07/10 | Comandos reproducibles en terminal **sin React ni Tauri**; traza igual al core |
| **TUR-07 P0** | Tres presets reales: incremento binario, multiplicacion de enteros, Busy Beaver | FRD-12/13, CA-11, rubrica 15 pt | Entradas esperadas, salidas y trazas comparadas contra casos predefinidos; nada de calcular el resultado por fuera del motor |
| **TUR-08 P0** | Visor web React: input, cinta/cabezal, estado, pasos, log y controles Play/Pause/Step/Reset/Speed/Nmax | FRD-06/07/08/11, CA-05/06/12, NFR-04/05 | Se abre en navegador; Step una regla; Pause sin perder runtime; Reset total; UI no se bloquea |
| **TUR-09 P0** | Carga de JSON y presets en web; feedback de error y resultado | FRD-02/03/04/12/13, NFR-03/08, CA-01/02/09/11 | Carga sin editar codigo; input invalido no rompe app; resultados correctos |
| **TUR-10 P0** | QA academico, fixtures y documentacion final con instalacion/uso/sintaxis | FRD-01..13, NFR-01..08, CA-01..12, rubrica | Tests y demo independientes de web y CLI; otro usuario reproduce pasos del README |
| **TUR-11 P1** | Workbench TUI: MODE RUN/EDIT, MACHINE, grafo central + cinta visible, inspector, INPUT y Event Terminal | PRODUCT, sketch, editor-interactions, FRD-14 | Navegacion real sin perder cinta/grafo; RUN impide cambios; responsive y teclado |
| **TUR-12 P1** | Cuatro temas fotograficos, mascara y responsive con buena legibilidad | NFR-10, FRD-17, ADR-0004, assets | 4 temas cambian colores y marco; resize sin deformacion; no bloquean clicks ni pierden estado |
| **TUR-13 P1** | Editor visual: estados, enlaces, bucles, inspector READ/WRITE/MOVE, validacion y export JSON | FRD-14/18, CA-15, editor-interactions | Crear maquina determinista y ejecutarla **en el core real**; rechazar borradores invalidos |
| **TUR-14 P1** | Tauri 2: shell, dialogos/archivos, permisos minimos, ventana resizable | FRD-16/17/18, NFR-09/10/11, ADR-0004, CA-13/14/15 | Web sigue abriendo sin Tauri; desktop abre/importa/exporta JSON offline |
| **TUR-15 P1** | CI y paquetes Windows/Linux; WebView2 y test real de instalacion | NFR-09/11, ADR-0004 | Build Windows runner, instalador NSIS y arranque Windows real; Linux probado; no afirmar exito sin evidencia |
| **TUR-16 P2** | Multicinta y nuevas transiciones por tuplas | FRD-15, ADR-0003 | Tests k=1 retrocompatibles y tests k>1; no modifica contrato P0 sin plan |

### Matriz explicita de cobertura (requisitos -> tickets)

Esta matriz **asigna implementacion**, no acredita cumplimiento. Cada fila
se cierra solo con la evidencia del gate correspondiente.

| Requisito funcional | Tickets responsables |
| --- | --- |
| FRD-01 — 7-tupla y delta | TUR-02, TUR-04, TUR-05 |
| FRD-02 — JSON de maquina | TUR-02, TUR-03, TUR-09 |
| FRD-03 — validar entrada en Sigma | TUR-03, TUR-09 |
| FRD-04 — regla ausente sin crash | TUR-03, TUR-05, TUR-09 |
| FRD-05 — cinta bilateral | TUR-04 |
| FRD-06 — cinta/cabezal/estado en web | TUR-08 |
| FRD-07 — Play/Pause/Step/Reset/Speed | TUR-08 |
| FRD-08 — traza paso a paso | TUR-05, TUR-08 |
| FRD-09 — representacion ASCII | TUR-06 |
| FRD-10 — CLI step/run | TUR-06 |
| FRD-11 — Nmax | TUR-05, TUR-06, TUR-08 |
| FRD-12 — tres presets | TUR-07, TUR-09 |
| FRD-13 — finales y traza completa | TUR-05, TUR-07, TUR-08 |
| FRD-14 — editor visual (equipo) | TUR-11, TUR-13 |
| FRD-15 — multicinta (diferido) | TUR-16 |
| FRD-16 — web y desktop Tauri | TUR-08, TUR-14 |
| FRD-17 — resize y CRT sin distorsion | TUR-12, TUR-14 |
| FRD-18 — importar/exportar JSON | TUR-09, TUR-13, TUR-14 |

| Requisito no funcional | Tickets responsables |
| --- | --- |
| NFR-01 — ejecucion local | TUR-06, TUR-09, TUR-10 |
| NFR-02 — independencia del core | TUR-01, TUR-05, TUR-10 |
| NFR-03 — claridad de errores | TUR-03, TUR-09, TUR-10 |
| NFR-04 — compatibilidad web | TUR-08, TUR-11 |
| NFR-05 — ejecucion segura | TUR-05, TUR-08 |
| NFR-06 — consistencia de trazas | TUR-05, TUR-06, TUR-08, TUR-10, TUR-14 |
| NFR-07 — tests automatizados | TUR-03, TUR-04, TUR-05, TUR-07, TUR-10 |
| NFR-08 — estructura y README | TUR-01, TUR-10 |
| NFR-09 — Windows y Linux desktop | TUR-14, TUR-15 |
| NFR-10 — responsive de CRT | TUR-11, TUR-12, TUR-14 |
| NFR-11 — ejecucion offline | TUR-09, TUR-10, TUR-14, TUR-15 |

**Decisiones y diseño:** ADR-0001 se implementa principalmente en TUR-01/08;
ADR-0002 en TUR-02..10; ADR-0003 en TUR-16 (diferido); ADR-0004 en
TUR-12/14/15. El workbench, inspector y gestos de
[editor-interactions.md](editor-interactions.md) corresponden a
TUR-11/13; fotografias, paletas y mascaras de
[assets/frames/photographic/](../assets/frames/photographic/README.md)
corresponden a TUR-12.

### Criterios transversales de calidad

- **NFR-01 / 11:** ejecucion local/offline sin depender de un servidor. El instalador Windows puede necesitar WebView2 durante instalacion; verificar por separado.
- **NFR-02 / 06:** mismo core, mismas transiciones y trazas en CLI, web y Tauri. Comparar snapshots/eventos, no solo apariencia.
- **NFR-03:** mensajes claros para JSON invalido, Sigma incorrecta, regla ausente y limite Nmax; distinguirlos de rechazo.
- **NFR-04 / 10:** usabilidad escritorio, contraste y lectura de cinta, controles accesibles al reducir la ventana; no fijar artificialmente la ventana nativa a 4:3.
- **NFR-05:** corrida continua debe ser interrumpible (Pause), controlada por Nmax y sin bloquear permanentemente la interfaz.
- **NFR-07:** tests automatizados del dominio y los tres presets; CI si el setup queda listo.
- **NFR-08:** documentacion con comandos **reales** y versiones verificadas, nada de instaladores que aun no existen.

## 4. Itinerario acelerado por dia (objetivo, no promesa)

No planificar el trabajo como siete sprints secuenciales cerrados: usar `TUR-xx` como unidad de progreso y revisiones frecuentes. La tabla da el orden de integracion y un resultado minimo al acabar cada dia.

| Dia | Foco de desarrollo | Trabajo concurrente permitido | Gate de salida |
| --- | --- | --- | --- |
| **D1: contrato** | TUR-01 y TUR-02: estructura, ejemplos de JSON, status, error/traza, decidir TS/JS y tests | Una persona diseña el core y otra prepara UI con **fixture congelado** | **G1:** JSON ejemplo valido + inválidos, interfaz del core y tests de schema acordados |
| **D2: motor** | TUR-03/04/05: validador, cinta, step, stop y reset | UI shell visual con componentes sin simular resultados reales | **G2:** pruebas L/R/S, negativos, falta regla, accept/reject y Nmax pasan |
| **D3: CLI + presets** | TUR-06/07: ASCII step/run y tres maquinas verificadas | React base consume el core ya validado | **G3:** terminal independiente muestra cinta/traza; tres presets ejecutables sin atajos |
| **D4: web evaluable** | TUR-08/09: visor, playback, input, JSON/presets, trace | Trabajo de diseño CRT bajo flags/tareas aisladas | **G4:** mismo resultado y traza en web y CLI; rubrica P0 demostrable |
| **D5: producto visual** | TUR-11/12: workbench, cuatro fotos, temas, responsive; iniciar TUR-13 | Integrar editor con core sin tocar semantica | **G5:** 4 temas funcionales; grafo/cinta visibles; Step/Play no se rompen al cambiar tema |
| **D6: desktop y editor** | TUR-13/14/15: terminar editor minimo, integrar Tauri, intentar build Windows/Linux | QA independiente de fixtures, import/export y resize | **G6:** Tauri abre la misma web; instaladores solo se marcan listos tras build e instalacion real |
| **D7: estabilizacion** | TUR-10 + cierre P1 disponible, README, reproducibilidad, demo, fixes | Repartir tests negativos, QA Windows/Linux y UX | **G7:** P0 verde, evidencia del alcance P1, demo completa y lista clara de lo pospuesto |

**Fechas:** D1-D7 son dias relativos desde el inicio real. Si se inicia el 2026-11-10, D7 seria el 2026-11-16. No convertir esta fecha en deadline docente sin confirmarla.

### Reglas de corte si el tiempo se reduce

1. **Nunca cortar:** core, JSON, validacion, Nmax, web, CLI, los tres presets, trazas ni README.
2. **Simplificar, no falsificar:** si falla el editor drag/drop, conservar carga/edicion segura de JSON y grafo en modo RUN; no simular un editor no conectado al core.
3. **Diferir si hace falta:** Tauri/instalador Windows, animaciones, exportes PNG/SVG/LaTeX, multicinta y pulido cosmetico.
4. **Reserva de pruebas:** no usar el ultimo dia solamente para generar codigo; ejecutar las demos academicas con entradas no triviales.
5. **No declararlo completo:** todo resultado sin prueba real queda `pendiente / no verificado`.

## 5. Detalle de los gates (no avanzar a ciegas)

**G1 — Contrato congelado.** Documentar un `machine.json` de ejemplo con Q/Sigma/Gamma/delta/q0/qaccept/qreject/blank, una regla L, R y S, fixture invalido duplicado y un caso de parada. La propuesta debe ser legible para ambos desarrolladores. Elegir el runtime y scripts iniciales. Una vez acordado, cambiarlo requiere revisar consumidores.

**G2 — Engine confiable.** Probar cinta a -1 y +1, escritura sobre blanco, movimiento S, duplicados, transiciones no definidas, aceptación y rechazo, Nmax y resets. La traza debe contener datos suficientes para la UI y la CLI. La logica de multiplicacion debe correr con reglas delta y **no** con una multiplicacion JavaScript externa.

**G3 — CLI real.** Ejecutar un JSON desde terminal sin navegador y comprobar paso a paso versus continuo. Incluir puntero `^`, posicion real de cabezal, estado, paso y estado final; misma secuencia de reglas que el core.

**G4 — P0 academico.** Reproducir incremento binario, multiplicacion y Busy Beaver en el navegador; probar Play/Pause/Step/Reset/Speed, `Nmax` y errores de entrada. Verificar que el Event Terminal no fue confundido con la CLI. A partir de aqui el proyecto puede considerarse **candidato evaluable** si README y tests estan bien.

**G5 — Visual fiel.** Los cuatro temas usan fotografias, no ilustraciones SVG panoramicas. `geometry.json` y mascaras se alinean con huecos transparentes; contenido legible, pantalla sin estirar y clics funcionantes. Inspeccionar los edges a tamaño real, porque verificar alpha no equivale a probar UX.

**G6 — Desktop probado.** Tauri comparte frontend con web, import/export con permisos minimos, renderiza con WebView2/WebKitGTK, ventana libremente redimensionable y snapshots de traza iguales. Build Linux y Windows en runner correspondiente; **instalar y abrir en Windows real** antes de marcar TUR-15 terminado.

**G7 — Entrega reproducible.** Desde checkout limpio: instalar dependencias usando README, ejecutar tests, CLI, web y, si se incluye, desktop. Grabar o documentar casos de demo y comparar con los 100 puntos de la rubrica. Revisar licencia/attribution de cada foto.

## 6. Reparto seguro del trabajo con IA (dos desarrolladores)

**Distribucion sugerida, no obligatoria:**

| Flujo | Responsable sugerido | Puntos de coordinacion |
| --- | --- | --- |
| Core y tests, JSON, presets, CLI | Josue | Publicar contrato y fixtures antes de avanzar |
| React/TUI, CRT, editor, Tauri | Usuario | Consumir el contrato, no reimplementar simulador |
| Integracion, demo, seguridad, QA | Ambos | Merge mediante PR y pruebas contra casos comunes |

- D1 requiere **acuerdo conjunto**; luego pueden trabajar en ramas separadas.
- No generar cambios simultaneos de `core` y esquema JSON sin coordinar; los agentes pueden alterar interfaces incompatiblemente.
- Preparar cada ticket con `context.md`, FRD/NFR aplicables, archivos permitidos, casos de prueba y resultado esperado.
- Revisar codigo generado por IA, especialmente logica formal; la salida de un asistente no es evidencia.
- Commits/push/merge solo con autorizacion explicita. No tocar `main` hasta el gate de integracion aprobado.
- Si un PR rompe un gate que antes estaba verde, repararlo antes de abrir otra feature.

## 7. Estado inicial y primer ticket ejecutable

**A 2026-11-09:** solo hay documentacion, fotos recortadas, mascaras y previews; **no** existe el simulador React/CLI/Tauri ni tests del core. La rama actual de documentacion es `docs/tauri-2-desktop-architecture`, basada en la rama fotografica; revisar `git status` antes de crear codigo. El [plan por fases](plan.md) es la planificacion original; **este roadmap es la traduccion operativa con tickets y gates**, no lo sustituye silenciosamente.

**Primer ticket cuando se autorice programar: TUR-01 + TUR-02.** Crear workspace y especificacion JSON reproducible, tests de contrato (válido, invalido, transicion S, regla duplicada), acordar firma del motor. No iniciar con Tauri, React Flow o los efectos CRT.

## 8. Definition of Done del proyecto

- [ ] Todos los **FRD-01..13** demostrados; **CA-01..12** verificados y **NFR-01..08** con evidencia.
- [ ] Los tres presets hacen lo que indican con transiciones reales y trazas correctas.
- [ ] Web y CLI ejecutan el mismo JSON y producen resultados identicos.
- [ ] Build web, pruebas core y comandos CLI documentados y reproducidos.
- [ ] P1 logrado claramente identificado (editor real, cuatro marcos, Tauri, instaladores), no presentado como P0.
- [ ] Si se entrega Windows: instalador comprobado en ese sistema; si se entrega Linux: paquete probado y dependencias explicitadas.
- [ ] Licencias y creditos fotograficos en la distribucion.
- [ ] Estado de Git y riesgos pendientes comunicados antes de mergear.

**Señal de exito:** la profesora puede cargar una maquina propia, seguir las transiciones, detenerla, verificar los presets y ejecutar la CLI sin tener que confiar en demos falsas ni codigo oculto.
