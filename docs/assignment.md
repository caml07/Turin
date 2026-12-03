# Fuente de verdad - Proyecto final de Theory of Computation

**Tipo:** Requirements / referencia de la asignacion
**Estado:** lectura del documento docente (sin cambios al original)
**Fecha de consulta:** 2026-11-07; revisado el 2026-12-01 (incluyendo ecuaciones OMML del DOCX)
**Origen local:** `/home/caml/Documents/ACADEMICS/3_Junior_Year/FALL_2026/COT3205_Theory_of_Computation/PROJECTS/FINAL_PROJECT/TheoryFinalProject-Fall2026.docx`

## Titulo del documento

**Interactive Multi-Interface Turing Machine Simulator**.

**Aclaracion:** *multi-interface* en el documento significa **interfaz web/GUI
mas ejecucion ASCII en terminal**. No se exige una maquina **multicinta**.

## Requisitos expresos de la profesora

1. **Modelo formal:** maquina de Turing de 7-tupla
   `M = (Q, Σ, Γ, δ, q0, qaccept, qreject)`.
   Las transiciones siguen `δ(qi, σ) = (qj, σ', D)`, con `D ∈ {L,R,S}`.
2. **Definiciones JSON:** cargar estados, alfabeto de entrada, alfabeto de cinta,
   estado inicial, estados finales y transiciones desde un archivo JSON.
3. **Validacion:** revisar entradas contra `Σ`, detenerse con seguridad si
   falta una transicion y expandir la cinta hacia izquierda y derecha.
4. **Interfaz web/GUI:** cinta desplazable logicamente infinita con simbolos,
   cabezal y estado visibles; controles **Play, Pause, Step, Reset y Speed**.
5. **Traza:** mostrar numero de paso, secuencia de estados y transicion aplicada
   en tiempo real.
6. **Interfaz ASCII/CLI:** imprimir cinta, puntero `^`, indice de cabezal,
   estado y numero de paso; soportar modo **paso a paso** y **ejecucion continua**.
7. **Seguridad:** limite configurable de pasos `Nmax` contra simulaciones sin fin.
8. **Presets:** el texto menciona incremento binario `f(x) = x + 1` y
   multiplicacion de enteros. La **rubrica tambien menciona Busy Beaver** y
   exige tres presets correctos. Por seguridad, contemplar los tres.
9. **Entregables:** codigo fuente modular, `presets.json` y `README.md` con
   instalacion/ejecucion, arquitectura y sintaxis de transiciones personalizadas.

## Rubrica: 100 puntos

| Criterio | Puntos | Implicacion |
|---|---:|---|
| Modelo formal y motor de ejecucion | 30 | Semantica 7-tupla, transiciones, movimientos L/R/S, expansion bilateral |
| UI y representacion visual | 25 | **Ambas** interfaces: web y CLI, con controles y cabezales correctos |
| Configuracion, validacion y seguridad | 20 | JSON (o YAML), validacion contra Σ, `Nmax`, estados sin regla |
| Presets y verificacion | 15 | Tres ejemplos correctos y trazas completas |
| Estructura y documentacion | 10 | Modularidad y README reproducible |
| **Total** | **100** | |

## Dudas sobre el documento

- El bloque de presets en el cuerpo nombra **dos** ejemplos; la rubrica habla
  de **tres** y nombra **Busy Beaver**. Tomar los tres como referencia hasta
  confirmarlo con la profesora.
- La rubrica nombra literalmente `w#w` en la lista de tres presets, mientras el cuerpo pide `Integer Multiplication TM`. No son necesariamente el mismo problema formal: `w#w` puede denotar un lenguaje de copia. Se conserva la multiplicacion unaria del cuerpo y se requiere aclaracion docente antes de afirmar equivalencia o añadir otro preset.
- El formato de entrada/salida para la maquina de multiplicacion no esta definido
  explicitamente; documentar una convencion y verificarla con la docente.
- La rubrica permite JSON/YAML, mientras los requisitos expresos piden **JSON**.
  JSON es suficiente para cumplir el formato de definiciones.
- No se especifica plazo de entrega ni si un editor de nodos es obligatorio.
- La guia no solicita multicinta; es una extension deseada por el equipo.

## Relacion con el repositorio

- [FRD: lo que debe hacer el programa](requirements.md)
- [NFR: criterios de calidad](non-functional-requirements.md)
- [Plan de trabajo](plan.md)
- [ADR-0003: opcion multicinta diferida](adr/0003-multicinta.md)

**Fuente:** archivo DOCX docente inspeccionado localmente el 2026-11-07.
Este resumen no sustituye al documento original.
