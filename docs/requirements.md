# FRD - Requisitos funcionales de Turin

**Tipo:** Requirements / FRD
**Estado:** alineado con la asignacion docente; criterios de implementacion por aprobar
**Fecha:** 2026-11-07
**Fuente primaria:** [Asignacion y rubrica](assignment.md)

## Contexto

Proyecto final de Theory of Computation: **Interactive Multi-Interface Turing
Machine Simulator**. Se requiere tanto una interfaz **web** como una
interfaz **ASCII de terminal**, ambas conectadas al mismo motor.

**Usuarios:** estudiantes y profesor.
**Resultado esperado:** cargar una maquina desde JSON, probar una cadena y
observar sus transiciones, cinta y estados en web y terminal. Construir
maquinas desde un editor grafico y habilitar multicinta son extensiones
propuestas por el equipo, **no requisitos de la profesora**.

## Modelo formal exigido

- Maquina determinista de **una cinta** y siete componentes
  `M = (Q, Σ, Γ, δ, q0, qaccept, qreject)`.
- Una transicion sigue `δ(qi, σ) = (qj, σ', D)` con `D ∈ {L, R, S}`.
- La cinta debe expandirse logicamente tanto a izquierda como a derecha.
- Estados inicial, aceptacion y rechazo son explicitos.
- El archivo JSON representa los componentes y las transiciones de la maquina.
- Los simbolos de entrada se validan contra `Σ` antes de ejecutar.
- Una transicion indefinida no debe causar un crash. Su tratamiento en pantalla
  se documentara explicitamente y no equivaldra a aceptacion.
- Agotar `Nmax` significa **limite alcanzado**, no rechazo matematico.

**Nota:** Multicinta no aparece como requisito docente. Se conserva como
extension del equipo en [ADR-0003](adr/0003-multicinta.md), despues de cubrir
la rubrica de una cinta y las dos interfaces.

## Requisitos funcionales

| ID | Origen | Comportamiento |
|---|---|---|
| FRD-01 | Docente | Representar la 7-tupla y ejecutar transiciones con movimientos L/R/S |
| FRD-02 | Docente | Cargar definiciones de maquinas desde un JSON, con alfabetos, estados y reglas |
| FRD-03 | Docente | Validar la cadena de entrada contra el alfabeto Σ |
| FRD-04 | Docente | Tratar transiciones indefinidas sin bloquear ni cerrar la aplicacion |
| FRD-05 | Docente | Expandir la cinta logicamente a izquierda y derecha al mover el cabezal |
| FRD-06 | Docente | Mostrar en web cinta desplazable, simbolos, cabezal y estado actual |
| FRD-07 | Docente | Controles web: Play, Pause, Step, Reset y velocidad de ejecucion |
| FRD-08 | Docente | Panel de traza con contador, secuencia de estados y transicion aplicada |
| FRD-09 | Docente | Visualizacion ASCII en terminal con cinta, `^`, indice, paso y estado |
| FRD-10 | Docente | Ejecutar en terminal en modo paso a paso y continuo |
| FRD-11 | Docente | Configurar `Nmax` y detener la ejecucion al alcanzar el limite |
| FRD-12 | Docente | Incluir `presets.json`: incremento binario, multiplicacion y Busy Beaver (ver ambiguedad) |
| FRD-13 | Docente | Distinguir estados de aceptacion/rechazo y registrar trazas completas |
| FRD-14 | Equipo | Crear y editar visualmente estados y transiciones; no exigido por la rubrica |
| FRD-15 | Equipo | Configurar varias cintas y transiciones con tuplas de lecturas/escrituras/movimientos |
| FRD-16 | Equipo | Abrir el mismo frontend React en navegador y en aplicacion desktop Tauri 2 |
| FRD-17 | Equipo | Cambiar libremente el tamano de la ventana desktop sin deformar monitores CRT ni ocultar controles esenciales |
| FRD-18 | Equipo | Abrir y exportar JSON mediante mecanismo adecuado a cada plataforma, sin acoplar el motor a Tauri |

**Orden de prioridad:** FRD-01 a FRD-13 son el minimo para cubrir la
asignacion. FRD-14 a FRD-18 son extensiones del equipo, pendientes de
implementacion y pruebas. Desktop no sustituye la UI web ni la CLI.
Una forma manual de editar JSON cumple mejor la configuracion requerida que
un grafo visual sin las dos interfaces solicitadas.

## Criterios de aceptacion

| ID | Dado | Cuando | Entonces |
|---|---|---|---|
| CA-01 | JSON valido con 7-tupla | Cargar maquina | Quedan identificados estados, alfabetos y transiciones |
| CA-02 | Entrada con simbolo fuera de Σ | Ejecutar | Se indica entrada invalida antes de dar pasos |
| CA-03 | Regla `(q0, 1) -> (q1, 0, S)` | Pulsar Step | Escribe 0, conserva indice y pasa a q1 |
| CA-04 | Regla que mueve a indice negativo | Pulsar Step | Se visualiza el espacio en blanco a la izquierda sin error |
| CA-05 | Maquina en ejecucion web | Pausar y cambiar velocidad | Se detiene sin perder configuracion y usa el ritmo seleccionado |
| CA-06 | Maquina en ejecucion | Inspeccionar traza | Paso, estado y regla aplicada coinciden con el motor |
| CA-07 | Maquina cargada en terminal | Paso o ejecucion continua | Muestra representacion ASCII correcta en ambos modos |
| CA-08 | Transicion a qaccept o qreject | Ejecutar | Se detiene con resultado explicito |
| CA-09 | Estado sin regla aplicable | Ejecutar | Se detiene sin crash ni falsa aceptacion |
| CA-10 | Maquina que no se detiene | Ejecutar con `Nmax` | Termina por limite e informa que no es rechazo |
| CA-11 | `presets.json` con tres ejemplos | Ejecutar casos preparados | Resultados y trazas son reproducibles |
| CA-12 | Maquina con pasos ejecutados | Reset | Cinta, cabezal, estado y contador vuelven al inicio |
| CA-13 (equipo) | UI Tauri con cualquier tema | Redimensionar ventana | Los marcos se mantienen sin distorsion y el contenido sigue accesible |
| CA-14 (equipo) | Misma maquina/input/Nmax | Ejecutar en web, desktop y CLI | Coinciden las transiciones, trazas y resultado |
| CA-15 (equipo) | Maquina cargada y modificada | Exportar/importar JSON en web o Tauri | Se conserva definicion valida; la app funciona offline sin un servidor |

**Requisitos de calidad y operacion:** [NFR](non-functional-requirements.md).

## Fuera de alcance

No determinismo, editor de PDA/DFA/NFA como modos adicionales, colaboracion,
login, base de datos o despliegue obligatorio. Multicinta y editor visual
de nodos quedan fuera del **alcance docente obligatorio**, no del producto
futuro deseado por el equipo.

## Pendientes de aprobacion

- [x] Leer los requisitos y la rubrica docentes.
- [ ] Confirmar fecha de entrega y convencion de entrada/salida de multiplicacion.
- [ ] Confirmar la tercera configuracion Busy Beaver (rubrica vs cuerpo).
- [ ] Decidir si el editor visual entra en la primera entrega.
- [ ] Decidir cuando implementar multicinta como extension.
- [ ] Revisar los criterios de aceptacion con el equipo.

**Aprobacion:** pendientes criterios de implementacion. La direccion
Tauri 2 se aprobo en [ADR-0004](adr/0004-tauri-desktop.md). Los FRD con origen Docente estan
basados en el documento [asignado](assignment.md); las extensiones no.

## Fuentes

- [Asignacion oficial y rubrica](assignment.md), revisada el 2026-11-07.
- Extensiones propuestas por el equipo (2026-11-07).
- [Plan de trabajo](plan.md).
