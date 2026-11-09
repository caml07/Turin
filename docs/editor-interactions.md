# Turin - Interacciones del editor de estados

**Tipo:** Reference / especificacion de interaccion en planificacion
**Fecha:** 2026-11-09
**Estado:** gestos base aprobados; detalles especificos de Turing pendientes
**Referencia primaria:** [Finite State Machine Designer de Evan Wallace](https://madebyevan.com/fsm/)

## Decisiones confirmadas

1. El grafo ocupa la region protagonista del workbench. La cinta queda
   visible inmediatamente debajo, antes del Event Terminal.
2. MODE alterna entre **RUN** (inspeccion y simulacion, sin editar) y
   **EDIT** (gestos de creacion y edicion), sin cambiar la distribucion.
3. Los gestos principales para dibujar y manipular estados reproduciran
   la experiencia del editor de Evan Wallace, adaptados al modelo de Turing.
4. El proyecto reconocera al autor de la referencia; no se asumira una
   licencia de reutilizacion de codigo que no haya sido comprobada.
5. El panel derecho funcionara como **inspector contextual** en EDIT:
   al seleccionar un estado mostrara sus propiedades; al seleccionar una
   conexion mostrara los controles de las reglas de Turing.
6. El inspector aplicara inmediatamente los cambios sencillos y validos
   (como mover nodos y modificar sus propiedades). Para las transiciones,
   validara los campos antes de aceptar una regla; una regla incompleta,
   duplicada o invalida no podra pasar al motor de simulacion.

## Gestos de referencia aprobados para EDIT

| Affordance | Gesto de Evan | Comportamiento buscado en Turin |
| --- | --- | --- |
| Crear estado | Doble clic en el fondo | Agregar nodo al punto del cursor |
| Conectar estados | Shift + arrastrar | Crear transicion del estado origen al destino |
| Reposicionar | Arrastrar elemento | Mover el nodo sin cambiar la semantica |
| Eliminar | Seleccionar + Delete | Borrar nodo/enlace seleccionado con feedback claro |
| Estado de aceptacion | Doble clic en un estado | Marcarlo como qaccept, respetando el contrato formal |
| Subindice | Escribir q_0 | Presentar nombre con subindice sin alterar identificador |
| Simbolos griegos | Escribir \beta | Renderizar el simbolo correspondiente en etiquetas |

Estos gestos son los enumerados en las instrucciones publicas del editor
original, consultadas el 2026-11-09. La forma de invocar edicion de texto
en una etiqueta se concretara en el prototipo interactivo.

El sitio original tambien ofrece exportacion de diagramas a PNG, SVG y
LaTeX. Estas exportaciones son referencia de alcance, **no promesa del MVP**:
no reemplazan el JSON ejecutable requerido por la profesora.

## Comportamiento de RUN

- Mantener grafo y cinta visibles en simultaneo.
- Destacar el estado actual, transicion aplicada y celda bajo cabezal.
- Impedir crear, borrar o mover elementos mientras se ejecuta o inspecciona.
- Ejecutar desde los controles de simulacion que se ubicaran posteriormente.

## Inspector contextual - confirmado (2026-11-09)

- Seleccionar **un nodo** en EDIT abre sus propiedades en el panel derecho.
- Seleccionar **una conexion** en EDIT abre sus transiciones en el mismo panel.
- La zona central mantiene grafo protagonista y cinta visible; cambiar la
  seleccion no requiere otra pagina ni otra sidebar.
- La estetica sigue la TUI bicromatica: labels monoespaciados, inputs
  compactos, bordes definidos y foco visible.

**Campos propuestos para un nodo (aun por aprobar):** identificador/nombre,
asignacion de estado inicial (separada del tipo), tipo de estado
(normal, aceptacion o rechazo) y acciones de eliminar. Debe respetarse un
unico inicial, un unico estado de aceptacion y uno de rechazo en el modelo
docente; los cambios requieren validacion.

**Campos propuestos para una conexion (aun por aprobar):** origen/destino
visibles, selectores READ y WRITE limitados a Gamma (incluido blanco),
selector segmentado MOVE L/S/R y vista previa de la regla formal. Debe
admitir varias reglas por conexion mientras ninguna duplique el par
determinista (estado origen, simbolo leido).

**Guardado y validacion aprobados:** no requerir botones APPLY/CANCEL para
cambios simples y validos de nodos. En las transiciones, distinguir entre
los valores que el usuario esta editando y una regla valida que puede
ejecutarse. Mostrar errores concretos sin introducir reglas invalidas en
la maquina. La ubicacion y el texto exacto del feedback siguen abiertos.

La presentacion final de los formularios, los estados vacios y la gestion
de errores mas detallada del inspector siguen abiertos.

## Adaptaciones propias de maquinas de Turing - aun sin aprobar

| Necesidad | Propuesta para discutir |
| --- | --- |
| Estado inicial unico (q0) | Asignarlo desde propiedades del nodo seleccionado |
| Estado de rechazo unico (qreject) | Asignarlo desde propiedades, no sobrecargar doble clic |
| Transicion TM | Editar read, write y move (L/R/S) en un control accesible |
| Enlace al mismo estado | Soportar bucles sobre un nodo y editar la curva |
| Reglas invalidas o duplicadas | Senalarlas antes de simular; no permitir ambiguedad determinista |
| Edicion durante una ejecucion pausada | Definir si invalida o reinicia la simulacion actual |
| Accesibilidad | Alternativas clicables y de teclado a los gestos de arrastre |
| Inspector derecho | Definir campos finales y detalles del feedback de validacion |

El editor de Evan dibuja automatas de estados finitos; Turin ejecuta una
maquina de Turing determinista con q0, qaccept, qreject, cinta y
transiciones de lectura/escritura/movimiento. Por eso se reproducen los
**gestos de interaccion**, no se sustituye el contrato de la 7-tupla.

## Atribucion y reutilizacion

> Inspirado en **Finite State Machine Designer**, creado por
> **Evan Wallace (2010)**: https://madebyevan.com/fsm/

El credito figura tambien en el README y debera aparecer en un espacio
visible de creditos/acerca de la futura app. Esa ubicacion esta por decidir.
No se ha verificado un permiso especifico para copiar el codigo original;
por defecto se implementaran estas interacciones desde cero y se mantendran
aparte los activos y el estilo propios de Turin.

## Proxima decision

Definir el resto de las acciones de la sidebar izquierda MODE y despues
concretar la seleccion y asignacion de estados especiales sin ambiguedades.
