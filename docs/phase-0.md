# Fase 0 - Preparacion del repositorio

**Tipo:** Reference (registro de estado)
**Fecha:** 2026-11-07
**Estado:** completada; sin commit

## Objetivo

Preparar una base local y documentar el alcance antes de elegir dependencias
o crear la aplicacion.

## Acciones verificadas

- Se selecciono `/home/caml/Projects/Turin`, inicialmente vacio.
- `git init -b main` inicializo correctamente el repositorio.
- Se creo `.gitignore` para dependencias, builds, secretos y archivos locales.
- Se agregaron README y el primer borrador de `docs/plan.md`.
- Esta iteracion divide el borrador en FRD, ADR y plan por fases.

## Evidencia observada

| Comprobacion                                                             | Resultado                                          |
| ------------------------------------------------------------------------ | -------------------------------------------------- |
| `git rev-parse --is-inside-work-tree`                                    | `true`                                             |
| `git status --short --branch`                                            | `No commits yet on main`; archivos sin seguimiento |
| `git check-ignore -v node_modules/example.js .env.local dist/example.js` | Coinciden reglas de exclusion                      |
| `git check-ignore -v .env.example`                                       | Excepcion `!.env.example` presente                 |

## No realizado

No se instalaron paquetes, no existe aplicacion ejecutable, no se corrieron
pruebas del simulador, no se creo un repositorio remoto ni se hizo un commit.

## Siguiente fase

Revisar [FRD](requirements.md) y [ADRs](adr/0001-web-react.md) contra
las instrucciones del profesor y cerrar las decisiones pendientes.
