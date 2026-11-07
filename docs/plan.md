# Plan de trabajo - Turin

**Tipo:** Change / plan de implementacion
**Estado:** borrador alineado con rubrica docente
**Fecha:** 2026-11-07
**Fuente:** [Asignacion](assignment.md)
**Requisitos:** [FRD](requirements.md) y [NFR](non-functional-requirements.md)
**Decisiones:** [ADR-0001](adr/0001-web-react.md),
[ADR-0002](adr/0002-motor-independiente.md),
[ADR-0003](adr/0003-multicinta.md)

## Objetivo

Entregar el **simulador multi-interfaz** que pide la profesora: maquina de
Turing **de una cinta**, definiciones JSON, motor reutilizable, web y terminal
ASCII, ejecucion controlada, traza y tres presets comprobados.

**No confundir multi-interfaz con multicinta.** El editor de estados y las
maquinas con varias cintas son mejoras que queremos, pero no pueden desplazar
las tareas evaluadas (ver [ADR-0003](adr/0003-multicinta.md)).

## Orden de trabajo

`0 Base -> 1 Contrato -> 2 Motor -> 3 CLI -> 4 Web -> 5 Presets -> 6 QA`

Despues de aprobar esos hitos: `7 Editor visual -> 8 Multicinta` (opcionales).
Las pruebas del motor se ejecutan sin navegador ni terminal.

## Fase 0 - Repositorio [HECHA]

| ID | Tarea | Criterio |
|---|---|---|
| 0.1 | Inicializar Git en `main` | [Registro verificado](phase-0.md) |
| 0.2 | Preparar `.gitignore` y README | Presentes en raiz |
| 0.3 | Separar FRD, NFR, ADRs y plan | Documentos enlazados |

**Salida:** base sin paquetes instalados, sin commits automaticos.

## Fase 1 - Cerrar contrato y ejemplos [PENDIENTE]

| ID | Tarea | Verificacion |
|---|---|---|
| 1.1 | Revisar requisitos y pesos de la rubrica | [Resumen docente](assignment.md) consultado (hecho) |
| 1.2 | Definir forma exacta de `machine.json` y `presets.json` | 7-tupla, alfabetos, estados y transiciones representables |
| 1.3 | Precisar blank, alfabeto, movimientos L/R/S y parada | Un ejemplo manual de paso a paso sin ambiguedad |
| 1.4 | Confirmar multiplicacion (codificacion) y Busy Beaver | Tres casos esperados documentados |
| 1.5 | Elegir JS/TS, runtime CLI, build web y aprobacion ADR | Un contrato ejecutable, sin dependencias innecesarias |
| 1.6 | Confirmar fecha de entrega y reparto de tareas | Plan adaptado al tiempo real |

**Salida:** un formato JSON validado con casos de prueba, no codigo de UI.

## Fase 2 - Motor y carga JSON [PENDIENTE]

**Rubrica objetivo:** modelo/ejecucion (30) y configuracion/seguridad (20).

| ID | Tarea | Verificacion |
|---|---|---|
| 2.1 | Representar la 7-tupla, cinta dispersa y cabezal | La cinta permite indices negativos y positivos |
| 2.2 | Leer y validar archivo JSON, alfabetos, estados y reglas | Entrada fuera de Σ produce error claro |
| 2.3 | Implementar paso puro: leer, escribir, L/R/S, cambiar estado | Tests cubren bordes, S y escritura |
| 2.4 | Distinguir accept/reject/undefined/step-limit | Tests de cada caso sin bloqueos |
| 2.5 | Generar eventos de traza por paso | Indice, estado y transicion inspeccionables |
| 2.6 | Agregar ejecucion controlada por `Nmax` configurable | Bucle conocido termina por limite |

**Salida:** motor testeable sin interfaz.

## Fase 3 - Interfaz ASCII en terminal [PENDIENTE]

**Rubrica objetivo:** una de las **dos** interfaces exigidas (25 compartidos).

| ID | Tarea | Verificacion |
|---|---|---|
| 3.1 | Cargar una maquina JSON y una cadena desde CLI | Se ejecuta sin abrir navegador |
| 3.2 | Mostrar cinta ASCII, marcador `^`, indice, paso y estado | Se ve cada transicion claramente |
| 3.3 | Agregar modo `step` y modo `run` | Ambos usan el mismo core y respetan `Nmax` |
| 3.4 | Mostrar salida final y traza | Concuerda con los tests del motor |

**Salida:** segunda interfaz operativa, no mero log de consola del navegador.

## Fase 4 - Interfaz web interactiva [PENDIENTE]

**Rubrica objetivo:** visor web + controles + log (25 compartidos).

| ID | Tarea | Verificacion |
|---|---|---|
| 4.1 | Crear web React + Vite sobre core compartido | Se abre en navegador local |
| 4.2 | Renderizar cinta desplazable, cabezal, estado y simbolos | Movimiento visible a izquierda y derecha |
| 4.3 | Play, Pause, Step, Reset y selector de velocidad | Controles reproducibles, pausa no pierde estado |
| 4.4 | Mostrar panel de traza en tiempo real | Igual a la traza del motor y CLI |
| 4.5 | Cargar JSON y seleccionar preset | No se requiere editar codigo para ejecutar |

**Salida:** ambas interfaces cumplen el comportamiento docente.

## Fase 5 - Presets y validacion [PENDIENTE]

**Rubrica objetivo:** presets (15).

| ID | Tarea | Verificacion |
|---|---|---|
| 5.1 | `presets.json`: incremento binario | Caso x -> x+1 con traza y parada correctas |
| 5.2 | `presets.json`: multiplicacion de enteros | Ejemplo de codificacion de operandos documentado |
| 5.3 | `presets.json`: Busy Beaver | Se ejecuta hasta un estado final con traza |
| 5.4 | Verificar los tres en web, CLI y tests | Resultados coinciden |

**Nota:** el texto de la asignacion enumera dos presets; Busy Beaver se
menciona explicitamente en la rubrica. Mejor cubrir los tres y confirmar.

## Fase 6 - Calidad y entrega [PENDIENTE]

**Rubrica objetivo:** estructura/documentacion (10) y evidencia final (100).

| ID | Tarea | Verificacion |
|---|---|---|
| 6.1 | Tests de errores, bordes, movimientos y bucles | Pruebas automatizadas pasan |
| 6.2 | README con arquitectura y sintaxis JSON | Otro estudiante puede ejecutar web y CLI |
| 6.3 | Revisar dependencias de ejecucion y comandos | No necesita un servicio remoto |
| 6.4 | Demostracion completa guiada por la rubrica | Cada criterio tiene prueba o captura |
| 6.5 | Preparar entrega segun instrucciones docentes | Fuente, `presets.json`, README presentes |

## Fase 7 - Editor visual de estados [OPCIONAL]

| ID | Tarea | Verificacion |
|---|---|---|
| 7.1 | Agregar, borrar y marcar estados inicial/final | Diagrama actualiza JSON valido |
| 7.2 | Conectar estados y editar transiciones | Puede crear una maquina sin escribir JSON |
| 7.3 | Integrar editor con visor y validador | Motor ejecuta una maquina creada en pantalla |

**Respaldo:** editor de transiciones mediante formulario/JSON. React Flow no
se instalara sin revisar el alcance y el tiempo.

## Fase 8 - Multicinta [OPCIONAL]

| ID | Tarea | Verificacion |
|---|---|---|
| 8.1 | Extender modelo a k cintas con cabezales independientes | Test con k = 1 continua pasando |
| 8.2 | Aplicar una transicion sobre tuplas de k simbolos | Prueba de dos cintas con escritura/movimiento diferentes |
| 8.3 | Mostrar k cintas y ampliar editor de reglas | Maquina de dos cintas se ejecuta sin codigo manual |
| 8.4 | Compatibilidad hacia atras con JSON de una cinta | Todos los presets de la profesora siguen funcionando |

## Riesgos

| Riesgo | Mitigacion |
|---|---|
| Interpretar multi-interface como multicinta | Priorizar web + CLI; mantener multicinta opcional |
| Dedicarnos a un editor antes del motor | Concluir primero motor y ambas interfaces |
| Multicinta rompe el formato JSON docente | Introducirla en una fase separada y preservar 7-tupla de una cinta |
| Turing no se detiene | `Nmax` y pausa; no etiquetar el limite como rechazo |
| Preset de multiplicacion ambiguo | Acordar codificacion de entrada y salida |
| Diferencias entre interfaces | Web y CLI comparten core y eventos de traza |

## Pendientes

- [ ] Fecha de entrega y convencion de multiplicacion.
- [ ] Confirmar con profesora tercer preset Busy Beaver.
- [ ] Decidir JS o TypeScript y runtime.
- [ ] Confirmar tiempo disponible para editor visual y multicinta.

**Proxima accion:** cerrar Fase 1 antes de programar.
