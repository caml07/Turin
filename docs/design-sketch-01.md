# Turin - Sketch 01: monitor / workbench retro-TUI

**Tipo:** Reference / brief visual provisional
**Fecha:** 2026-11-07
**Estado:** exploracion, NO aprobado como diseno final
**Origen:** sketch de baja fidelidad enviado por el equipo y explicaciones en la conversacion
**Sketch adjunto:** [foto orientada](references/user-sketch-landscape.jpg)
([archivo original](references/user-sketch-01.jpg))
**Mockup fiel a la distribucion:** [PNG](previews/turin-layout-v0.png) y
[SVG editable como vector](previews/turin-layout-v0.svg)
**Exploracion estetica generada:** [concept v0](previews/turin-exploration-v0.png)

## Lo expresado por el equipo

1. La pagina web debe **parecer el interior de un monitor de computadora antiguo**,
   con bordes visibles de pantalla o carcasa tipo CRT.
2. Debe sentirse como una **TUI moderna**, no como una terminal real que
   dependa exclusivamente de comandos.
3. Usar una paleta **bicromatica seleccionable** (selector de tema).
4. La interfaz debe estar **muy separada en regiones** y seguir siendo
   una web funcional con los graficos y controles que pide la asignacion.
5. El editor opcional de automatas se inspira en
   [Finite State Machine Designer](https://madebyevan.com/fsm/):
   crear estados, arrastrarlos, conectarlos, identificarlos como iniciales
   o finales y borrarlos. Las reglas de una maquina de Turing necesitan
   ademas lectura, escritura y movimiento L/R/S.
6. El equipo **aun no ha explicado que ira en cada zona**: no definir
   menus, inspector o controles de manera definitiva hasta recibirlo.

## Lectura literal del sketch en orientacion horizontal

```text
        monitor / cambiar tema  [carcasa o borde visible]
   +---------------------------------------------------------+
   | +------------+-------------------------+--------------+ |
   | |            |                         |              | |
   | | MODE       |      DIAGRAMA DE        |  PANEL       | |
   | |            |      AUTOMATA           |  DERECHO     | |
   | |            |                         |  POR DEFINIR | |
   | +------------+-------------------------+--------------+ |
   | |              EVENT TERMINAL / OUTPUT                | |
   | +----------------------------------------------------+ |
   +---------------------------------------------------------+
```

Los anchos son orientativos; el sketch no establece medidas, breakpoints,
navegacion definitiva ni lista de componentes.

## Regiones identificadas

| Region | Observado en el sketch | Estado |
|---|---|---|
| Marco exterior | Monitor antiguo con esquinas redondeadas, limite de pantalla visible | Preferencia expresada |
| Exterior/superior | Texto «Monitor (change theme)» | Se espera alguna forma de cambiar paleta; posicion final pendiente |
| Izquierda | Area rotulada «Mode» | Funcion y controles por definir |
| Centro | Grafo de automata de estados y flechas | Area protagonista del sketch |
| Derecha | Area rotulada «Something else» | Contenido deliberadamente sin definir |
| Inferior | Area «Event terminal» | Espacio inferior continuo; comportamiento exacto por definir |

**Nota:** mostrar la terminal inferior de la web **no reemplaza** la interfaz
ASCII de terminal que exige la profesora. Son superficies diferentes.

**Interacciones del editor:** [Gestos y creditos de referencia](editor-interactions.md).

## Decision confirmada - composicion central (2026-11-09)

El equipo eligio la opcion **A: grafo protagonista + cinta visible**.
En el workbench, el grafo de estados ocupa la mayor parte del area central;
la cinta de Turing permanece visible en una franja inmediatamente debajo
del grafo y antes del Event Terminal. Ambos se consultan simultaneamente,
sin tener que cambiar de pantalla para ver como una transicion afecta la cinta.

Esta decision confirma la jerarquia de regiones, **no** el tamano exacto,
los controles, el comportamiento de edicion ni la composicion responsive.
El preview `turin-layout-v0` es anterior a esta decision: todavia no muestra
la franja de cinta y no debe considerarse la version final del layout.

## Decision confirmada - modos del grafo (2026-11-09)

El panel izquierdo MODE permitira alternar entre **RUN** y **EDIT**, sin
ocultar el grafo ni la cinta. RUN sirve para ejecutar e inspeccionar la
maquina sin editarla; EDIT habilita las interacciones del editor grafico.
Los gestos del editor tomaran como referencia directa el trabajo de Evan
Wallace en [Finite State Machine Designer](https://madebyevan.com/fsm/).

Los detalles de inicial/rechazo, la forma de editar reglas de Turing y la
funcion del panel derecho siguen pendientes de definir. Ver
[editor-interactions.md](editor-interactions.md) para distinguir interacciones
aprobadas de adaptaciones propuestas.

## Decision confirmada - sidebar izquierda MACHINE (2026-11-09)

Debajo del selector **MODE: RUN / EDIT**, la sidebar izquierda mostrara una
seccion **MACHINE** con **Load JSON** y **Presets**. Permitira elegir una
maquina preconfigurada o importar su definicion sin abandonar el workbench.
La derecha sigue reservada al inspector contextual de estados y transiciones.

Este acuerdo define la ubicacion y la funcion de estos controles, pero
todavia no su forma exacta, el comportamiento al cambiar de maquina con
una simulacion activa, ni la experiencia de errores de carga. Los JSON de
presets son parte del plan de implementacion: aun no existen en este repo.

## Decision confirmada - controles y terminal (2026-11-09)

Entre la cinta y **Event Terminal** habra una barra de ejecucion compacta
con **Play, Pause, Step, Reset, Speed** y **Nmax**. Se mantiene visible
durante el trabajo con el grafo, sin ocupar la sidebar de propiedades.

**Event Terminal** se dedicara a traza paso a paso, mensajes de validacion,
errores y resultados de parada, sin sustituir la CLI ASCII que exige la
asignacion.

La condicion visual aprobada es que ambos elementos mantengan una estetica
**TUI contemporanea**: tipografia monoespaciada legible, etiquetas claras,
controles rectangulares compactos, separadores de terminal y feedback de
estado con texto. La carcasa CRT y la paleta bicromatica continuan como
direccion visual; no se sacrificara legibilidad por efectos decorativos.

Siguen por definir los atajos, la disposicion exacta de los controles,
la reaccion de cada boton segun el estado de ejecucion y el formato de
las entradas del Event Terminal.

## Decision confirmada - cadena de entrada (2026-11-09)

El campo **INPUT** estara inmediatamente encima de la cinta y mantendra
la presentacion de una entrada de terminal compacta (por ejemplo,
`INPUT > 1011_`). Permitira definir la cadena inicial con la que
se ejecuta la maquina seleccionada.

Al iniciar la ejecucion, el campo quedara bloqueado para evitar cambios
accidentales sobre la cinta activa. **Reset** devolvera la maquina a
su configuracion inicial utilizando la cadena de entrada configurada.
La validacion de simbolos usara el alfabeto de entrada Sigma del JSON
cargado y mostrara cualquier error de manera explicita.

Queda pendiente decidir si el campo se desbloquea tambien al pausar,
siempre exigiendo reiniciar antes de usar una entrada diferente.

## Decision confirmada - temas y carcasa CRT (2026-11-09)

**Phosphor** sera la paleta predeterminada; **Amber, Ice y Paper** seran
alternativas. Cambiar la paleta modificara tanto la tinta/fondo de la
interfaz como el color del **marco exterior del monitor**.

Se buscaron y guardaron tres ilustraciones de monitor como referencias
externas con licencias documentadas, y se prepararon cuatro marcos SVG
originales, panoramicos y con centro transparente, para superponer al
contenido interactivo. Detalles de assets:
[`assets/frames/`](../assets/frames/README.md).
Preview de las cuatro variantes (estatico, no app funcional):
[`turin-crt-themes-v1.png`](previews/turin-crt-themes-v1.png).

El usuario aprobo el cambio de color del marco, pero no las dimensiones
finales ni el comportamiento en pantallas pequenas.

## Decision posterior - cuatro monitores reales y pantalla 4:3 (2026-11-09)

El equipo **descarto los marcos ilustrados o redibujados como solucion
principal**. Quiere fotografias autenticas de monitores/terminales
historicos; en cada fotografia se preparara posteriormente una abertura
transparente para montar la interfaz de Turin en su pantalla.

La seleccion aprobada es:

| Tema | Hardware fotografico |
| --- | --- |
| Phosphor | IBM 5151, monitor CRT monocromo |
| Amber | Wyse 120, terminal CRT |
| Ice | Apple iMac G3 Blueberry, CRT all-in-one |
| Paper | Atari SM124, monitor monocromo |

El equipo **prefiere la proporcion 4:3** de las pantallas historicas a
una simulacion forzada 16:9. **No se estiraran las fotos** para llenar
el viewport: cada chasis conserva su geometria y escala; el simulador
se organizara dentro de la ventana visible.

En el destino desktop **Tauri 2**, la ventana externa si podra
redimensionarse libremente: **4:3 se refiere a la pantalla del monitor
fotografiado, no al aspect ratio obligatorio de la ventana nativa**.
En tamaños reducidos, la UI interna usara paneles colapsables,
scroll local y zoom del grafo en vez de escalar todo el texto.
Ver [ADR-0004](adr/0004-tauri-desktop.md).

Las fotografias reales, licencias y creditos estan documentados en
[assets/frames/photographic/](../assets/frames/photographic/README.md).
El contact sheet provisional se guarda en
[turin-real-monitors-contact-sheet.png](previews/turin-real-monitors-contact-sheet.png).
Los archivos SVG panoramicos y sus previews previos **no se borran**,
pero pasan a ser exploraciones anteriores, no los assets finales.

**Procesamiento realizado:** se generaron cuatro overlays PNG de las
fotografias reales, con fondo y pantalla transparentes, ademas de
mascaras SVG y geometria JSON para colocar la interfaz en cada abertura.
Ver [assets fotograficos](../assets/frames/photographic/README.md) y
[preview de recortes](previews/turin-real-frames-processed-v1.png).
La calidad final del recorte y la alineacion en navegadores aun requieren
revision sobre la futura UI real.

La seleccion se refino priorizando **frontalidad en vez de resolucion**:
Phosphor usa el IBM 5151 extraido de una foto de tres monitores; Amber
usa el Wyse 120, fotografiado directamente de frente. Ice mantiene el
iMac G3 frontal. Para Paper se guardo otra foto del Atari SM124 tomada
desde arriba, pero se conservo como fuente de produccion la anterior,
cuya pantalla se ve mas frontal. Todas las fuentes y alternativas se
guardaron en `assets/frames/photographic/originals/` sin borrar las
originales ni las exploraciones previas.

## Tratamiento visual tentativo del preview

- Probar primericamente **phosphor green** sobre un fondo oscuro.
- Aplicar el borde grueso y las esquinas redondeadas a la **carcasa**,
  no recortar ni deformar el texto o grafo de la aplicacion.
- Paneles rectangulares separados, divisores limpios, tipografia
  monoespaciada y foco visual en el canvas central.
- Grafo con nodos circulares y conexiones curvas, con flechas
  geometricas modernas, sin fingir que el editor ya funciona.
- Phosphor, Amber, Ice y Paper de [design-research](design-research.md)
  ya estan aprobadas; la predeterminada es Phosphor.
- Evitar scanlines, glow fuerte, brillo de fondo y distorsion que dificulten
  leer la cinta o distinguir transiciones.

## Lo que aun NO se decide

- Controles adicionales de MODE y formato final del Event Terminal.
- Affordances propias de Turing: editar lectura/escritura/movimiento, asignar
  estado inicial o rechazo y gestionar reglas incompletas.
- Atajos, estados habilitados/deshabilitados y disposicion interna de la
  barra Play/Pause/Step/Reset/Speed/Nmax, ya ubicada sobre Event Terminal.
- Comportamiento exacto al cambiar la entrada durante una pausa;
  INPUT ya se ubico encima de la cinta y Reset restaurara esa entrada.
- Formato y filtros de traza, mensajes de validacion y resultados del terminal.
- Como guardar o exportar el JSON de una maquina creada en EDIT.
- Estados de interfaz: READY/RUNNING/PAUSED/ACCEPT/REJECT/MISSING_RULE/LIMIT;
  reaccion al intentar cargar otra maquina mientras hay una ejecucion activa.
- Como cambiar la fotografia del chasis junto a la paleta sin
  interrumpir la simulacion.
- Recortes y mascaras de pantalla 4:3; composicion responsive en
  pantallas pequenas sin deformar el chasis.
- Detalles de feedback visual, bucles y edicion de propiedades de enlaces.
- Si el editor visual entra en el MVP evaluado o en fase opcional.

## Sobre el preview

- `turin-layout-v0.svg` y `turin-layout-v0.png`: **wireframe grafico
  fiel al sketch**, con paneles TBD, hechos como imagen estatica sin interacciones.
- `turin-exploration-v0.png`: **exploracion estetica con IA**,
  no una especificacion de producto. Sus textos, pantallas adicionales,
  etiquetas de funcionalidades, stack y metricas **no son decisiones
  confirmadas**. Usar solo como referencia de atmosfera y material.

## Siguiente paso

Esperar indicaciones del equipo para cada region. Despues, comparar
el sketch y los previews con [FRD](requirements.md) y [rubrica](assignment.md),
modificar el layout y recien entonces registrar decisiones visuales
aprobadas en `DESIGN.md`.

No implementar la UI ni instalar dependencias en esta fase.
