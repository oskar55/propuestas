# ECOREX landing: montaje en Elementor Pro por MCP

Use los mismos ajustes del sitio, fuentes, botones y CSS que la web completa (ver ELEMENTOR.md de `ecorex-web`). Esta página es una sola plantilla de lienzo, sin el encabezado del sitio.

## Secciones, en orden
| # | Sección | Fondo | Qué lleva |
|---|---|---|---|
| 1 | Bienvenida (`#inicio`) | Niebla + `reticula` | Etiqueta, H1 con subrayado, bajada, botón, diagrama y tarjeta de caso. Cambia según `?tema` |
| 2 | Los cuatro problemas | Blanco | Cuatro tarjetas-botón: pedidos, facturas, compras y mensajes |
| 3 | Cómo funciona (`#como`) | Niebla | Retrato, antes / con ECOREX / ahora y tarjeta de caso del problema escogido |
| 4 | La IA propone | Blanco | Tres pasos con la persona que aprueba y el chat con "Asistente ECOREX" |
| 5 | Convive con lo que ya funciona | Niebla + `reticula` | ERP, WhatsApp y "Un dato, varios usos", con íconos de línea |
| 6 | Empresas que ya lo usan | Blanco | Solo los nombres AGROMETALICAS y SOLDARCO, sin logos ni cifras |
| 7 | Primeras semanas | Niebla | Cinco etapas numeradas |
| 8 | Precio | Blanco | $600.000 al mes por empresa, con la implementación aparte |
| 9 | Preguntas | Niebla | Acordeón |
| 10 | Agendar demostración (`#agendar`) | Azul acero | Formulario en tarjeta blanca |

## `?tema=` (enlaces de campaña)
`?tema=pedidos`, `?tema=facturas`, `?tema=compras` y `?tema=mensajes` cambian el titular, el texto y el diagrama del inicio, la historia de "Cómo funciona" y la opción del formulario. Cada variante está en un `<template data-tema>` al final de `index.html`; `mapa.json` solo trae la de pedidos.

En Elementor hay dos formas de hacerlo:
1. **Una página por tema** (recomendada). Duplique la landing cuatro veces con los textos de cada `<template>` y apunte cada anuncio a su página.
2. **Una sola página.** Pegue los cuatro `<template>` en un widget HTML y cargue `main.js`.

La medición envía `tema` en cada evento (ver MEDICION.md).

## Formulario
- **Campos:** nombre, empresa, celular con WhatsApp, proceso (select) y casilla de tratamiento de datos (obligatoria, con enlace a la política).
- **Errores:** de usted, debajo de cada campo.
- **En la demo** no se envía nada: se arma el mensaje para WhatsApp. En Elementor conecte la acción real (correo o CRM) y el evento `enviar_formulario_demo`.
- **Botón fijo en celular:** aparece después del inicio y se esconde en el formulario.
