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

## Tratamiento visual tentativo del preview

- Probar primericamente **phosphor green** sobre un fondo oscuro.
- Aplicar el borde grueso y las esquinas redondeadas a la **carcasa**,
  no recortar ni deformar el texto o grafo de la aplicacion.
- Paneles rectangulares separados, divisores limpios, tipografia
  monoespaciada y foco visual en el canvas central.
- Grafo con nodos circulares y conexiones curvas, con flechas
  geometricas modernas, sin fingir que el editor ya funciona.
- Las paletas Amber/Ice/Paper de [design-research](design-research.md)
  siguen siendo candidatas; ninguna se ha aprobado como default.
- Evitar scanlines, glow fuerte, brillo de fondo y distorsion que dificulten
  leer la cinta o distinguir transiciones.

## Lo que aun NO se decide

- Contenido de MODE, panel derecho y Event Terminal.
- Si canvas de automata y cinta se muestran al mismo tiempo.
- Donde ubicar Play/Pause/Step/Reset/Speed y selector de JSON.
- Si cambiar tema modifica tambien la carcasa del monitor.
- Tamaño final del marco y su presencia en pantallas pequenas.
- Gestos finales del editor (mover, crear enlace, editar propiedades).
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
