# Medición (sin credenciales)

`assets/js/main.js` ya envía estos eventos. No hay ninguna cuenta conectada: pegue la etiqueta de GTM, GA4 o Meta Pixel en el `<head>`, donde está el comentario "Medición".

| Evento | Cuándo | Datos |
| --- | --- | --- |
| `clic_agendar_demostracion` | Clic en cualquier botón "Agendar demostración" | `ubicacion` (menu, inicio, cierre, producto, encabezado, fijo-celular) y `tema` |
| `enviar_formulario_demo` | El formulario pasa la validación | `proceso` escogido y `tema` |
| `elegir_problema` | Solo landing: la persona escoge uno de los cuatro problemas | `problema` y `tema` |

- **GTM:** cada evento llega a `dataLayer` con `event` y sus datos. Cree un activador de evento personalizado por nombre.
- **GA4:** si existe `gtag`, se envía el mismo nombre de evento. Marque `enviar_formulario_demo` como conversión.
- **Meta Pixel:** si existe `fbq`, el formulario envía `Lead` y el botón envía `AgendarDemostracionClic` (personalizado).
- **`tema`** sale del enlace de campaña: `?tema=pedidos`, `?tema=facturas`, `?tema=compras` o `?tema=mensajes`. Sin parámetro llega como `ninguno`.

En Elementor: deje la clase o el atributo `data-evento="agendar"` en los botones (Avanzado > Atributos) y cargue `main.js` con un widget HTML o el gestor de código del tema.
