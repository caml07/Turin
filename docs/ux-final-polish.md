# Turin — cierre UX/UI: adaptacion y banco de escucha

Base: `beae4cd` de `dev`; cambios aislados en `feat/ux-final-polish`. No modifica el motor formal, la semantica de Teaching Mode ni el diseno de escritorio. La consigna docente exige 12 mockups, prototipo, seis animaciones, PDF y videos; las pruebas automatizadas no sustituyen la prueba con un voluntario.

## Cambios

- A 600 px o menos, el menu inicia plegado y se cierra al elegir una vista o maquina. La maquina es el contenido inicial; los controles de navegacion y ejecucion tienen areas tactiles de al menos 44 px en la adaptacion compacta.
- Se limita el ancho de tablas y contenido, con scroll horizontal dentro de la tabla. El grafo compacto reduce espacio vertical. El input de archivo sale del sidebar inerte para que Library pueda importar con el menu cerrado.
- Las pestanas ofrecen `aria-selected`, `aria-controls`, tabpanel y navegacion ArrowLeft/ArrowRight/Home/End. Hay foco visible. No se afirma conformidad integral de accesibilidad.
- Se estabiliza la prueba de animacion de cinta observando las fases y el evento `transitionrun` de transformacion; sigue comprobando escritura, desplazamiento, cabezal final y registro unico. No se cambia la implementacion de la animacion.
- Sound audition en Settings: 22 muestras Ogg de cuatro familias Kenney CC0, seleccion persistente, volumen separado para preescucha de interfaz/simulacion, Preview y Stop. No hay autoplay ni conexion automatica a eventos. [Origen e integridad](../assets/sound-preview/README.md). Las variantes finales requieren audicion humana; bop/pong/puck no se encontraron en las cuatro carpetas consultadas. No se escogieron sustitutos.

## Verificacion

Baseline de dev: 59 tests Vitest, 12 smoke CLI, TypeScript y build correctos; 29/30 E2E. Fallo reproducido en test de cinta: la fase `moving` ya habia terminado al medir `transitionDuration` (0s en lugar de 0.26s).

En la rama de pulido, `pnpm verify` paso 59 pruebas Vitest, TypeScript, builds web/CLI y 12 smoke CLI. Playwright Chromium: 5/5 pruebas dirigidas aprobadas (320 y 390 px, navegacion por teclado, preescucha con respuesta Ogg y persistencia, animacion de cinta). Se comprobó que seleccionar una muestra o recargar no dispara `play()`. El test registra la llamada al metodo nativo y la respuesta HTTP; no certifica calidad sonora ni audicion fisica. Los screenshots se generan en `.verification/evidence/playwright-run/`. El flujo movil es comprobacion en viewport emulado, no certificacion de un dispositivo Android/iOS. Falta prueba tactil fisica, contraste auditado, lector de pantalla y suite E2E completa de esta nueva rama.

## Pendientes de entrega

- Confirmar adaptacion escritorio con Pablo; conservar las capturas de 12 mockups del documento Figma original.
- PDF, seis videos, prueba documentada con voluntario: trabajo compartido segun reparto.
- Cerrar paleta sonora tras escuchar variantes, implementar adaptador de eventos con limites de cadencia y verificar mute/volumen/ausencia de audio tras cancelar. No generar sonidos ni reemplazar muestras sin aprobacion.
