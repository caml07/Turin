# ADR-0001 - Aplicacion web local con React

**Estado:** propuesto
**Fecha:** 2026-11-07

## Contexto

La asignacion exige **dos interfaces** (web y ASCII/CLI) y un motor
programatico reutilizable. El equipo prefiere React para el visor web, pero
tambien debe existir una herramienta de terminal que funcione sin React.

## Alternativas

| Opcion                    | Ventajas                                        | Costes                                              |
| ------------------------- | ----------------------------------------------- | --------------------------------------------------- |
| HTML/CSS/JS sin framework | Muy pocas dependencias                          | Gestion manual de UI de grafos                      |
| React + Vite              | Componentes y estado de interfaz simples        | Build y dependencias                                |
| React + Vite + React Flow | Nodos, conexiones, arrastre y zoom incorporados | Dependencia adicional y adaptacion al modelo Turing |

## Decision propuesta

**React + Vite** es la direccion preferida para el visor web.
Una **CLI JavaScript en Node.js** seria una opcion natural para consumir el
mismo core sin React. Es una recomendacion de stack, no una instalacion hecha.
No se agregara backend. **React Flow sigue en evaluacion** como extension:
la profesora no exige un editor grafico de estados.

No se fijan versiones ni se crea `package.json` en esta fase.
JavaScript vs TypeScript aun no se ha decidido.

## Consecuencias

- Componentes separados para editor, cinta y controles.
- La CLI representa cinta, cabezal, estado y traza en ASCII usando el mismo
  motor que la web.
- Se requerira Node para desarrollo; no para que el usuario ejecute la build.
- La CLI requiere el runtime Node cuando se adopte esta alternativa; debe
  quedar documentado en el README.
- Si el grafo consume demasiado tiempo, se puede simplificar el editor
  sin descartar el motor de simulacion.

## Sustituye o es sustituido por

Ninguno. [ADR-0004](0004-tauri-desktop.md) complementa esta decision:
el frontend React + Vite se reutilizara tambien en el ejecutable
Tauri 2, pero la version web sigue siendo independiente y obligatoria.

## Fuentes revisadas (2026-11-07)

- https://vite.dev/guide/ (plantilla oficial React y requisitos de Node)
- https://reactflow.dev/ (grafo interactivo y licencia)
- https://reactflow.dev/learn (integracion de `@xyflow/react`)
- [Asignacion y rubrica](../assignment.md) (web + ASCII)
