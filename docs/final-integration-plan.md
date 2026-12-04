# Turin - integracion final Theory + UX/UI

Estado: alcance aprobado en grilling del 30/11/2026; implementacion por gates.
Base: alpha/web-interface (e1d5a7a); referencias de dev (19e5779).
Prototipo original: https://www.figma.com/proto/Sqi5Gx14KUgUPvWeCb7OW3/Retro-Turing?node-id=56-3&starting-point-node-id=56%3A3
Mockups UX/UI: https://www.figma.com/design/Sqi5Gx14KUgUPvWeCb7OW3/Retro-Turing?node-id=128-10
Fuente academica: docs/assignment.md; la entrega docente exige web y CLI ASCII, motor formal de una cinta, JSON, traza, Nmax, tres presets y README.

## Decisiones aprobadas

1. Un workspace local, maquinas e historial acotado en IndexedDB; preferencias en localStorage. Sin backend, cuentas ni sincronizacion. Importar/exportar JSON sigue disponible aun sin persistencia.
2. EDIT separado de RUN; reinicio antes de cambiar la definicion. Un modelo compartido entre tabla y grafo. Zoom/pan/fit, edicion de estados y reglas, validacion determinista.
3. Standard Step = una transicion formal. Teaching Mode = READ/ROUTE/WRITE/MOVE/STATE, avance manual o automatico lento, proyeccion de una sola transicion del core. Contador y traza se actualizan una vez; pausa/reinicio cancela fases pendientes.
4. Sound design exclusivamente con muestras seleccionadas manualmente: Casino place/cardPlace (cinta), Digital pep/bop (menu), pong/pong2 (error), puck y select (navegacion/maquina), Sci-fi forceField (acciones especiales). Verificar archivo y licencia, audicionar variantes, no inventar sonidos ni generar audio. Separar volumen de interfaz y simulacion, mute, preview; limitar cadencia en Play. Sin musica ni sonidos constantes.
5. Authentic CRT predeterminado si pasa pruebas de legibilidad; Clean CRT y Digital disponibles. Comparacion inicial realizada: el usuario eligio SVG CRT (crt-effect v1.1.6) el 01/12/2026. Vault66 descartado para produccion. Ver docs/crt-lab.md. Mantener Phosphor/Amber/Ice/Paper. Distorsion no debe romper coordenadas del editor ni foco. Sin parpadeo por defecto, respetar reduced motion. Conservar solo dependencia ganadora si demuestra utilidad.

## Gates verificables

- G0 Baseline: rama aislada desde alpha; incorporar investigacion de dev sin perder README de alpha ni trabajo ajeno; pnpm verify:full.
- G1 Handoff: fuente original 56:3 y assets recuperados; preview funcional en `workbench.html`. Pendiente contraste de los 12 mockups nativos y Design System. Ver `docs/handoff/README.md`.
- G2 CRT Lab: comparacion inicial, arrastre y formularios en Chromium completados; SVG CRT elegido. Pendiente calibracion sobre el prototipo final, rendimiento, accesibilidad y retiro del laboratorio experimental.
- G3 Workbench: IndexedDB, guardado automatico, copias de presets, maquinas propias, recuperacion de seleccion/configuracion e historial acotado de ejecuciones detenidas implementados. Ver [persistencia local](workspace-persistence.md); faltan comprobaciones de cuotas, cierre abrupto y navegadores alternativos.
- G4 Editor: preview reutiliza applyEdit y SessionInspector, grafo SVG con etiquetas/roles y tabla real; faltan zoom/pan/fit, formulario de definicion y pruebas adicionales de importacion.
- G5 Simulation: cinta bilateral explorable y seguimiento del cabezal, controles, Nmax y traza completa paginada en vivo implementados; Teaching Mode implementado y probado; las ejecuciones detenidas ya se guardan en History (G3).
- G6 Sound Design: banco de preescucha de 22 muestras Kenney CC0, manifiesto de origen e integridad, variantes y volumen local por grupo implementados. Pendiente audicion/seleccion definitiva, eventos automaticos y limites de cadencia.
- G7 Settings: SVG CRT, intensidad 0–100%, ocho ajustes avanzados individuales, paletas y preferencias locales implementados en preview. Viewport escritorio 1440 × 680 verificado sin scroll global. Adaptacion compacta 320/390 px y navegacion de pestanas por teclado verificadas; pendientes pruebas en dispositivos fisicos, calibracion y auditoria integral de accesibilidad.
- G8 Theory: presets.json agregado, CLI step interactiva y run con cinta por transicion, traza en vivo, navegacion bilateral, build web dual y README con ejemplo formal. Ver [cierre de Theory](theory-closure.md); pendiente aclaracion docente de w#w vs multiplicacion y convencion unaria.
- G9 UX/UI: 6 interacciones grabadas, prueba con voluntario, evidencias, PDF y Design System; confirmar adaptacion de escritorio con docente.

## Scope y entrega

No multicinta, Tauri, instaladores, API, base de datos remota, marketplace ni colaboracion en vivo. Priorizar G8 si la entrega academica requiere cierre inmediato. No afirmar aprobacion docente ni entrega Blackboard sin evidencia. La integracion no autoriza push, merge a dev/main o deploy automaticos.
