# CRT themes and responsive

## Sub-features

- Phosphor (IBM 5151), Amber (Wyse 120), Ice (iMac G3), Paper (Atari SM124).
- Foto real y tinta/fondo bicromaticos sincronizados.
- Cambio de tema sin perder traza ni runtime.
- Pantalla CRT sin distorsion y controles accesibles a 390 px.

## How to get to it (user POV)

En el encabezado HARDWARE seleccionar uno de los cuatro monitores.
El workbench mantiene la cinta y los controles debajo del monitor.

## Driving it with terminal-browser

§scripts/smoke-browser.sh§ valida Amber y Paper con fotos PNG reales.
Comprobar §img.crt-hardware.naturalWidth > 0§ despues de seleccionar el
tema; no basta cambiar §data-theme§. El recorrido cambia de tema tras
8 eventos y verifica que el contador sigue en 8.

En viewport 390x844, comprobar que
§document.documentElement.scrollWidth <= innerWidth§ y que la cinta,
botones y carcasa siguen en DOM; guardar screenshot §05-mobile-paper.png§.

## Gotchas

La pantalla tiene proporciones historicas aproximadas 4:3; la ventana
externa no debe fijarse a ese ratio. Las mascaras y la geometria estan
en §assets/frames/photographic/processed/§. Si la imagen no carga,
comprobar primero con §node scripts/doctor.mjs§ que el servidor real
sigue activo: una foto que falla cuando Vite esta detenido no prueba
un bug de renderizado.
