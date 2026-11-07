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
definir y terminal inferior. La seleccion exacta de paleta, funciones
de los paneles y detalles visuales siguen **abiertos**.

No hay logotipo, font ni diseño visual aprobados.

## Evidence on Hand

- [Asignacion docente](docs/assignment.md)
- [FRD](docs/requirements.md), [NFR](docs/non-functional-requirements.md)
- [Investigacion visual](docs/design-research.md)
- [Sketch de interfaz y previews exploratorios](docs/design-sketch-01.md)

## Product Principles

1. La fidelidad del motor y la claridad de cada paso tienen prioridad.
2. Una estetica historica nunca debe ocultar funciones o errores.
3. La web y la CLI deben compartir las mismas reglas, no simularlas dos veces.
4. Comenzar por lo exigido en la rubrica; ampliar funciones solo si no
   compromete la entrega.
