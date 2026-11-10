# ADR-0004 - Tauri 2 como distribucion de escritorio

**Tipo:** ADR / decision de arquitectura
**Estado:** aprobado por el equipo; implementacion pendiente
**Fecha:** 2026-11-09
**Relacionados:** [ADR-0001](0001-web-react.md), [ADR-0002](0002-motor-independiente.md), [asignacion](../assignment.md)

## Contexto

La profesora solicita una interfaz web/GUI **y** una terminal ASCII/CLI. El equipo tambien quiere un ejecutable de escritorio para Windows y Linux, utilizable offline, con una ventana redimensionable y cuatro marcos fotograficos CRT para las paletas Phosphor, Amber, Ice y Paper.

Al adoptar esta decision, el repositorio tiene documentacion y assets, pero no tiene aplicacion React, motor ni archivo de configuracion de Tauri. Por tanto, es una **decision de arquitectura**, no una migracion de codigo ya escrito.

## Alternativas

| Opcion | Ventaja | Desventaja |
| --- | --- | --- |
| Solo React + Vite | Maxima simplicidad para la entrega web | No ofrece instalador de escritorio |
| Todo el motor en Rust + Tauri | Un unico runtime nativo en desktop | Duplicaria o trasladaria logica que necesita usar la web y la CLI |
| Electron + React | Integracion JS consolidada | Runtime y empaquetado distintos de los elegidos |
| **React + Vite + Tauri 2, core compartido y CLI aparte** | **Web, escritorio y terminal con una sola semantica de Turing** | Requiere toolchain Rust y verificacion multiplataforma |

## Decision

1. **Frontend unico:** React + Vite para el visor y editor TUI/CRT. Debe funcionar en navegador sin depender de Tauri. Tauri 2 lo aloja como aplicacion de escritorio.
2. **Core independiente:** maquina determinista, cinta, transiciones, validaciones, Nmax y trazas en un modulo JavaScript/TypeScript puro, sin referencias a DOM, React o Tauri. El lenguaje final JS/TS queda por definir en Fase 1.
3. **CLI ASCII independiente:** candidata a Node.js, consume exactamente el mismo core y ofrece Step/Run con cinta y cabezal ASCII. No necesita iniciar Tauri.
4. **Tauri como adaptador nativo:** agrega ventanas y, cuando se requieran, dialogos/operaciones locales para abrir o exportar JSON. No se reescribe el motor en Rust solo por adoptar Tauri.
5. **Tres destinos de uso:** navegador web, escritorio Tauri y terminal CLI. La web y la CLI siguen siendo obligatorias para la rubrica; desktop es una distribucion adicional del equipo.
6. **Plataformas objetivo:** Windows 10/11 x64 y Linux desktop x64. macOS y movil no entran en el alcance inicial.
7. **Ventana nativa libremente redimensionable:** **no** se fuerza el aspecto de la ventana a 4:3. Se mantiene la geometria real de la *abertura del CRT fotografiado*, mientras la interfaz del interior responde al espacio disponible.

## Seams e interfaces conceptuales

~~~text
Machine JSON / Presets
          |
       Core TM
       /    \
  CLI ASCII  React + Vite
  (Node)     /         \
          Web         Tauri 2
                      |
               adaptadores del SO
               (dialogo, archivos)
~~~

**Seam de simulacion:** entrada = definicion validada + cadena + runtime; salida = nuevo runtime + transicion aplicada + evento de traza. Motor y tests no dependen del frontend.

**Seam de almacenamiento:** el frontend define abrir/guardar JSON; en navegador se usan input y descarga, y en Tauri un adaptador con dialogos/FS y permisos minimos. Los datos JSON no son codigo ejecutable.

## Responsividad: monitores fotograficos 4:3

- Cada tema selecciona el PNG transparente, su mascara de pantalla y los limites de pantalla definidos en [geometry.json](../../assets/frames/photographic/processed/geometry.json). Cada foto mantiene **sus propias proporciones** y no se estira para encajar en un viewport 16:9.
- Ventana amplia: MODE/MACHINE a la izquierda, grafo y cinta al centro, inspector a la derecha, INPUT, controles y Event Terminal segun el layout aprobado.
- Ventana reducida: sidebars colapsables o en paneles, grafo con pan/zoom, cinta accesible y terminal con scroll independiente.
- No escalar toda la interfaz como una imagen hasta volver el texto ilegible; evitar recortar funciones evaluadas o alterar el modelo de entrada.
- Cambio de paleta: cambiar foto, mascara y tokens de color sin reiniciar la maquina en ejecucion ni perder su estado.
- Determinar tamaños minimos de ventana mediante pruebas de usabilidad. Un modo opcional *Focus* sin carcasa podra evaluarse si el marco desperdicia demasiado espacio.
- Comprobar gestos del editor (click, doble click, drag, Shift+drag, teclado, zoom) en ambas superficies y en ventanas pequeñas.

## Distribucion y requisitos del sistema

**Windows:** primera distribucion propuesta con instalador NSIS de Tauri (archivo *setup.exe*). Un MSI via WiX es opcional y se construye en Windows. El frontend usa Microsoft WebView2; la instalacion puede necesitar conectividad si WebView2 no esta presente. El instalador offline de WebView2 es una alternativa mas pesada que debe evaluarse si se requiere instalacion sin red.

**Linux:** desarrollo y pruebas locales en un entorno con Rust, Node y WebKitGTK; elegir el paquete final (AppImage, deb u otro) al conocer los equipos destinatarios. Las dependencias Linux deben documentarse y verificarse.

**CI:** usar un runner Windows de GitHub Actions para generar y comprobar instaladores Windows; la compilacion cruzada desde Linux es mas compleja y no se tomara como camino predeterminado. La firma de codigo debe evaluarse antes de distribucion publica; un instalador sin firmar puede mostrar avisos de reputacion de Windows.

**Offline de ejecucion:** incluir interfaz, imagenes CRT, fuentes y presets dentro de la distribucion. No depender de CDN ni de servidores. Distinguir *ejecucion offline* de *instalacion offline*, que puede necesitar el runtime WebView2.

**Seguridad:** limitar las capabilities/permisos Tauri al minimo necesario; no conceder acceso global a sistema de archivos y evitar ejecucion de codigo desde JSON importado.

## Orden de implementacion

1. Fase 1: contrato JSON y decisiones JS/TS.
2. Fase 2: core puro con pruebas.
3. Fase 3: CLI ASCII con el core.
4. Fase 4: web React + Vite funcional y responsive.
5. Fase 5: presets y pruebas de consistencia.
6. Fase 6: verificacion de la rubrica y documentacion.
7. **Fase desktop adicional:** integrar Tauri 2 sobre el frontend ya validado, incorporar dialogos/FS, probar resize y empaquetar Windows/Linux. Puede iniciarse antes de la entrega solo si no retrasa las fases obligatorias.

## Criterios de aceptacion futuros

- [ ] Web, CLI y Tauri usan el mismo core y generan iguales resultados/trazas para maquina, entrada y Nmax iguales.
- [ ] La web funciona sin runtime Tauri ni funciones exclusivas de escritorio.
- [ ] Importar/exportar JSON funciona en ambas GUI; errores no destruyen la maquina en memoria.
- [ ] Resize no distorsiona los CRT ni oculta de forma irreversible grafo, cinta, botones o traza.
- [ ] Cambiar paleta conserva el runtime de la simulacion.
- [ ] El instalador Windows puede instalarse y ejecutar Turin con WebView2 en Windows 10/11 x64.
- [ ] Hay una distribucion Linux probada y una CLI ASCII independiente.
- [ ] Las pruebas de la rubrica pasan antes de considerar completa la entrega.

**Estado de verificacion:** todos estos criterios estan **pendientes**: actualmente no existen el motor, el frontend ni el proyecto Tauri. No se fijaron dimensiones minimas, manager de paquetes, identificador de app o politica de actualizaciones.

## Relacion con otros ADR

Este ADR **complementa** [ADR-0001](0001-web-react.md) y [ADR-0002](0002-motor-independiente.md); no los sustituye. [ADR-0003](0003-multicinta.md) conserva el soporte multicinta como extension opcional.

## Fuentes

- [Tauri 2: configurar frontend](https://v2.tauri.app/start/frontend/)
- [Tauri 2: Vite](https://v2.tauri.app/start/frontend/vite/)
- [Tauri 2: configuracion de ventanas](https://v2.tauri.app/reference/config/)
- [Tauri 2: instaladores Windows](https://v2.tauri.app/distribute/windows-installer/)
- [Tauri 2: builds con GitHub Actions](https://v2.tauri.app/distribute/pipelines/github/)
- [Tauri 2: plugin de dialogos](https://v2.tauri.app/plugin/dialog/)
- [Asignacion docente](../assignment.md)
