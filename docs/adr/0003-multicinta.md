# ADR-0003 - Un motor configurable para maquinas multicinta

**Estado:** diferido (extension del equipo, NO incluida en la rubrica)
**Fecha:** 2026-11-07

## Contexto

El equipo quiere crear maquinas con una cinta **y con varias cintas**. Cada
cinta tiene su cabezal independiente, pero el estado es global.
La guia docente se titula **Multi-Interface**, y exige interfaz web + terminal:
no pide multicinta. La rubrica valora el simulador clasico de una cinta,
los presets y ambas interfaces. Implementar multicinta primero pone en riesgo
esos requisitos evaluados.

## Alternativas

| Opcion | Ventajas | Costes |
|---|---|---|
| Construir primero el motor evaluado de una cinta y extenderlo despues | Cubre la rubrica y permite pruebas del modelo formal antes de ampliar | Necesita una adaptacion futura, con pruebas de regresion |
| Motor parametrizado por k cintas desde el inicio | Contrato unico desde el primer dia | Mas complejidad en JSON, CLI, trazas y presets que hoy no pide la profesora |
| Simular multicinta codificando todo en una sola cinta | Fundamentado teoricamente | Mucho trabajo extra sin beneficio para el editor educativo |

## Decision propuesta

**Diferir multicinta** hasta completar el motor de una cinta, CLI, web,
presets y documentacion obligatorios. Si queda tiempo, ampliar el mismo
core a `tapeCount = k` para k >= 1, sin crear otro simulador.

Diseno conceptual **para esa futura fase** (no contrato del MVP):

- El usuario define el numero de cintas de una maquina.
- La cadena inicial se carga en la cinta 1; las cintas 2..k empiezan en blanco.
- Cada cinta tiene sus propias celdas y posicion de cabezal.
- Existe un unico estado global.
- Cada transicion tiene `read[k]`, `write[k]` y `move[k]`.
- La clave para detectar transiciones ambiguas es `(estado, tupla read[k])`.
- Un paso lee simultaneamente las k cintas, ejecuta **una transicion** y
  actualiza todos los resultados de ese paso juntos.
- El caso de una cinta no utiliza un segundo algoritmo.
- Cada cinta se representara sin reservar un arreglo infinito:
  se guardan solo celdas escritas/no blancas y la posicion de cada cabezal.

Ejemplo conceptual, **sin fijar aun el contrato definitivo**:

```text
k = 2
Estado actual: q0
Leido: [a, blanco]
Transicion: q0 + [a, blanco] -> q1 + [a, a] + [R, R]

Resultado: estado q1; cada cinta escribe a y cada cabezal avanza 1.
```

## Consecuencias

- El editor de transiciones requiere k entradas de lectura, escritura y
  movimiento. Para un diagrama, los detalles pueden aparecer en un panel
  lateral, sin intentar meter todas las tuplas en una flecha.
- La visualizacion mostrara k filas de cinta y destacara sus cabezales.
- La extension se verificara al menos con k = 2, tras pasar todas las
  pruebas de regresion de una cinta.
- Cambiar k sobre una definicion existente requiere adaptar o invalidar
  sus reglas; se definira antes de construir el editor.
- No se promete esta funcionalidad en la entrega evaluada.

## Pendientes que debe decidir el equipo/profesor

- [ ] Cintas infinitas a ambos lados o con extremo izquierdo delimitado.
- [x] La maquina docente exige S (no mover), ademas de L/R.
- [ ] Limite practico de cintas visibles en la interfaz.
- [ ] Convencion para rechazo y detencion por ausencia de transicion.

## Sustituye o es sustituido por

No sustituye ADR-0002: lo complementa.

## Fuentes

- Material de Theory of Computation, UC Davis (consultado 2026-11-07):
  https://www.cs.ucdavis.edu/~doty/ecs120slides/06a_TuringMachineComputation-deck.html
- [Asignacion docente y rubrica](../assignment.md), que no menciona multicinta
- [FRD](../requirements.md) y [ADR-0002](0002-motor-independiente.md)
