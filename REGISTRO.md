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

- `plantillas/gimnasio.html`: cambiar "Hermosillo" por una colonia de Guadalajara (por ejemplo, Providencia), para que coincida con el resto del sitio.
- `plantillas/giros/*.html` y `belleza-catalogo.html`:
  - quitar "si prefieres no contratar una póliza, puedes alojar tu página por tu cuenta";
  - poner la completa a $14,900 fijo y Crecimiento a $3,000;
  - mencionar la póliza Básica de $450.
  - Así sus páginas dicen lo mismo que Precios.
- Las tarjetas con herramienta deberían decir "Así queda la completa de $14,900" (el gimnasio y la fonda hoy dicen "básica").
- Para que su calculadora use el total con la póliza sugerida, basta con `data-con-poliza="Completa"` en el formulario.
