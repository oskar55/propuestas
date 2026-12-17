# ECOREX web completa: montaje en Elementor Pro por MCP

Este documento está escrito para la persona o el agente que va a reconstruir la demo en WordPress. El HTML es la referencia visual. `mapa.json` trae el contenido por página, sección y widget.

## Archivos
- `mapa.json`: 15 páginas. Cada sección lista sus widgets en orden, con textos, enlaces, imágenes y clases. No es una plantilla importable de Elementor: es la fuente de contenido para crearlas.
- `ecorex-elementor.css`: la ruta y las etapas, que no existen como control nativo. Se pega en Ajustes del sitio > CSS personalizado.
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
| H1 inicio | Barlow Semi Condensed | 700 | 140 / 58 px, interlineado 0,9 |
| H1 páginas | Barlow Semi Condensed | 700 | 86 / 46 px, interlineado 0,94 |
| H2 | Barlow Semi Condensed | 700 | 64 / 36 px, interlineado 1 |
| H3 | Barlow Semi Condensed | 700 | 30 / 24 px, interlineado 1,1 |
| Bajada | Barlow | 400 | 22 / 19 px, interlineado 1,5 |
| Texto | Barlow | 400 | 19 / 18 px, interlineado 1,55 |
| Botón | Barlow Semi Condensed | 600 | 20 px |

Ancho de contenido 1264 px. Margen lateral 88 px en escritorio y 23 px en celular. Aire vertical de sección 120 / 64 px. Radio 4 px en botones y campos. Puntos de quiebre: 820 px (celular) y 1200 px (menú).

## 2. Plantillas del Theme Builder
1. **Encabezado**: contenedor fijo, fondo Petróleo, alto 84 px. Logo + Mega Menu (Productos abre un panel de 4 columnas) + botón.
2. **Pie de página**: fondo Tinta, 4 columnas.
3. **Cierre**: guárdelo como plantilla global; se repite en todas las páginas menos Contacto.
4. **Ficha de producto**: una sola plantilla para las 9 páginas. Orden: Portada, Historia, Cómo se ve, En detalle (solo DIAN, Flujos y Mantenimiento), Qué gana, Qué lo hace distinto, Antes de decidir, Productos relacionados, Cierre.

## 3. Equivalencias
| En el HTML (`data-widget`) | Widget de Elementor |
|---|---|
| `container` | Contenedor flex o grid |
| `heading`, `text-editor`, `button`, `image` | El del mismo nombre |
| `icon-list` (`.puntos`) | Lista de iconos |
| `icon-box` (`.destino`) | Contenedor con enlace: título, texto y flecha |
| `nested-tabs` | Pestañas anidadas |
| `nested-accordion` | Acordeón |
| `form` | Formulario Pro |
| `mega-menu` | Menú |
| `html` (tablas y maquetas) | HTML, pegando también las reglas `.tabla` y `.maqueta` de `../assets/css/styles.css` |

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
- Validar con Bitcode los textos de Seguridad y datos, los plazos por producto y el estado de Requerimientos y compras.

`ecorex-elementor.css` está escrito para la estructura de contenedores de Elementor, pero no se ha probado en un WordPress real. Revise la primera ruta que monte antes de repetirla.
