# ECOREX landing: montaje en Elementor Pro por MCP

Este documento está escrito para la persona o el agente que va a reconstruir la demo en WordPress. El HTML es la referencia visual. `mapa.json` trae el contenido por sección y widget.

## Archivos
- `mapa.json`: una página. Cada sección lista sus widgets en orden, con textos, enlaces, imágenes y clases. No es una plantilla importable de Elementor: es la fuente de contenido para crearlas.
- `ecorex-elementor.css`: la ruta, el tramo y las etapas, que no existen como control nativo. Se pega en Ajustes del sitio > CSS personalizado.
- `CREDITOS-FOTOS.md`: autor de cada foto y tratamiento aplicado.
- `../assets/img/logo/`: logo en SVG y PNG. WordPress bloquea SVG por defecto; use el PNG o active la carga de SVG en Elementor.

## 1. Ajustes del sitio (hágalo primero)
| Color global | Valor |
|---|---|
| Primario, Petróleo | `#073B4A` |
| Secundario, Vía | `#2A7285` |
| Texto, Tinta | `#06252F` |
| Acento, Señal | `#FFC61A` |
| Vapor (fondo claro) | `#E6EFF0` |
| Gris (texto suave) | `#3E5F69` |

| Fuente global | Familia | Peso | Escritorio / celular |
|---|---|---|---|
| H1 | Barlow Semi Condensed | 700 | 117 / 54 px, interlineado 0,9 |
| H2 | Barlow Semi Condensed | 700 | 64 / 36 px, interlineado 1 |
| H3 | Barlow Semi Condensed | 700 | 30 / 24 px, interlineado 1,1 |
| Bajada | Barlow | 400 | 22 / 19 px, interlineado 1,5 |
| Texto | Barlow | 400 | 19 / 18 px, interlineado 1,55 |
| Botón | Barlow Semi Condensed | 600 | 20 px |

Ancho de contenido 1264 px. Margen lateral 88 px en escritorio y 23 px en celular. Aire vertical de sección 120 / 64 px. Radio 4 px en botones y campos. Puntos de quiebre: 820 px (celular) y 1000 px (tramo).

## 2. Página
Use la plantilla de página **Elementor Canvas**, sin el encabezado ni el pie del sitio. Secciones en orden: Encabezado, Bienvenida y formulario, ¿Dónde se le enreda?, Pantalla real, Por qué es distinto, Cómo se empieza, Precio, Preguntas, Cierre y Pie de página.

La portada va en dos columnas (7 y 5). El `.tramo` se oculta en tableta y celular. En celular hay un botón fijo abajo que aparece cuando el formulario sale de la pantalla: con Elementor, un contenedor fijo con efecto de desplazamiento, o el bloque `fijo` de `../assets/js/main.js`.

### Un enlace por anuncio
La misma página abre la pestaña y marca la opción del formulario que correspondan al anuncio:

| Anuncio | Enlace |
|---|---|
| Cotizaciones y pedidos | `?tema=pedidos` |
| Facturas de compra | `?tema=facturas` |
| Compras a proveedores | `?tema=compras` |
| Mensajes de clientes | `?tema=mensajes` |

En WordPress se replica con un widget HTML que lea el parámetro y haga clic en la pestaña.

## 3. Equivalencias
| En el HTML (`data-widget`) | Widget de Elementor |
|---|---|
| `container` | Contenedor flex o grid |
| `heading`, `text-editor`, `button`, `image` | El del mismo nombre |
| `icon-list` (`.puntos`) | Lista de iconos |
| `nested-tabs` | Pestañas anidadas |
| `nested-accordion` | Acordeón |
| `form` | Formulario Pro |

Fondos por clase de sección: `en-petroleo`, `en-vapor`, `en-amarillo`; sin clase es blanco. Los nombres corresponden a los widgets de la versión 3 de Elementor. Antes de empezar, pida al MCP la lista de widgets disponibles y ajuste los que cambien.

## 4. La ruta
Contenedor `.ruta` con un contenedor `.parada` por paso. Cada parada lleva un título H3 y un texto. La parada `es-actual` tiene dentro un contenedor `.placa` con ambos. En `es-decision` el rombo sale solo. La animación de la línea es opcional; sin ella la ruta se ve completa.

## 5. Historias y video
Cada historia es un contenedor `.historia` de dos columnas: un retrato 4:5 y una `.ruta` con la clase `clara` y tres paradas (`es-antes`, sin clase y `es-actual`).

El retrato es un contenedor `.retrato` con la imagen y un título con la clase `.placa-cargo`. Está pensado para cambiarse por un video vertical de una persona real: en el HTML se escribe la dirección del video en `data-video` y aparece el botón «Ver la historia»; en Elementor se usa el widget Video con la misma foto como portada.

Reglas para que la marca se sostenga: una persona por historia, tres frases como máximo, el cargo en la placa amarilla, el mismo tratamiento de color y la ruta como único recurso gráfico. Sin iconos decorativos ni tablas dentro de la historia.

## 6. Antes de publicar el sitio real
- Quitar `noindex, nofollow`, la línea «Propuesta de diseño por CUARSA» y el aviso de datos ficticios y fotos de referencia.
- Conectar el formulario a correo o CRM, con autorización de tratamiento de datos (Ley 1581) y política de privacidad.
- Confirmar los precios publicados con Bitcode.
- Validar con Bitcode los plazos y lo que se afirma de cada proceso.
- Instalar el píxel y la medición del formulario antes de pautar.

`ecorex-elementor.css` está escrito para la estructura de contenedores de Elementor, pero no se ha probado en un WordPress real. Revise la primera ruta que monte antes de repetirla.
