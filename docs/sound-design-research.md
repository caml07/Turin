# Turin — Sound design y referencias de microinteracciones

**Tipo:** Research / brief de producto (no ADR ni implementacion aprobada)  
**Fecha:** 2026-11-09  
**Estado:** exploracion acordada por el equipo; pendiente de escuchar y decidir  
**Rama objetivo:** `dev`  
**Proposito adicional:** posible caso de estudio para la asignatura de UX/UI.

## Origen de la idea y limites de la referencia

El equipo (usuario y Josue) quiere reconsiderar la experiencia de Turin con
un lenguaje **CRT + terminal historica** y un *sound design* asociado a las
interacciones. Referencia audiovisual propuesta:

- Instagram Reel: https://www.instagram.com/reel/DcyYSeOgmGs/?vrfl=OXozYnFzYTAxM2I2
- Estado de verificacion: el reel **no fue reproducible** con las herramientas
  consultadas. Las cualidades sonoras exactas, ritmos y timbres del video
  **no se han verificado**. Escucharlo juntos antes de fijar una paleta.
- Las siete capturas en [references/](references/) documentan otra parte de
  la misma exploracion: terminales de fosforo verde, RobCo, paneles TUI,
  administracion de archivos y monitores de sistema. Inspiracion, no assets
  que deban copiarse literalmente a una app final.

Esta nota **no sustituye** los FRD/NFR existentes ni cambia la entrega formal
(web + CLI ASCII + simulador de una cinta). Audio y estilo CRT son decisiones
de producto pendientes, **no requisitos de la profesora**.

## Hipotesis de identidad sonora (para prototipar, no fijada)

**Direction:** terminal electronica de baja fidelidad, con sonidos cortos,
secos y coherentes; sutiles clics de teclado/interruptor, blips de confirmacion,
pequenos pulsos de estado y una textura de arranque opcional. El software
puede sentirse retro sin sacrificar controles modernos ni inteligibilidad.
Evitar sonidos de arcade exagerados, musica de fondo forzada y efectos
constantes que compitan con la lectura de una traza larga.

El nuevo lenguaje podria inspirar tanto un Turin mas diegetico (monitor como
objeto) como la reflexion de UX/UI sobre feedback, estados, carga cognitiva,
consistencia y control del usuario. **No asumir que el proyecto UX/UI exige
una app bancaria sonora:** la reutilizacion esta por confirmar.

## Matriz propuesta de eventos y sonidos

| Evento semantico | Boceto de sonido | Feedback visual equivalente | Regla de uso |
| --- | --- | --- | --- |
| `ui.select` | clic electromecanico corto | seleccionado/foco visible | Solo click/Enter real, no hover indiscriminado |
| `ui.toggle` | doble microclic con distinta altura | switch/estado actual | No duplicar al cambiar tema programaticamente |
| `machine.step` | tick discreto de cabezal | cinta, indice y traza | En modo manual; en Play rapido reducir/cadenciar, no emitir uno por regla |
| `machine.play` | pequeno tono ascendente | estado RUN + control Pause | Una vez al iniciar |
| `machine.pause` | tono corto descendente | estado PAUSED | Una vez al pausar |
| `machine.accept` | secuencia breve de confirmacion | ACCEPTED + estado de color/texto | Unica por terminacion |
| `machine.reject` | aviso grave breve, no alarmista | REJECTED + motivo | Unica por terminacion |
| `machine.undefined` | pulso apagado/estatico muy leve | transicion ausente y detalle | Distinto de REJECTED |
| `machine.step-limit` | pulso interrumpido | Nmax + numero de pasos | Distinto de rechazo matematico |
| `editor.add` / `editor.delete` | toque mecanico suave | aparece/desaparece nodo | Deletion tiene confirmacion visible cuando sea destructiva |
| `validation.error` | tono corto atenuado | mensaje de error legible | Sin sonidos repetidos por cada tecla invalida |
| `theme.change` | click sutil opcional | marco y paleta cambian | Cambiar de tema no altera la simulacion |

**Prioridad para primer prototipo sonoro:** `ui.select`, `machine.step`
manual, `machine.accept`, `machine.reject` y `validation.error`; no sonorizar
el resto hasta validar utilidad con usuarios. No adjuntar sonidos extraidos del
reel ni de otros juegos/series sin licencia expresa.

## Repositorios investigados (fuentes directas)

| Opcion | Que ofrece | Licencia declarada por el autor | Encaje en Turin |
| --- | --- | --- | --- |
| **UI SFX** — https://github.com/romainsimon/uisfx | 78 cues semanticas, 12 packs coherentes; sonidos MP3/Ogg; sintesis reproducible en repositorio | Codigo MIT; audio e ilustraciones CC0 | **Primera opcion para explorar / escuchar.** Permite probar un paquete completo sin inventar assets; separar eventos de timbres |
| **foley** — https://github.com/eakbulut/foley | 28 cues Web Audio sintetizadas al interactuar; temas `soft`, `mechanical`, `glass`, etc.; sin archivos de audio | MIT | **Primera opcion para diseno procedural y microinteracciones.** Facilidad para personalizar un estilo mecanico/terminal; verificar experiencia en navegadores usados |
| **ZzFX** — https://github.com/KilledByAPixel/ZzFX | Generador ligero JavaScript con parametrizacion y presets; editor de sonidos y export WAV | MIT | Para crear blips CRT/8-bit originales y ajustar timbre y duracion; necesita mas trabajo de diseno que un pack listo |
| **use-sound** — https://github.com/joshwcomeau/use-sound | Hook React para disparar archivos MP3/OGG con Howler, volumen, mute y sprites | MIT (codigo); **NO aporta por si mismo licencias de muestras** | Capa de reproduccion si el equipo elige audios propios o de UI SFX. No es una libreria de efectos pregrabados |
| **SoundWeaver** — https://github.com/uaredumb/SoundWeaver | 52 archivos WAV reales y snippets React/JS, con mute/volumen | Repositorio MIT; revisar licencia/procedencia de archivos concretos antes de redistribuir | Referencia alternativa para escuchar sensaciones de UI; repositorio pequeno y menos validado |

**Orden sugerido:** escuchar primero [UI SFX](https://uisfx.com/) y
[foley](https://usefoley.dev/), comparar tres o cuatro cues identicas;
probar [ZzFX](https://zzfx.3d2k.com/) para sintetizar un set propio con
identidad CRT. Elegir **una** fuente primaria para no mezclar timbres
incoherentes. Ninguna dependencia se ha instalado y no se han copiado
snippets ni archivos de audio al repositorio.

### Contrato de integracion propuesto (sin codigo aun)

Separar el simulador del audio por un adaptador de eventos, por ejemplo:

```ts
// Boceto conceptual, NO API existente ni implementacion.
type SoundCue = 'ui.select' | 'machine.step' | 'machine.accept'
  | 'machine.reject' | 'machine.undefined' | 'machine.step-limit'
  | 'validation.error';

interface SoundDesign {
  play(cue: SoundCue): void;
  setEnabled(enabled: boolean): void;
  setVolume(volume: number): void; // 0..1
  stopAll(): void;
}
```

Emitir un evento semantico en la capa UI **despues** de una accion real
(o cambio observable de estado), sin importar audio al `packages/core`.
La CLI ASCII debe permanecer usable sin sonido; si mas adelante se aprueba
sonido CLI, sera un adaptador opcional independiente.

## UX, accesibilidad, rendimiento y criterios de aceptacion

1. **Silencioso al iniciar** o activacion explicita del usuario; indicar estado
   de sonido y respetar bloqueo de autoplay del navegador. Control `Sound
   On/Off` accesible con teclado, volumen maestro y persistencia local de
   preferencia cuando proceda. Ningun sonido debe ser la unica manera de
   conocer un resultado.
2. No reproducir audio al hover continuo ni por cada `machine.step` si la
   reproduccion automatica supera un umbral configurable; limitar densidad,
   simultaneidad y picos. Durante ejecuciones largas, priorizar fluidez y
   legibilidad de cinta/trace sobre efectos.
3. Respetar `prefers-reduced-motion` como senal de menor estimulo, pero no
   asumir que es identico a una preferencia de audio: ofrecer mute
   independiente y respetar la configuracion propia del producto.
4. Conservar eventos de aceptacion/rechazo visuales y mensajes de error
   claros; una persona con audio desactivado debe completar los mismos casos.
5. Audio solo bajo accion explicita, precargado localmente cuando corresponda;
   funcionamiento offline en la web empaquetada y futura distribucion Tauri.
6. Pruebas: toggle/mute/volumen, sin autoplay, transiciones semanticas,
   cancelacion en Reset, cadencia en Play rapido, sin audio tras desmontar,
   y paridad con/sin audio en los tres presets y CLI.
7. Revisar archivo LICENSE, codigo y **licencias individuales de muestras**
   antes de empaquetar; mantener creditos y versiones fijadas. No rippear ni
   redistribuir audio del reel de Instagram.

## Decisiones pendientes con el equipo

- [ ] Ver y escuchar el reel juntos; describir el efecto exacto que gusta.
- [ ] Elegir personalidad sonora (`mechanical`, `soft CRT`, `8-bit`, otra)
      escuchando ejemplos, no solo leyendo repositorios.
- [ ] Elegir pack pregrabado, sintetizador procedural o mezcla controlada.
- [ ] Determinar si UI/UX lo usara como demo/caso de estudio y cuales tareas
      de la clase requieren evidencia de accesibilidad.
- [ ] Aprobar el set minimo de eventos, mute por defecto, limites de volumen
      y tests antes de escribir codigo.

**Siguiente paso propuesto, no autorizado aun:** prototipo aislado de
soundboard con 5 cues, comparar 2 personalidades sonoras y validar con Josue
antes de conectarlo a Turin.
