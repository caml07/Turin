# NFR - Requisitos no funcionales de Turin

**Tipo:** Requirements / NFR
**Estado:** actualizado conforme a la asignacion; pendientes de verificar
**Fecha:** 2026-11-07
**Requisitos funcionales:** [FRD](requirements.md)
**Fuente primaria:** [Asignacion y rubrica](assignment.md)

## Proposito

Describir **como de bien debe funcionar** Turin, independientemente de
las funciones concretas del simulador. Los FRD definen capacidades; estos
NFR definen condiciones de calidad y criterios verificables.

| ID | Area | Requisito | Como comprobarlo |
|---|---|---|---|
| NFR-01 | Portabilidad | Ejecutar sin servicios externos; web en navegador estandar y CLI en entorno local estandar | Probar web sin backend y CLI con runtime documentado |
| NFR-02 | Mantenibilidad | Motor independiente de React; web y CLI reutilizan exactamente la misma logica | Tests del core sin DOM y resultados equivalentes en ambos modos |
| NFR-03 | Usabilidad | Errores de JSON, entrada invalida y detenciones deben indicar causa | Ejecutar casos invalidos en web y CLI |
| NFR-04 | Compatibilidad | Interfaz web usable en escritorio con controles visibles y cinta desplazable | Probar en navegador de escritorio; movil queda deseable |
| NFR-05 | Respuesta | Una maquina no terminante no bloquea indefinidamente la ejecucion | Alcanzar `Nmax` configurable, pausar y reiniciar |
| NFR-06 | Consistencia | Paso y traza deben coincidir en motor, web y CLI | Comparar misma maquina, entrada y resultado en tres contextos |
| NFR-07 | Calidad | Casos automatizados para L/R/S, indices negativos, estados finales, sin transicion y presets | Ejecutar pruebas reproducibles antes de entrega |
| NFR-08 | Estructura | Codigo modular y README con instalacion, arquitectura y sintaxis JSON | Otra persona puede ejecutar web, CLI y presets siguiendo README |
| NFR-09 | Portabilidad desktop | Construir y ejecutar Turin Tauri 2 en Windows 10/11 x64 y Linux x64, sin sustituir el build web ni la CLI | Probar instalador Windows, app Linux y web por separado |
| NFR-10 | Responsive | Ventana desktop redimensionable; fotos 4:3 no distorsionadas; paneles, grafo, cinta y terminal accesibles en tamaños reducidos | Probar dimensiones grandes y pequenas y los cuatro temas |
| NFR-11 | Offline | Una vez instalado, Turin puede cargar presets, mostrar fotos y ejecutar el motor sin red ni servidor externo | Desconectar red y probar web estatica local, desktop y CLI; comprobar por separado requisitos de WebView2 durante instalacion |

## Aspectos pendientes de cuantificar

- [ ] Establecer con el equipo un limite predeterminado de pasos para
  `Ejecutar`, y decidir si el usuario puede modificarlo.
- [ ] Establecer alcance de navegadores y dispositivos evaluados.
- [ ] Concretar version minima de navegador y runtime CLI.
- [ ] Si se aprueba multicinta, decidir limite practico de cintas visibles;
  no afecta la rubrica de una cinta.
- [ ] Ajustar la prioridad de accesibilidad segun la rubrica del curso.
- [ ] Determinar ancho/alto minimos despues de probar los monitores en Tauri.
- [ ] Seleccionar y probar formatos finales de instalador Windows y paquete Linux.

**No verificado:** ninguna app ni test del simulador existe todavia,
ni instalador Tauri para Windows/Linux.
No se afirman medidas de rendimiento ni compatibilidad probadas.

## Fuentes

- [Asignacion oficial](assignment.md), revisada el 2026-11-07.
- [FRD de Turin](requirements.md), [plan](plan.md) y preferencias del equipo.
