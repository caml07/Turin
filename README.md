# Turin

Proyecto final de **Theory of Computation**: simulador de maquina de Turing
con interfaz web y ejecucion ASCII en terminal.

## Estado

**Planificacion.** El repositorio Git existe, pero todavia no hay codigo de
aplicacion ni dependencias instaladas. Se leyo la rubrica docente; React es
la direccion preferida para la web y Node.js se contempla para la CLI.

**Entrega obligatoria:** motor de una cinta basado en la 7-tupla formal,
definiciones JSON, UI web, ASCII/CLI, traza, limite de pasos y presets.
**Extensiones deseadas:** editor visual de estados y soporte multicinta,
solo despues de cumplir los requisitos evaluados.

## Documentacion

- [Contexto de producto y restricciones](PRODUCT.md)
- [Registro de la fase 0](docs/phase-0.md)
- [Asignacion de la profesora y rubrica](docs/assignment.md)
- [FRD: requisitos funcionales](docs/requirements.md)
- [NFR: requisitos no funcionales](docs/non-functional-requirements.md)
- [Investigacion visual retro-terminal y brief preliminar](docs/design-research.md)
- [Sketch 01 y previews estaticos del monitor](docs/design-sketch-01.md)
- [Fotos reales de los cuatro monitores (direccion aprobada)](assets/frames/photographic/README.md)
- [Exploraciones SVG previas (no aprobadas como diseño final)](assets/frames/README.md)
- [Comparacion de las cuatro fotografias](docs/previews/turin-real-monitors-contact-sheet.png)
- [Marcos fotograficos procesados y transparentes](docs/previews/turin-real-frames-processed-v1.png)
- [Prueba de TUI dentro de las cuatro pantallas](docs/previews/turin-real-frames-with-content-v1.png)
- [Comparacion de los cuatro temas CRT](docs/previews/turin-crt-themes-v1.png)
- [Interacciones del editor y adaptacion de FSM a Turing](docs/editor-interactions.md)
- [Plan por fases y entregables](docs/plan.md)
- [ADR-0001: web local y React](docs/adr/0001-web-react.md)
- [ADR-0002: motor independiente](docs/adr/0002-motor-independiente.md)
- [ADR-0003: multicinta como extension diferida](docs/adr/0003-multicinta.md)

## Desarrollo

No hay comandos de instalacion ni ejecucion todavia: se definiran una vez
acordado el alcance. Los commits son manuales.

## Creditos e inspiracion

Las interacciones propuestas para el editor grafico de Turin toman como
referencia [Finite State Machine Designer](https://madebyevan.com/fsm/),
creado por **Evan Wallace (2010)**. Agradecemos su trabajo como referencia
de usabilidad para dibujar maquinas de estados.

Turin es un proyecto educativo independiente. La referencia no implica
colaboracion ni respaldo del autor original. No se ha incorporado codigo
ni contenido del proyecto de Evan Wallace: la adaptacion a maquinas de
Turing se desarrollara por separado.

Las ilustraciones externas de monitores usadas como referencias estan
identificadas junto con sus autores y licencias en
[`assets/frames/ATTRIBUTION.md`](assets/frames/ATTRIBUTION.md).
Los cuatro marcos CRT panoramicos de Turin son SVG propios.
Desde el 9 de noviembre, la direccion visual aprobada usa fotografias
de **cuatro monitores reales**, cada uno con su pantalla aproximadamente
4:3. Las fotografias y sus licencias se detallan en
[assets/frames/photographic/README.md](assets/frames/photographic/README.md).
Los marcos SVG anteriores se conservan solo como exploraciones.
