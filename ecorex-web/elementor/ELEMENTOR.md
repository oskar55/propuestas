# ECOREX web completa: montaje en Elementor Pro por MCP

Identidad visual **E · Proceso**, según el ECOREX PACK MARKETING. El HTML es la referencia visual. `mapa.json` trae el contenido por página, sección y widget, con los colores y las fuentes en `tokens`.

## Archivos
- `mapa.json`: las 16 páginas. Cada sección lista sus widgets en orden, con textos, enlaces, imágenes, clases y las palabras con subrayado (`subrayado`).
- `ecorex-elementor.css`: diagrama de flujo, tarjeta de caso, retrato con degradado, etapas, chat y maquetas. Se pega en Ajustes del sitio > CSS personalizado.
- `MEDICION.md`: eventos para GTM, GA4 y Meta Pixel.
- `CREDITOS-FOTOS.md`: autor de cada foto y tratamiento aplicado.
- `../assets/img/logo/`: archivos originales de la carpeta 06 Logo del pack. No los redibuje. WordPress bloquea SVG por defecto: use los PNG del pack o active la carga de SVG.

## 1. Ajustes del sitio (hágalo primero)
| Color global | Valor | Uso |
|---|---|---|
| Niebla | `#F6F8FC` | Fondo principal, cerca del 40 % |
| Azul acero | `#2E4A66` | Textos, botones, nodos completados, cierre y pie |
| Naranja | `#FE5102` | Check, conectores, rombo y subrayado. Nunca como fondo de texto |
| Gris medio | `#4E5D76` | Textos secundarios y etiquetas de formulario |
| Plata | `#A6B1CD` | Solo líneas, bordes y retícula. Nunca texto |
| Naranja acción | `#FDA301` | Paso actual, "Aquí va" y anillo de foco |
| Naranja para texto | `#D94400` | Texto naranja sobre fondo claro y errores |
| Texto sobre acero | `#E6EBF3` | Párrafos sobre azul acero |

| Fuente global | Familia | Peso | Escritorio / celular |
|---|---|---|---|
| Display (H1 del inicio) | Space Grotesk | 700 | 72 / 44 px, interlineado 1,05, espaciado -0,02 em |
| H1 | Space Grotesk | 700 | 48 / 34 px, interlineado 1,06 |
| H2 | Space Grotesk | 700 | 34 / 28 px, interlineado 1,12 |
| H3 | Inter | 600 | 24 / 20 px, interlineado 1,25 |
| Texto | Inter | 400 | 17 px, interlineado 1,55, ancho máximo 680 px |
| Texto pequeño | Inter | 400 | 14 px, interlineado 1,5 |
| Etiqueta | Space Grotesk | 400 | 12 px, mayúsculas, espaciado 0,14 em |
| Botón | Inter | 600 | 16 px |

- **Medidas:** ancho de contenido 1200 px, margen lateral 80 px en escritorio y 20 px en celular, y aire vertical de 112 / 64 px por sección.
- **Radios:** 16 px en tarjetas y 8 px en botones y campos.
- **Puntos de quiebre:** 820 px para celular y 1200 px para el menú.
- **Botón principal:** "Agendar demostración", con fondo acero, texto niebla, flecha naranja y alto mínimo de 48 px. Sobre acero va con fondo blanco y texto acero. Al pasar el cursor se oscurece a `#2A445E`. El foco es un anillo de 2 px en `#FDA301`.
- **Subrayado de marca:** en el widget Título escriba las últimas 2 o 3 palabras clave dentro de `<span class="sub">palabra</span>`, una por palabra. `mapa.json` las trae en `subrayado`. No use el subrayado de texto de Elementor.

## 2. Plantillas del Theme Builder
1. **Encabezado:** contenedor fijo con fondo blanco y línea plata de 1 px abajo. Lleva el logo horizontal en positivo (150 px), el Mega Menu (Productos abre 4 columnas) y el botón.
2. **Pie de página:** fondo azul acero con el logo horizontal en negativo y 4 columnas. Termina con la línea "Propuesta de diseño por CUARSA".
3. **Cierre:** sección azul acero con un botón blanco. Guárdela como plantilla global.
4. **Ficha de producto:** una plantilla para las 9 páginas, con secciones en niebla y blanco alternados, en este orden:
   - Portada (niebla con la clase `reticula`)
   - Historia
   - Cómo se ve
   - En detalle (solo DIAN, Flujos y Mantenimiento)
   - Qué gana
   - Qué lo hace distinto
   - Antes de decidir
   - Productos relacionados
   - Cierre

## 3. Equivalencias
| En el HTML (`data-widget`) | Widget de Elementor |
|---|---|
| `container` | Contenedor (Flexbox o Grid) |
| `heading` | Título, con `<span class="sub">` en las palabras clave |
| `text-editor` | Editor de texto |
| `button` | Botón. Agregue el atributo `data-evento\|agendar` en "Agendar demostración" |
| `image` | Imagen. En los retratos, agregue la clase `retrato` al contenedor |
| `icon-box` | Caja de ícono o botón con flecha |
| `icon-list` | Lista de íconos |
| `nested-accordion` | Acordeón anidado (FAQ) |
| `nested-tabs` | Pestañas anidadas |
| `form` | Formulario de Elementor Pro. Agregue la casilla de aceptación con el enlace a la política |
| `mega-menu` | Menú (Mega Menu) |
| `html` | Widget HTML: copie el `html` de mapa.json |

**Diagrama de flujo, tarjeta de caso y momentos:** use el widget HTML con el HTML de mapa.json (`ol.flujo`, `div.tarjeta-caso`, `ol.momentos`) y el CSS de `ecorex-elementor.css`.
- **Estados de un paso:** `hecho`, `decision`, `actual` y `pendiente`.
- **Límites:** máximo cinco pasos, y la pregunta del rombo de 12 caracteres o menos.
- **Movimiento:** sin `main.js` el diagrama se ve completo; con él, los pasos se completan en orden.

## 4. Marcadores por validar con ECOREX
Los textos con borde naranja punteado (`mark.pendiente`) son datos que faltan:
- el correo de ECOREX
- el valor de los productos adicionales
- los tiempos de soporte
- los textos de seguridad
- la política de tratamiento de datos

El precio y los plazos llevan un comentario `<!-- Validar con ECOREX -->` en el HTML. No publique sin cerrarlos.
