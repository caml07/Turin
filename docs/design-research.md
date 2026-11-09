# Turin - investigacion de identidad y UX

**Tipo:** Reference / investigacion visual
**Estado:** exploracion, no aprobada; sketch inicial ya recibido
**Fecha:** 2026-11-07
**Modo de uso:** Operate (aplicacion educativa, no landing page)
**Producto:** [PRODUCT.md](../PRODUCT.md)
**Restricciones:** [Asignacion](assignment.md), [FRD](requirements.md)

## Hipotesis de diseno

Una **estacion de trabajo de computacion clasica reinterpretada**:
caracter monoespaciado, contraste, bordes finos, estructuras densas y una
paleta bicromatica variable; debajo, comportamiento moderno de web app.
La interfaz debe comunicar "simulador de Turing" antes que "pantalla retro".

**Precision historica:** VT100 (1978) e IBM 3270/3278 son terminales de
epoca, no literalmente las primeras computadoras. Son el referente
visual relevante para una pantalla de texto monocromatica.

## Referencias investigadas

### 1. DEC VT100 - estructura y lectura

- Fuente: https://www.cc.columbia.edu/cu/computinghistory/vt100.html
- Observado: 24 x 80 caracteres, monoespaciado, control por teclado,
  regiones de scroll. La pantalla es compacta y legible.
- Trasladar: alineacion de datos y encabezados, barra de estado compacta,
  separadores horizontales y coordenadas visibles en la cinta.
- No copiar: fuente diminuta, pantalla realmente limitada a 80 columnas o
  dependencia de comandos para operacion basica.

### 2. IBM 3270/3278 - formularios y fosforo verde

- Fuente: https://www.cc.columbia.edu/cu/computinghistory/3270.html
- Fotografia de IBM 3278-2: https://www.fdi.ucm.es/migs/catalogo/ibm_3278_2/
- Observado: entrada organizada por campos y pantalla monocromatica.
- Trasladar: campos etiquetados para transiciones y estados, foco claro,
  texto de alto contraste, resaltado de la celda seleccionada.
- No copiar: bloqueos de teclado ni interacciones opacas de mainframe.

### 3. Terminal Shop / TUI contemporanea - jerarquia compacta

- Fuente: https://www.terminal.shop/
- Ejemplo visual relacionado: https://soundthesea.com/
- Referencia de patron TUI: https://github.com/charmbracelet/gum
- Trasladar: ayudas contextuales de atajos, separadores y paneles, una barra
  de acciones que siempre queda visible, estado de ejecucion destacado.
- No copiar: funcionamiento exclusivo por comandos ni controles invisibles.
  La web debe tener botones, inputs y selectores normales.

### 4. Open Logic y simuladores de Turing - claridad academica

- Referencia: https://turing.openlogicproject.org/
- Alternativa para comparar: https://turingmachine.vassar.edu/
- Otra referencia: https://richardkelley.io/turing-machines
- Observado: cinta + celda activa + paso a paso + estados y transiciones
  hacen visible la relacion entre teoria y ejecucion.
- Trasladar: cinta siempre legible y con prioridad, estado y paso visibles,
  transicion aplicada junto a su traza, botones de pausa/reinicio.
- No copiar: bloques redundantes de informacion o esconder la cinta
  debajo del editor de grafo.

### 5. React Flow - graficos modernos sin rehacer interacciones

- Ejemplos oficiales: https://reactflow.dev/examples
- Teclado y accesibilidad:
  https://reactflow.dev/learn/advanced-use/accessibility
- Trasladar **solo en el editor opcional**: nodos, aristas, pan y zoom,
  foco por teclado; un panel lateral para editar detalles de una regla.
- No copiar: diagramas llenos de tipos de nodos, miniaturas permanentes o
  exceso de controles visuales para un automata sencillo.

## Propuesta de composicion, NO definitiva

La web es una aplicacion cliente que puede servirse como archivos estaticos.
No necesita emular una terminal real ni usar xterm.js para parecer una TUI.
La CLI ASCII sigue siendo un ejecutable **separado**, exigido por la rubrica.

### Workbench: distribucion candidata en escritorio

1. **Barra superior:** TURIN, nombre del preset/maquina actual, estado
   READY/RUNNING/HALTED, selector de paleta.
2. **Rail lateral izquierdo, angosto:** Presets / Load JSON / Machine Info /
   Rules. La configuracion obligatoria debe ser accesible sin el editor
   visual.
3. **Area central y protagonista:** cinta scrollable, indice de cada celda,
   simbolo bajo el cabezal, indicador geometrico del cabezal. Si existe
   grafo, va en una region secundaria o pestana EDIT, no desplaza la cinta.
4. **Inspector derecho:** estado actual, `step`, `read/write/move`,
   traza cronologica con seleccion de paso cuando se implemente.
5. **Barra de ejecucion siempre visible:** [Play] [Pause] [Step] [Reset],
   velocidad, `Nmax`, y mensaje explicito de detencion.

Para una pantalla estrecha: cinta y controles arriba, secciones de
maquina y traza como pestanas. No encoger texto hasta hacerlo ilegible.
Todos los controles basicos deben funcionar con raton y teclado.

### Alternativas de composicion para confrontar con el sketch

- **Tape first** (preferida provisional): cinta amplia; paneles laterales
  para maquina y traza. Ideal para una explicacion en vivo.
- **Split workbench:** cinta y ejecucion en un lado; grafo/tabla de
  transiciones en el otro. Viable si el sketch prioriza el editor.
- **Terminal focus:** log y comandos dominantes, con cinta y grafo como
  vistas alternas. Mayor personalidad TUI, pero menos intuitiva para el
  docente; no es la propuesta por defecto.

## Paletas bicromaticas intercambiables (aprobadas)

Cada tema tiene un **fondo** y una **tinta principal**. Bordes, superficies
y texto secundario se derivan por opacidad o mezcla de esas dos bases, sin
introducir una tercera tonalidad ornamental. Los estados ACCEPT / REJECT /
LIMIT / ERROR deben poder diferenciarse mediante etiquetas e iconos, no
solo color.

| Tema | Fondo | Tinta | Contraste de las dos bases* |
|---|---|---|---:|
| Phosphor / verde | `#07120D` | `#A7F0B0` | 14.29:1 |
| Amber / miel | `#191208` | `#FFD28B` | 13.12:1 |
| Ice / azul palido | `#0A1320` | `#B4DAF5` | 12.68:1 |
| Paper / invertido | `#F5F0DA` | `#2D3A2E` | 10.45:1 |

*Ratios calculados para los colores base sobre fondo base, no validan
automáticamente contrastes de opacidades, bordes, controles deshabilitados
ni estados reales. Revisar cada variante al implementarla.

El equipo aprobo **Phosphor como tema predeterminado** y Amber, Ice y Paper
como temas alternativos el 2026-11-09. El cambio de tema debe abarcar
tambien la **carcasa completa del monitor CRT**. Una decision posterior
reemplazo la geometria SVG panoramica por **cuatro fotografias de
hardware historico real**, con pantallas aproximadamente 4:3 y
sin distorsion: [assets/frames/photographic/](../assets/frames/photographic/README.md).
Los SVG y [su comparacion estatica](previews/turin-crt-themes-v1.png)
se conservan solo como exploracion descartada para la solucion principal.

El usuario podra elegir paleta sin recargar la maquina; una preferencia
guardada localmente seria deseable, pero no obligatoria para la rubrica.
La pantalla web todavia no esta implementada.

## Tipografia y material

- Fuente candidata: **IBM Plex Mono**, open source y preparada para UI:
  https://github.com/IBM/plex/ (todavia no instalada).
- Usar tamaños normales de lectura; monospace no significa microtexto.
- Encabezados compactos y etiquetas exactas: `STATE`, `HEAD`, `STEP`,
  `READ`, `WRITE`, `MOVE`.
- Lineas finas, esquinas contenidas, espacios regulares; sin recuadros
  decorativos rodeando cada caracter.
- Evitar texturas CRT, scanlines intensas, blur/glow permanente, efecto de
  maquina de escribir retrasando contenido o cursores parpadeantes en
  controles que no son inputs.
- Motion pequeno y funcional: al avanzar, resaltar la nueva celda y la
  transicion aplicada; respetar preferencia de movimiento reducido.

## Interacciones que deben sentirse intuitivas

- **Primer uso:** preset de incremento binario cargado y ejemplo visible,
  no lienzo completamente vacio.
- **Simulacion:** Step avanza exactamente una regla, Play ejecuta,
  Pause mantiene la configuracion, Reset restaura la inicial; velocidad y
  limite de pasos visibles.
- **Trazas:** cada fila identifica paso/estado/transicion sin depender de
  colores. La fila activa y la celda en cinta deben corresponder.
- **Error JSON:** no destruir la maquina cargada; indicar campo/razon del
  rechazo y permitir correccion.
- **Halting:** distinguir ACCEPT, REJECT, MISSING TRANSITION y STEP LIMIT.
  Un limite no es rechazo matematico.
- **Teclado:** atajos sugeridos (p. ej., Space = Step, con foco fuera de
  inputs) mas controles clicables siempre visibles. Atajos y mapa exacto
  se deciden junto al sketch.
- **Editor futuro:** nodos circulares y aristas modernas, con detalle de
  regla en panel lateral; no intentar simular ASCII en la geometria.

## Reglas de accesibilidad para una UI de dos tintas

- Texto y superficies principales deben superar el contraste WCAG AA.
  Referencia: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
- No transmitir accepted/rejected/limit solo con verde/rojo, pues el tema
  podria no tener esos colores. Usar etiqueta + icono + forma.
- Foco visible en teclado, tamanos de boton clicables y cinta con
  desplazamiento visible; no secuestrar Space cuando el cursor esta en
  un formulario.
- Los dos temas mas oscuros siguen requiriendo pruebas de contraste en
  estados deshabilitados y seleccionados, no solamente en texto principal.

## Decisiones abiertas tras el sketch

- Se confirmo un monitor enmarcado con MODE/MACHINE a la izquierda,
  grafo protagonista y cinta debajo, inspector a la derecha, barra de
  ejecucion y Event Terminal inferior. Aun faltan las proporciones
  definitivas y el comportamiento responsive. Ver
  [Sketch 01](design-sketch-01.md).
- Fuente definitiva y detalle de como se ejecuta el cambio de tema.
- Atajos definitivos y microinteracciones.
- Si el editor grafo queda dentro del primer alcance o como extra.
- Una fidelidad visual exacta a un equipo historico especifico.

## Paso de continuidad

Ya se cotejo el sketch con la investigacion y se generaron previews
**estaticos**, enlazados en [design-sketch-01.md](design-sketch-01.md).
Antes de definir `DESIGN.md`, el equipo explicara que debera ocupar cada
zona y revisaremos el encaje con las funciones docentes. No instalar
React Flow ni implementar pantallas antes de esas decisiones.

Este documento registra referencias e hipotesis, **no una aprobacion de
sistema visual**.
