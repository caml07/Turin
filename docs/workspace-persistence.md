# Workspace local — G3

Fecha: 2026-12-01. Rama `feat/prototype-integration`. Decisión aprobada en grilling G1: un workspace local, sin cuentas, backend ni sincronización. La persistencia es una mejora UX/UI y no modifica la máquina de Turing formal. La alfa de `/` sigue disponible sin persistencia; el nuevo workbench de `/workbench.html` es la superficie integrada.

## Comportamiento

- Los tres presets originales son inmutables. Al editar su definición se crea una copia con identificador local propio; crear/importar una máquina genera otra copia. Cambiar de máquina no reemplaza copias anteriores.
- Library muestra las máquinas propias y los presets. Una máquina propia puede abrirse para seguir editándola o ejecutarla. Eliminar requiere confirmación y no se permite eliminar la máquina activa; primero se debe abrir otra.
- El guardado automático registra definición validada, última entrada válida, posiciones del grafo, Nmax, velocidad y modo EDIT/RUN. No se guardan borradores inválidos de reglas o entradas. La selección activa se recupera al recargar.
- Al volver a abrir el navegador se crea un runtime inicial con la configuración recuperada; no se reanuda una ejecución parcial, ni se ejecuta automáticamente. Los presets se abren desde su definición original cuando se seleccionan de nuevo.
- History conserva las 20 ejecuciones detenidas más recientes, incluidas ACCEPTED, REJECTED, UNDEFINED y STEP-LIMIT. Guarda fecha, nombre, entrada, salida, estado, número de pasos y traza real. Cada ejecución conserva hasta sus últimas 5000 transiciones y avisa si la traza fue truncada. El log de la sesión actual sigue completo y paginado. Pausar o Reset no crea una ejecución terminada. Eliminar una máquina no elimina sus ejecuciones guardadas.

## Diseño técnico

`workspaceStorage.ts` administra IndexedDB nativo, base `turin-workspace`, versión 1, almacén `local`, claves `workspace` e `history`. La primera contiene selección activa y máquinas propias; la segunda es independiente para evitar reescribir el historial en cada gesto del editor. Los datos de máquina recuperados pasan por `parseMachine`; se descartan posiciones de estados inexistentes y se normalizan los parámetros numéricos y la entrada. Las preferencias CRT siguen usando su clave localStorage independiente.

`useWorkspace.ts` mantiene snapshots en memoria y serializa los commits de IndexedDB, coalesciendo cambios pendientes para evitar una cola de escrituras por cada movimiento de nodo. La UI indica Saving, Saved locally o Not saved locally; Saved se muestra después de confirmar la transacción. Ante fallo de lectura no se sobrescribe el almacenamiento y la sesión queda en memoria; ante fallo de escritura se conserva el último snapshot pendiente para intentar escribir en otro cambio. El usuario puede exportar JSON aun sin almacenamiento. El aviso no equivale a una copia de seguridad.

`useMachineSession.ts` recibe eventos opcionales de persistencia (loaded, edited, changed, halted). La alfa sigue usando el controlador sin esos eventos. Los cambios se registran en sus puntos de mutación, no mediante un segundo motor ni un efecto React que sincroniza todo en cada render. El workbench hidrata antes de montar la sesión para evitar pisar datos guardados con los defaults. `WorkspaceLibrary.tsx` presenta las máquinas y ejecuciones guardadas, reutilizando `TraceTable` para inspeccionar la traza histórica.

## Límites y decisiones

El almacenamiento pertenece al origen web (protocolo, hostname y puerto) y perfil del navegador. No es portable ni sincroniza dispositivos; borrar datos del sitio elimina el workspace. La implementación actual es de un usuario/una pestaña de edición; no resuelve conflictos entre pestañas concurrentes. Cerrar o recargar antes de que termine una escritura puede perder los cambios pendientes: verificar Saved locally antes de cerrar. La retención de historial limita el número de registros y transiciones, no promete un límite exacto en bytes. No se añade una dependencia de base de datos ni un backend. La exportación JSON permanece como mecanismo portable de conservación de definiciones.

## Comprobaciones

`pnpm exec playwright test e2e/workspace.spec.ts` comprueba almacenamiento real en Chromium, restauración de máquina y parámetros, copia de un preset sin cambiar el original, múltiples máquinas, historial con la salida/traza real de Busy Beaver y degradación explícita si IndexedDB está bloqueado. Capturas locales en `~/Pictures/turin-workspace-library.png` y `~/Pictures/turin-workspace-history.png`. Pendientes de verificación específica: cuotas extremas, conflictos entre pestañas, navegadores alternativos y recuperación tras un cierre abrupto. Resultado de la suite global `pnpm verify:full` (2026-12-01): 56/56 Vitest, TypeScript y builds aprobados, 11/11 escenarios CLI y 22/22 Playwright, incluidos los tres recorridos de persistencia.
