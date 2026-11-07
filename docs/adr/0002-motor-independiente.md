# ADR-0002 - Motor independiente de la interfaz

**Estado:** propuesto
**Fecha:** 2026-11-07

## Contexto

La profesora exige **dos interfaces** (web y ASCII en terminal) con trazas
consistentes. Si la logica queda dentro de React no puede reutilizarse
facilmente en la CLI. Multicinta es una extension opcional, no una necesidad
para cumplir la asignacion.

## Alternativas

| Opcion                                          | Ventajas                        | Costes                           |
| ----------------------------------------------- | ------------------------------- | -------------------------------- |
| Ejecutar las reglas directamente en componentes | Menos archivos iniciales        | Dificil de probar y reutilizar   |
| Motor JavaScript independiente de ambas interfaces | Una sola semantica, tests directos y CLI sin navegador | Exige contratos de datos claros |

## Decision propuesta

Usar un modulo `core` que reciba una definicion de maquina y un estado de
ejecucion y devuelva el siguiente estado y un evento de traza,
**sin manipular DOM, terminal ni React**. La CLI y la web consumen ese core
y formatean sus propias vistas.

Contrato conceptual, todavia NO implementado:

```text
Machine: Q, Sigma, Gamma, delta, q0, qAccept, qReject, blank
Transition: from, read, to, write, move (L/R/S)
Runtime: tape, head, state, stepCount, status
StepResult: runtime, appliedTransition, traceEntry
```

JSON produce la **definicion** de la maquina; el motor mantiene separado el
**estado de ejecucion**. Se implementa la 7-tupla de **una cinta** primero.
No se impondran arrays multicinta al formato JSON obligatorio.
La posible extension a k cintas se estudia en [ADR-0003](0003-multicinta.md).

## Consecuencias

- Se prueban transiciones, trazas y detenciones sin web ni terminal.
- Un ejemplo JSON debe dar la misma traza en ambas interfaces.
- El editor grafico, si se construye, no cambia el contrato del motor.
- Se evitara acoplar el core a paquetes de React o a funciones del navegador.

## Sustituye o es sustituido por

Ninguno.

## Fuentes revisadas (2026-11-07)

- https://react.dev/learn/managing-state (evitar estado duplicado en React)
- [Asignacion docente](../assignment.md) (dos interfaces requeridas)
- [FRD del proyecto](../requirements.md)
