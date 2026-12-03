# Machine loading

## Sub-features

- Seleccionar Empty / new machine, Binary increment, Busy Beaver 2 o Unary multiplication desde PRESET.
- Importar un JSON de maquina con Load JSON.
- Exportar la definicion actual.
- Mostrar errores al cargar maquina invalida.
- Resetear traza/cinta cuando cambia la maquina.

## How to get to it (user POV)

En la sidebar MACHINE usar el select PRESET o el boton Load JSON.
Para probar importacion usar `presets/busy-beaver-2.json` como archivo.

## Driving it with terminal-browser

En una pestaña Turin aislada, seleccionar:
`select[aria-label="Preset"]` con opcion `busy-beaver-2`.
Comprobar que INPUT esta vacio y que las seis transiciones terminan en
`ACCEPTED` / `OUTPUT 1111`.

Para upload real con el driver disponible:

```bash
terminal-browser action --browser <browser-key> --tab <tab-id> -- upload 'input[aria-label="Machine JSON file"]' /home/caml/Projects/Turin/presets/busy-beaver-2.json
```

Comprobar que PRESET pasa a `custom` y la maquina sigue funcionando. Usar
un JSON deliberadamente invalido para verificar error visible en
Event Terminal sin crash ni ejecucion ficticia.

## Gotchas

La importacion JSON en el alfa es web File API, no dialogo Tauri.
Empty contiene tres estados obligatorios y ninguna regla. El editor
permite construir una maquina valida con el inspector o gestos del grafo;
no tiene seleccion contextual avanzada de aristas.
