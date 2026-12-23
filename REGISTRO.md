# Registro de cambios: segunda revisión externa (rama `fase5-revision-externa`)

Se edita en la carpeta fuente y se genera. El número es el punto de la lista de 49 que lo pidió. Los nombres de dueño de abajo cambian en esto: las landings de giro que no son de belleza, barbería ni fonda, y la de dentistas, ya se trabajan aquí.

| Fecha | Archivo | Qué cambió | Punto |
|---|---|---|---|
| 22/12/2026 | Carpeta fuente y generador (no se publican) | Fuente nueva con copia de lo publicado, sin archivos de Perla. El generador excluye los de Perla y se detiene si aparece uno. Dirección, medición y lugares de fundador en un solo archivo de configuración | 1, 2, 19, 40, 44 |
| 22/12/2026 | `ventas.js` | Una lista de precios, nombres nuevos, pago inicial y dos totales, mantenimiento opcional, calculadora única, `FUNDADOR.tomados` y `fecha`, diagnóstico que abre la demo con su paquete, sin notas internas. Las ramas que usan las páginas de Perla quedan igual | 3, 10, 11, 13, 16, 17, 19, 22, 36, 45 |
| 22/12/2026 | `main.js`, `analitica.js` | Sin correo personal, notas internas ni escena 3D; el menú deja de marcar Demos al salir de la sección | 24, 45, 46 |
| 22/12/2026 | `index.html` | Orden nuevo, portada con demo de gimnasio y nombre del negocio, dos demos, precios, garantías, equipo; textos del 26 al 28; sin sección de testimonios; `#paquetes` en elemento vacío; `priceRange` | 6, 10 a 13, 18, 23 a 28, 38, 42, 43, 48 |
| 22/12/2026 | `precios.html` | Tres paquetes y tres mantenimientos en tres columnas desde 1,100 px, pago anual, etiqueta Opcional, reporte sin citas, bloque Lo que también debes saber. Se quitó el interruptor de factura porque cada tarjeta muestra los dos totales | 6, 10 a 18, 35, 37 |
| 22/12/2026 | `consultorios-dentales.html`, `plantillas/giros/` (8 páginas) | Rehechas con la estructura de nutriólogos | 4, 5, 28 a 30, 41, 47 |
| 22/12/2026 | `nutriologos/`, `psicologos/` | Precios, condición de fundador, nombres y calculadora | 6, 10, 11, 13, 36 |
| 22/12/2026 | Once demos propias en `plantillas/` | Nombre del negocio, versión de $4,900 y de $14,900, un solo mensaje de WhatsApp; seis demos pasan a Zapopan o Guadalajara; aviso en el horario del gimnasio; Reseñas de ejemplo en la dental | 20, 21, 22, 31 a 34 |
| 22/12/2026 | `plantillas/plantilla.css`, `plantilla.js`, `consulta.js` | Barra nueva, activa solo en las once demos propias | 20 a 22, 32, 33 |
| 22/12/2026 | `plantillas/index.html` | Encabezado y menú del sitio, canónica y etiquetas para compartir. Las tarjetas de giros de Perla no cambian | 23, 41, 47 |
| 22/12/2026 | `sitio.css`, `sitio.js` | Portada, tarjetas, sello, barra fija que se quita mientras se ve el botón de la portada | 15, 16, 24, 25, 46 |
| 22/12/2026 | `terminos.html` | Tres paquetes, tres mantenimientos, montos con factura, garantía por atraso y fecha | 7, 38 |
| 22/12/2026 | `preguntas.html` | Respuesta sobre cambios y nombres de mantenimiento | 8, 13 |
| 22/12/2026 | `aviso-de-privacidad.html` | Se quita el registro del diagnóstico, que está apagado | 44 |
| 22/12/2026 | `nosotros.html` | Se quedan las iniciales; fotos y frases pendientes | 39 |
| 22/12/2026 | `paquetes/*.pdf` | Regenerados: $10,300 y $31,400 el primer año; completa a precio fijo y sin agenda en línea | 9 |
| 22/12/2026 | `sitemap.xml`, `robots.txt`, `_headers`, `security.txt` | Fecha, contacto sin correo personal y permisos sin la escena 3D | 40, 45 |
| 22/12/2026 | `plantillas/img/capturas/`, `plantillas/img/mini/` | Capturas nuevas de las demos | 4, 24 |
| 22/12/2026 | Todo el sitio | Quedan 3 de 5 lugares de fundador; garantía por atraso: $200 por día hábil o anticipo completo | Uli |
| 22/12/2026 | `index.html`, `escena3d.js` | Escena 3D en Cómo trabajamos; menú de 20 negocios en la mini demo; sección "Tu cliente ya te está buscando"; dos preguntas nuevas | Uli |
| 22/12/2026 | Páginas de giro, dentistas incluida | Contador, garantía y prueba de Google con una búsqueda del giro. Dentistas, sin `.html` | Uli |
| 22/12/2026 | `llms.txt` | Precios, plazos y condiciones en texto para asistentes de IA | Uli |
| 22/12/2026 | `plantillas/belleza-catalogo.html` y nueve de `plantillas/giros/` | Solo precios y condiciones: Pro, tres mantenimientos, fundador, garantía y preguntas. Fotos, encabezados y demos no cambian | Uli |
| 22/12/2026 | `paquetes/*.pdf` | Garantía por atraso nueva | Uli |

**Pruebas (22/12/2026).** Revisión automática a 390 y 1366 px de 41 vistas por ancho: sin desborde horizontal ni imágenes rotas. Las herramientas de las once demos responden sin errores. Las 20 páginas de Perla se compararon antes y después a los dos anchos: mismo texto, enlaces y alto.

**Búsqueda del punto 49** (todo lo que no es de Perla):
- `2,500`: 2 resultados, son "$12,500" (pago inicial de la Pro). También sale "72,500" en la dirección de una tipografía de dos demos.
- `24,900`: 0. `antes $5,900`: 0.
- `Precio sin factura`: 1, en `ventas.js`, en la parte que solo usan las páginas de Perla.
- `póliza`: 0 en páginas. En `ventas.js` y `styles.css` queda lo que usan las páginas de Perla.

## Auditoría con subagentes (22/12/2026)

La tabla de arriba la hizo la sesión principal, sin subagentes. Después, explorador (Haiku) ubicó pendientes y enlaces, revisor (Opus) comparó el código con los 49 puntos, desarrollador (Sonnet) corrigió y la sesión principal revisó el diff y las páginas. Desde aquí la página de dentistas tampoco se toca.

| Fecha | Archivo | Qué cambió | Punto | Encontró | Hizo |
|---|---|---|---|---|---|
| 22/12/2026 | `plantillas/inmobiliaria.html`, `plantilla.js` | La versión de $4,900 ya no muestra buscador, filtro ni "Calcular mensualidad" | 21 | revisor | desarrollador |
| 22/12/2026 | `plantillas/salon-eventos.html`, `nutriologo.html`, `psicologo.html` | En la versión de $4,900, la portada (y el cierre en nutriólogo y psicólogo) ya no promete la herramienta | 21 | revisor | desarrollador |
| 22/12/2026 | Diez demos propias (todas menos la dental) | Listas para medir con Google y Cloudflare; sigue apagado | 44 | revisor | desarrollador |
| 22/12/2026 | `analitica.js` y su versión en las demos | La demo incrustada en el inicio no cuenta como visita de Google | 44 | desarrollador | sesión principal |
| 22/12/2026 | Generador y script de PDF (no se publican) | Con 5 lugares de fundador tomados, el PDF también cambia a $5,900 y no se altera el precio de ejemplo del gimnasio | 19 | revisor | desarrollador |
| 22/12/2026 | `paquetes/pagina-completa.pdf` | El alta en Google Maps pasa del día 9 al 14, como dice Precios | 9 | revisor | desarrollador; PDF generado por la sesión principal |
| 22/12/2026 | `precios.html`, `preguntas.html` | Fuera "con un costo mensual fijo" y "según lo que agregues", que contradecían el mantenimiento opcional y el precio fijo | 12, 13 | revisor | desarrollador |
| 22/12/2026 | `analitica.js` y generador | Medición de visitas de Cloudflare encendida, sin cookies. No cuenta la demo incrustada en el inicio ni las pruebas locales. No mide las páginas de Perla ni la demo dental | 44 | Uli dio el token | sesión principal |
| 22/12/2026 | `index.html`, `<head>` | Etiqueta de verificación de Google Search Console | Pedido de Uli | Uli dio la etiqueta | sesión principal |
| 22/12/2026 | `analitica.js`, `aviso-de-privacidad.html` | Google Analytics encendido: visitas, clics a WhatsApp, "La quiero", diagnóstico y cotizar. El aviso ya lo nombra como activo | 44 | Uli dio el ID | sesión principal |
| 22/12/2026 | `sitemap.xml` y canónica, `og:url` y datos estructurados de las páginas propias | Direcciones sin `.html`, como las sirve Cloudflare | 40, 41 | Claude del navegador (Search Console) | sesión principal |

**Pruebas.** 41 vistas a 390 y a 1366 px, sin errores nuevos; las cuatro demos corregidas se abrieron en sus dos versiones. Las 20 páginas de Perla conservan texto, enlaces y alto (solo cambia el letrero de abierto o cerrado, por la hora). Página y demo de dentistas sin cambios.

**Sin corregir, por ser de dentistas:** `plantillas/consultorio-dental.html` no está lista para medir (44).

## Sugerencias para Perla (22/12/2026)

- **Urgente:** belleza, barbería y fonda siguen con la lista vieja ("antes $5,900", completa de $14,900 a $24,900, Crecimiento a $2,500). La vigente es $4,900 / $14,900 / $25,000 y mantenimiento de $450 / $1,500 / $3,000.
- Sus demos sugieren la básica y enseñan la herramienta de la completa. Se puede usar la barra nueva (`demo-bar-2`) con `data-extra` en las secciones de la completa.
- La fonda está en Puebla; el resto del sitio, en Guadalajara y Zapopan.
- Cambiar "póliza" por "mantenimiento" y quitar "alojar por tu cuenta".
- Sus páginas usan el menú y encabezado anteriores.
- Los diseños por especialidad son un acierto; conviene conservarlos.

---

# Registro de cambios: revisión externa (rama `fase4-revision`)

Formato: fecha · archivo y sección · qué cambió · por qué (punto de la lista o dato en que se basa).

## Quién es dueño de qué (para no tocar lo de otros)

- **De Perla (no se tocan; van a "Sugerencias para Perla"):** todo lo de belleza (`plantillas/belleza-catalogo.*`, `belleza.*`, `estetica*`, `barberia`, `unas`, `pestanas`, `cabello`, `coloracion`, `extensiones-cabello`, `maquillaje`), la fonda (`plantillas/restaurante.html`, `menu-fonda.css`, `plantillas/giros/restaurante.html`), las landings `plantillas/giros/*.html` (las creó ella en `8933534`), `gimnasio`, `premium-v40.css`, `experiencia*` y `rutas.js`. `plantillas/giros/salon-eventos.html` lo hizo Ulises, pero copia el diseño y el código de las landings de Perla: se trata como suyo, por la regla "si no estás seguro, trátala como suya".
- **De Uli (no se toca):** `consultorios-dentales.html` y `plantillas/consultorio-dental.html`.
- **Se trabaja aquí:** `index.html`, `precios.html`, `nosotros.html`, `preguntas.html`, `aviso-de-privacidad.html`, `terminos.html`, `404.html`, `nutriologos/`, `psicologos/`, `sitio.css`, `sitio.js`, `main.js` y `ventas.js` (estos dos los comparten todas las páginas: los cambios se limitan al sitio nuevo con `data-sitio="2"` para no alterar las páginas de Perla ni la de dentistas), demos nuevas de nutriólogo y psicólogo, `_headers`, `_redirects`, `sitemap.xml`, `robots.txt`.

## 0. Inventario antes de empezar (21/12/2026)

**[PENDIENTE] encontrados**
- `index.html`, `precios.html`, `nosotros.html`, `preguntas.html`, `aviso-de-privacidad.html`, `404.html`, `nutriologos/`, `psicologos/`: token de Cloudflare Web Analytics (comentado).
- `index.html`: dominio propio (canonical, og:url, JSON-LD); primer testimonio real (sección `#opiniones` oculta); enlace de agenda.
- `nosotros.html`: confirmar roles; foto y frase de cada socio (frases ocultas, fotos con monograma); enlace de agenda.
- `aviso-de-privacidad.html`: revisar con abogado o contador.
- `nutriologos/` y `psicologos/`: demo del giro.
- `ventas.js`: demo de nutriólogo y psicólogo.

**[DECISIÓN SOCIOS] encontrados**
- `precios.html` y `ventas.js`: póliza solo de hosting y dominio (tarjeta `#poliza-hosting` oculta, sin nombre ni precio).

**TODO**: ninguno.

**Secciones ocultas**: `#opiniones` (index), frases de socios (nosotros), `#poliza-hosting` (precios). El resto de `hidden` son estados que llena el JS (horario abierto o cerrado, resultado del diagnóstico, filtros).

**Texto de ejemplo** (rotulado como tal, se queda): negocios, precios, reseñas y cédulas de las demos; reporte mensual 312 / 41 / 9 en Precios.

**Enlaces rotos**
- `404.html`: todas las rutas empiezan con `/`. En GitHub Pages el sitio vive en `/andamio-web/`, así que en la 404 no cargaban estilos, scripts ni enlaces.
- `nosotros.html`: `img/equipo/…webp` es la ruta de ejemplo dentro de un comentario para las fotos pendientes (no es un enlace real).

**Correo personal a la vista** en: `index.html`, `precios.html`, `nosotros.html`, `preguntas.html`, `aviso-de-privacidad.html`, `terminos.html`, `404.html`, `nutriologos/`, `psicologos/` y `main.js` (constante `CORREO_ANDAMIO`, que usan también las páginas de Perla y la de dentistas).

**Pendientes que se pudieron llenar con datos del repositorio**: demos de nutriólogo y psicólogo (se crean con la estructura de las demos existentes). Los demás piden datos que no existen (fotos, frases, agenda, testimonios, token, dominio, correo de Andamio): se quedan como [PENDIENTE].

## Cambios

| Fecha | Archivo y sección | Qué cambió | Por qué |
|---|---|---|---|
| 21/12/2026 | `ventas.js`, bloque "Sitio nuevo" | Constantes `V2`, `SUGERIDA`, `MES_INCLUIDO` y una sola función `totalAnoV2()` para los tres paquetes y las tres pólizas; `bloquePrecio`, `resumenPrecio` y `totalPrimerAno` las usan solo con `data-sitio="2"` | Punto 2: totales calculados en un solo lugar; las páginas de Perla y la de dentistas siguen con los precios de antes |
| 21/12/2026 | `ventas.js`, diagnóstico | En el sitio nuevo: "herramienta" recomienda la completa en todos los giros, "agenda en línea" recomienda la Pro; giro "Otro negocio" con campo de texto que llega al WhatsApp | Puntos 3 y 6 |
| 21/12/2026 | `ventas.js`, calculadora `data-con-poliza` | Con `data-con-poliza="Completa"` usa el total del primer año del paquete con su póliza sugerida | Punto 9 |
| 21/12/2026 | `index.html`, encabezado | Se recuperó del commit `ebf7ceb` la escena 3D (`.hero-stage`, `canvas#stack3d`, imagen fija de capas) y va en la mitad derecha; CSP del inicio permite three.js y `blob:` | Punto 4 |
| 21/12/2026 | `main.js`, escena 3D | En el sitio nuevo three.js solo se descarga con pantalla de 800 px o más, sin "reducir movimiento" y después de que la página cargó; si no, se queda la imagen fija | Punto 4: no retrasar la carga |
| 21/12/2026 | `sitio.css`, encabezado 3D | En celular va debajo de los botones, más chica y fija; un solo interlineado (1.08) para todos los títulos grandes | Punto 4 |
| 21/12/2026 | `index.html`, `#demos` | Las cuatro tarjetas dicen "Así queda la completa de $14,900" (gimnasio y restaurante incluidos); en celular usan captura de celular de cada demo (`<picture>`) | Puntos 3 y 9 |
| 21/12/2026 | `index.html`, `#plantillas` | Etiqueta corta e idéntica en todas las tarjetas: "Básica $4,900 · Con su herramienta $14,900"; nutriólogo y psicólogo con foto de su demo | Puntos 3 y 7 |
| 21/12/2026 | `index.html`, diagnóstico | Iconos de línea Lucide (24 px, trazo 2, color de marca, `aria-hidden`) en el paso 1; tarjeta "Otro negocio" con campo de texto; enlace al aviso de privacidad; el radio oculto ya no mueve la página al tocar | Punto 6 |
| 21/12/2026 | `index.html`, `#precio` | Resumen con tres paquetes (Básica, Completa recomendada, Pro), icono `mini-stack` y pegatina recuperados de `ebf7ceb`, acento por paquete y total del primer año con su póliza sugerida; el detalle vive en Precios | Puntos 1, 2 y 5 |
| 21/12/2026 | `index.html`, celular | Barra fija de WhatsApp abajo | Punto 9 |
| 21/12/2026 | `index.html`, `<head>` | Preguntas en datos estructurados (FAQPage) y lugar comentado para la verificación de Search Console | Puntos 10 y 11-D |
| 21/12/2026 | Todas las páginas del sitio nuevo | Correo personal fuera del pie (queda `[PENDIENTE: correo de Andamio Estudio]`); "Pide una llamada de 20 minutos"; "Cotizar" va siempre a WhatsApp con respaldo `nosotros.html#contacto`; canonical y og:url a `https://andamio-estudio.pages.dev/`; CSP permite GA4; se carga `analitica.js` | Puntos 9, 10 y 11 |
| 21/12/2026 | `aviso-de-privacidad.html`, `terminos.html` | El contacto pasa a WhatsApp; el aviso menciona Google Analytics 4, sus cookies y cómo bloquearlas; sigue marcado `[PENDIENTE: revisar con abogado o contador]` | Punto 10 |
| 21/12/2026 | `precios.html` | Tres paquetes y tres pólizas en secciones separadas, con el mismo acento por paquete y su póliza; texto "Hay tres pólizas"; tabla del primer año con los mismos meses que las tarjetas; pago anual (12 por 10); se quitó "alojar tu página por tu cuenta"; lista "Qué debe incluir tu cotización"; datos estructurados con las seis ofertas y migas; aviso en código de que la hora de cambios ($450) cuesta igual que la póliza Básica ($450) | Punto 2 y 8 |
| 21/12/2026 | `plantillas/nutriologo.html`, `plantillas/psicologo.html`, `consulta.js`, `consulta.css` (nuevos) | Demos con barra "Demo de …", negocio ficticio en Guadalajara, "Negocio y precios de ejemplo", "La quiero", ilustraciones marcadas como tales y herramienta que arma el mensaje de WhatsApp. Psicólogo: enfoque, con quién trabaja, primera sesión, confidencialidad, aviso de que no es para emergencias (911) y `[PENDIENTE: línea de crisis verificada para México]`; no pide motivo ni datos de salud | Punto 7 |
| 21/12/2026 | `nutriologos/`, `psicologos/` | Teléfono con la demo en el encabezado; camino del paciente en 5 pasos con capturas de la demo; calculadora con el total de la completa + Presencia; completa a $14,900 fijo; sin "alojarla por tu cuenta"; migas y Pro en datos estructurados | Puntos 3, 7, 8 y 9 |
| 21/12/2026 | `plantillas/index.html` | Se agregan nutriólogo y psicólogo a la lista de giros | Punto 7 |
| 21/12/2026 | `analitica.js` (nuevo), `ventas.js` | GA4 listo pero apagado (`GA_ID` vacío, `[PENDIENTE: ID G-XXXXXXX]`); carga después de la página; eventos `clic_whatsapp` (giro y paquete), `clic_la_quiero`, `diagnostico_listo`, `clic_cotizar` | Punto 11-C |
| 21/12/2026 | `404.html`, `_redirects` | Rutas relativas con `<base href="/andamio-web/">` para GitHub Pages y regla `/andamio-web/* /:splat 301` para Cloudflare | Puntos 10 y 11-B |
| 21/12/2026 | `_headers` | CSP estricta que junta lo que piden todas las páginas (GA4, three.js, hashes de las demos), además de HSTS, nosniff, Referrer-Policy y Permissions-Policy | Punto 11-B |
| 21/12/2026 | `sitemap.xml`, `robots.txt` | Dirección final de Cloudflare Pages | Punto 10 |
| 21/12/2026 | `main.js`, `CORREO_ANDAMIO` | Se deja igual (lo usan las páginas de Perla y la de dentistas) con nota `[PENDIENTE]` | Regla de no tocar páginas ajenas |
| 21/12/2026 | `plantillas/img/capturas/`, `plantillas/img/mini/` | Capturas WebP de celular (390 px) y escritorio de las demos, tomadas con Chrome | Puntos 8 y 9 |
| 21/12/2026 | GitHub Pages (paso A) | Rama unida a `main` (`fbc4760`) y publicada. En vivo responden 200: inicio, Precios, nutriólogos, psicólogos, las seis demos revisadas, dentistas, lista de giros y `analitica.js`; una ruta inexistente da 404 con estilos y enlaces correctos; totales del inicio $10,300 / $31,400 / $61,000; sin errores en consola | Punto 11-A. Cloudflare (paso B) espera la revisión de los socios |
| 22/12/2026 | Fase 6: inicio y precios | Primera pantalla con selector, nombre y "Ver mi demo"; fuera la escena 3D (`escena3d.js`), las dos demos sueltas y los giros sueltos (ahora en el pie). Precios: tres paquetes primero y lo demás en secciones que se abren | Pedido de Uli, fase 1 |
| 22/12/2026 | Fase 6: `ventas.js`, tarjetas | Lugares de fundador en 0 tomados, solo en la tarjeta de la Básica; total en grande, para quién es, total del primer año, mensaje de WhatsApp de ejemplo y aviso de que la Pro no tiene demo | Todavía no hay clientes |
| 22/12/2026 | Fase 6: demos y calculadora | "Ver la de $14,900" baja a la herramienta; la calculadora de gimnasio dice cuántos socios son | Pedido de Uli, fase 1 |
| 22/12/2026 | Fase 6: SEO | 7 páginas más en `sitemap.xml`, enlaces sin `.html`, títulos nuevos, un solo H1 por página, `favicon.ico` y base `/` en `404.html` | Pedido de Uli, fase 1 |
| 22/12/2026 | Páginas de Perla | No se editaron. Su HTML todavía trae "Quedan 3 de 5"; `ventas.js` lo cambia a "Quedan 5 lugares de 5" al abrir la página | Regla de no tocar páginas ajenas |
| 22/12/2026 | Inicio: caso real | Colornauta (imprenta) con capturas, lo que hace su página y enlace | Es una página nuestra en línea. Lleva un extracto de su reseña, sin las frases de precio, y la nota de que el proyecto no se cobró |
| 22/12/2026 | Páginas de venta de Perla | Lugares de fundador, garantía y versión de `ventas.js` y `styles.css` al día en el HTML, con `precios_perla.py` | Autorizado por Uli; el HTML decía "Quedan 3 de 5" |
| 22/12/2026 | Precios: Al día | Dice visitas y toques al botón de WhatsApp, no mensajes recibidos | Es lo que mide el reporte |
| 22/12/2026 | Nosotros y precios | Quién contesta WhatsApp, trabajo a distancia y cómo se paga el dominio, sin cifra | Uli lo dejó a criterio; el precio del dominio varía mucho entre empresas |
| 22/12/2026 | `consultorios-medicos.html` | Página de venta para médicos y consultorios, con ilustración y sin demo | Pedido de Uli, fase 2. No hay demo médica y no se usa la dental |
| 22/12/2026 | `guias/` | Índice y tres guías: costo, cotización y Google Maps. Los pasos de Maps se cotejaron con la ayuda oficial de Google | Pedido de Uli, fase 2 |
| 22/12/2026 | Precios | La lista de la cotización pasó a su guía; quedaron dos enlaces en `#cotizacion` | Pedido de Uli, fase 2 |
| 22/12/2026 | Enlaces | Guías en los pies, enlaces en precios y en las preguntas del inicio, Médicos en giros, sitemap (33 direcciones), `llms.txt`, `/medicos` y `/doctores` | Pedido de Uli, fase 2 |
| 23/12/2026 | `muestras/` (nuevo) y `_headers` | Diez muestras de la página básica para consultorios. Datos de su ficha pública de Google Maps; fotos de ejemplo de Unsplash y Pexels con licencia gratuita, en `muestras/img/fotos/` (identificadores: 6502343 1704455306251-b4634215d98f 1643916800611-1302e8d27c38 3845551 6502301 6627352 1704455306925-1401c3012117 1609207825181-52d3214556dd 5355730 5355838 1734518352260-acb18b3f1e9c 1642844744022-d76a9af3711a 3845627 1616391182219-e080b4d1043a 1720685193964-4529228a33c1 28407749 8260438 1631051103633-24959376b92d 1777793636393-a0fec488f3fb 19328507); precios, cédula y escuela como espacios por llenar; no se indexan ni van en el sitemap ni se enlazan desde el sitio | Pedido de Uli. Si alguien pide quitar la suya, se borran su `.html` y su imagen en `muestras/img/` |

## No hecho (y por qué)

- **Demo del gimnasio dice Hermosillo**: `plantillas/gimnasio.html` es de Perla. Va a sugerencias.
- **"Alojar por tu cuenta"** sigue en `consultorios-dentales.html` (de Uli), en `plantillas/giros/*.html` y en `belleza-catalogo.html` (de Perla).
- **Páginas de Perla y dentistas** siguen con los precios anteriores (completa en rango, Crecimiento $2,500), porque `ventas.js` solo cambia en el sitio nuevo.
- **Colores de acento por paquete**: no existían en el historial de git. Se usaron los del logo: cobalto (Básica), amarillo (Completa), tinta (Pro).
- **Calificación de PageSpeed**: no se publica ninguna cifra hasta medirla en vivo.
- **Franja de menciones en medios y videos de testimonio**: no hay contenido real; sigue oculta (`#opiniones`).
- **Más giros**: esperan `[DECISIÓN SOCIOS]`.
- **PDF de paquetes**: siguen con los precios anteriores. `[PENDIENTE: regenerar con docs/paquetes-pdf/hacer_pdf.py]`, que no se publica.

## Sugerencias para Perla

Los precios de sus páginas de venta ya se actualizaron el 22/12/2026 con permiso de Uli. Las sugerencias de precio de abajo quedan como historial.

- `plantillas/gimnasio.html`: cambiar "Hermosillo" por una colonia de Guadalajara (por ejemplo, Providencia), para que coincida con el resto del sitio.
- `plantillas/giros/*.html` y `belleza-catalogo.html`:
  - quitar "si prefieres no contratar una póliza, puedes alojar tu página por tu cuenta";
  - poner la completa a $14,900 fijo y Crecimiento a $3,000;
  - mencionar la póliza Básica de $450.
  - Así sus páginas dicen lo mismo que Precios.
- Las tarjetas con herramienta deberían decir "Así queda la completa de $14,900" (el gimnasio y la fonda hoy dicen "básica").
- Para que su calculadora use el total con la póliza sugerida, basta con `data-con-poliza="Completa"` en el formulario.
