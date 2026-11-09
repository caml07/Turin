# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite son la direccion preferida para el visor web, expresada por el
equipo. No estan instalados. La interfaz ASCII/CLI es una entrega obligatoria;
el runtime compartido con el motor aun se decide (Node.js es candidato).

El build web puede publicarse como archivos estaticos; eso no elimina la
obligacion de entregar la CLI.

## Users

Estudiantes de Theory of Computation que construyen, prueban y explican
maquinas de Turing; la profesora evaluara el proyecto final.

## Product Purpose

Turin permite cargar definiciones JSON, ejecutar una maquina de Turing,
observar la cinta, el cabezal, el estado y la traza paso a paso, tanto en
navegador como en terminal ASCII.

La entrega se evalua segun la asignacion resumida en
[docs/assignment.md](docs/assignment.md). El editor grafico de estados y
multicinta son ideas del equipo, no puntos exigidos por el documento docente.

## Operating Context

- Demostracion y evaluacion en clase.
- Presets requeridos: incremento binario y multiplicacion de enteros; la
  rubrica tambien pide Busy Beaver.
- Controles web: Play, Pause, Step, Reset y velocidad.
- Ejecucion ASCII/CLI: paso a paso y continua.
- Motor formal de una cinta como primer alcance obligatorio.

## Brand Commitments

El equipo quiere un visor web con personalidad de terminal historica/TUI,
pero con graficos y controles web modernos e intuitivos. La identidad debe
poder cambiar entre paletas bicromaticas elegibles. El primer sketch
de la interfaz fue compartido y se registro en
[docs/design-sketch-01.md](docs/design-sketch-01.md): marco de monitor,
panel izquierdo MODE, grafo de automata al centro, panel derecho por
definir y terminal inferior. Se confirmo el grafo protagonista con la
cinta siempre visible debajo, y MODE alternando RUN/EDIT sin cambiar
la composicion. Los gestos del editor tomaran como referencia
[Finite State Machine Designer](https://madebyevan.com/fsm/) de Evan Wallace.
La paleta predeterminada sera **Phosphor**, con **Amber, Ice y Paper** como
alternativas. Cada tema tendra su **propia carcasa fotografica de hardware
real**: IBM 5151 (Phosphor), Wyse 120 (Amber), iMac G3 Blueberry (Ice)
y Atari SM124 (Paper). El equipo aprobo que la ventana de pantalla
conserve una proporcion **4:3**, sin ensanchar artificialmente la foto
ni convertirla en un bezel panoramico. Las cuatro fotografias originales
estan en [assets/frames/photographic](assets/frames/photographic/README.md).
Los antiguos SVG panoramicos quedan como exploracion historica, **no**
como direccion visual aprobada. Los detalles del recorte fotografico y
el comportamiento responsive siguen **abiertos**.

La sidebar izquierda tendra **MODE** (RUN/EDIT) y **MACHINE** (Load JSON,
Presets); el panel derecho sera un inspector contextual de nodos y reglas
en EDIT. Las propiedades sencillas validas se aplican directamente; las
transiciones se validan antes de pasar al motor.

Entre la cinta y Event Terminal se ubicara una barra compacta de ejecucion
con Play/Pause/Step/Reset, Speed y Nmax. Event Terminal mostrara trazas,
errores de validacion y resultados. Ambos conservaran una estetica TUI
monoespaciada y bicromatica, con controles web visibles y accesibles.

La cadena de entrada se editara en un campo **INPUT** de aspecto terminal,
inmediatamente encima de la cinta. No podra cambiarse durante una
ejecucion activa; Reset restaurara el estado inicial usando la cadena
configurada. Los simbolos se validaran contra el alfabeto de entrada.

No hay logotipo ni fuente final aprobados. La identidad TUI/CRT, las
paletas y su aplicacion al marco exterior ya se acordaron; el sistema
visual completo sigue en planificacion.

## Evidence on Hand

- [Asignacion docente](docs/assignment.md)
- [FRD](docs/requirements.md), [NFR](docs/non-functional-requirements.md)
- [Investigacion visual](docs/design-research.md)
- [Sketch de interfaz y previews exploratorios](docs/design-sketch-01.md)
- [Referencias fotograficas y licencia de los cuatro monitores](assets/frames/photographic/README.md)
- [Exploraciones SVG anteriores (no aprobadas)](assets/frames/README.md)

## Product Principles

1. La fidelidad del motor y la claridad de cada paso tienen prioridad.
2. Una estetica historica nunca debe ocultar funciones o errores.
3. La web y la CLI deben compartir las mismas reglas, no simularlas dos veces.
4. Comenzar por lo exigido en la rubrica; ampliar funciones solo si no
   compromete la entrega.
