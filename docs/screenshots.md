# Plan de capturas para CyberGems

Estado: plan de producción **activo desde el 2026-11-27**, **actualizado el 2026-12-07**. Las 11 apps publicadas muestran capturas reales EN/ES: 90 archivos WebP en `public/screenshots/`. CyberFiles conserva 2 borradores validados en `docs/draft-screenshots/`; CyberWords no tiene capturas. El piloto rechazado de CyberFeeds se retiró y se rehízo. Quedan pendientes las tres apps sin ficha pública, la cobertura multi-tema y las ilustraciones de las wikis.

**Lo que cambió el 2026-12-07:** CyberPDF pasó a ficha pública, así que sus dos borradores validados se promovieron a `public/screenshots/cyberpdf/` y se retiraron de `docs/draft-screenshots/`. El sitio queda con **11 apps publicadas** y 90 WebP; los borradores bajan a 2, ambos de CyberFiles.

**Lo que cambió el 2026-12-01:** la suite pasó de 12 a **14 apps con README público** al hacerse público CyberPDF y publicarse CyberWords (`v0.1.0`, pre-release, con README y wiki bilingües). El plan incorpora las dos, con vista principal definida y producción diferida, y corrige los recuentos: 28 README, 14 JSON de apps en el sitio (10 con ficha publicada; CyberWords tiene ficha sin publicar) y 40 imágenes potenciales. CyberPDF ya tenía dos borradores validados en `docs/draft-screenshots/cyberpdf/`; CyberWords no tiene capturas. Al revisar el documento se comprobó además que las dos primeras entregas ya se publicaron el 2026-11-27 para las 10 apps del sitio, así que el plan pasa de «en espera» a **activo con entregas realizadas**; lo que falta son las cuatro apps sin ficha y los pendientes del final.

**Lo que cambió el 2026-11-16:** las adaptaciones del sitio que este plan exigía antes de producir nada **quedan aplicadas** («Adaptaciones del sitio aplicadas»): captura por idioma en los datos y en el CMS, presentación sin recorte con pie y ampliación accesible, y el aviso visible en las fichas. El bloqueo técnico desaparece; el único condicionante que queda es la estabilidad de las interfaces.

El estado descrito se comprobó **contra el código el 2026-11-15**: los JSON de apps con `screenshot: null`, `public/screenshots/` con solo `.gitkeep`, el CMS en Sveltia 0.216.1 con un único campo `screenshot` de tipo `file`, `shotSrc` y el marco `aspect-video` / `object-cover` en `AppPage.astro`, y los README con su sección «Screenshots / Capturas» en placeholder. Las adaptaciones que entonces eran pendientes ya están aplicadas (véase más abajo). **El 2026-12-01 se verificó de nuevo el recuento contra la API de GitHub y el repositorio del sitio: 14 apps públicas con README, 28 README, 13 JSON de apps y 10 publicadas; 88 WebP publicados y 4 borradores.** Varias afirmaciones de estado escritas en noviembre quedaron desactualizadas y se corrigen en esta revisión; el proceso descrito sigue siendo válido.

Documento interno de `CyberGems/CyberGems.github.io`. Desde el 2026-11-07 los README de la suite llevan una sección «Screenshots / Capturas» con «Coming soon...» / «Próximamente...» y un comentario HTML invisible que apunta aquí; desde el 2026-12-01 son 28 (14 apps × EN/ES). El emoji de esa sección es `🖼️`, no `📸`: `📸` es el emoji de identidad de CyberSnap y en su TOC quedarían dos cámaras seguidas. Rellenar la sección consiste en sustituir la cita, sin cambiar el título ni la entrada del TOC.

## Momento de producción

Todas las apps han pasado por una fase larga de transformación y perfeccionamiento de sus interfaces. Actualizar capturas en cada release añadiría trabajo innecesario y dejaría imágenes obsoletas. El plan se reanudó el **2026-11-27**: las 10 apps publicadas ya tienen su pareja EN/ES y sus vistas de detalle. Las cuatro apps sin ficha pública mantienen el placeholder «Coming soon...» / «Próximamente...» en sus README y no se fijan imágenes hasta que tengan versión estable y página en el sitio.

**La condición no se cumplía entonces, y se podía medir.** Entre el 2026-11-07 y el 2026-11-15 publicaron versión **8 de las 12 apps que había entonces**: CyberPaste `v1.31.0` (11-nov), CyberFiles `v0.9.0` (12-nov), CyberWall `v2.5.0` (13-nov), CyberClock `v1.16.1` y CyberLauncher `v1.15.0` (14-nov), y CyberSnap `v1.25.1`, CyberViewer `v1.23.0` y CyberFeeds `v1.32.0` (15-nov). Las cuatro que no se movieron en esa ventana son CyberTray (`v1.9.0`, 30-oct), CyberNotes (`v1.19.0`, 6-nov), CyberManager (`v1.7.0`, 16-oct) y CyberGo (`v0.1.0-alpha.5`, 20-oct). Con ese ritmo, un lote de 40 imágenes iniciado hoy quedaría anticuado en la mayoría de las apps antes de terminarlo.

Cuando llegue ese momento, revalidar versiones, idiomas disponibles, capturas de ejemplo y este documento antes de producir nada. Las «Adaptaciones del sitio pendientes» siguen siendo un prerrequisito para la primera entrega, no una tarea que obligue a fabricar imágenes antes de tiempo.

## Alcance y estado real

- La suite tiene **14 apps con README público** (verificado el 2026-12-01 contra la API de GitHub). En el sitio hay **11 apps publicadas** (`apps = appEntries.filter(app => app.published)`), con CyberPDF incorporada el 2026-12-07. Tres quedan fuera de las fichas: **CyberGo** (`published: false`, pre-release en el momento de esa revisión; consultar `releases/latest` para la versión actual), **CyberFiles** (`published: false`, solo banner en `banner-apps.json`, último tag `v0.12.0`) y **CyberWords** (público desde el 2026-12-01, `v0.1.0` pre-release, con ficha sin publicar). Las versiones citadas antes para CyberGo y CyberFiles estaban desactualizadas.
- Preparar las mismas vistas en español e inglés, capturadas desde la interfaz de cada app.
- El sitio es **bilingüe desde sus orígenes** (2-sep-2026): `/apps/<slug>/` y `/es/apps/<slug>/` sirven la misma ficha con `lang="en"` y `lang="es"`, y las rutas `/es/docs/...` existen para las 11 apps publicadas. Una captura publicada aparece, por tanto, en la página EN y en la página ES de la misma app: el par de idiomas no es un requisito opcional del sitio, es la mitad de cada entrega.
- Las wikis de la suite están **completamente bilingües desde el 15-nov-2026** (179 páginas `-es` en las 14 wikis, medidas en los clones locales el 2026-12-01; CyberWords aporta 13 y se publicó ese mismo día). Los README en español enlazan ya a la guía `-es` y a las rutas `/es/` del sitio, de modo que la galería de capturas debe seguir esa misma línea: cada vista necesita su versión en español.
- **Primera entrega — completada el 2026-11-27:** 10 vistas principales, una por app publicada, con **20 imágenes finales** EN/ES.
- **Segunda entrega — completada el 2026-11-27:** 6 vistas de detalle, con **12 imágenes adicionales** como mínimo. El total publicado hoy es de 90 WebP, porque CyberSnap, CyberLauncher y otras apps añadieron vistas extra. Publicar solo cuando aporten algo distinto de la principal y la función exista en la versión estable.
- **CyberFiles, CyberPDF, CyberGo y CyberWords entran en el alcance**, con su vista definida más abajo, pero su producción queda **diferida**: no conviene fijar parejas EN/ES de una interfaz alpha o sin ficha pública, porque quedarían obsoletas en cuanto se publique. Se capturan cuando tengan versión estable y página en el sitio. CyberPDF tiene ya dos borradores validados; CyberWords no tiene ninguno. Con todo publicado, el total sería 28 principales + 12 detalles = 40 imágenes.
- El piloto **CyberFeeds se rehízo desde cero** con pareja EN/ES antes de producir la tanda; la captura anterior fue rechazada y retirada. Hoy tiene `main`, `reader` y `welcome` en ambos idiomas.
- **Estado del sitio hoy:** las 11 apps publicadas tienen `screenshot` con par EN/ES y muestran imágenes reales; las tres sin publicar siguen con `null`. El aviso «Ilustración conceptual arriba — capturas reales próximamente.» solo aparece en las fichas que aún no tienen imagen, para que el bloque conceptual no se confunda con una captura.
- **Prerrequisito:** terminar antes de producir imágenes las «Adaptaciones del sitio pendientes». Con el código actual, una captura de ventana completa se recorta y se sirve igual en ambos idiomas; producir el lote primero obligaría a rehacerlo.

## Qué mostrar

| App | Principal, primera entrega | Detalle, segunda entrega | Estado |
| --- | --- | --- | --- |
| CyberFeeds | Carpetas y fuentes a la izquierda, lista con artículos y lector abierto con contenido legible. | No es necesario para la primera tanda. | **Publicada — capturas publicadas** |
| CyberSnap | Editor de anotaciones con una captura de demo, dos flechas, un recuadro y un texto breve. Mantener las herramientas visibles. | Resultado de OCR con el texto reconocido y sus controles visibles. | Publicada |
| CyberPaste | Historial con texto, código, imagen, URL y archivo; carpetas y un clip fijado visibles. | Visor de un clip de imagen con su texto OCR. | Publicada |
| CyberNotes | Carpetas de colores, varias notas y pestañas; una nota abierta con título, lista y un bloque de código breve. | Una nota flotante junto a la ventana principal. | Publicada |
| CyberManager | Lista de procesos, columnas de consumo y gráficas de CPU/memoria con actividad real moderada. | Vista de rendimiento de discos con sus gráficas y métricas. | Publicada |
| CyberViewer | Una imagen propia o autorizada grande, miniaturas de la carpeta y controles de visualización visibles. | No es necesario para la primera tanda. | Publicada |
| CyberLauncher | Una búsqueda corta con resultados reconocibles y categorías visibles. Si CyberBot está activo, conservar un mensaje breve en el idioma de la toma. | No es necesario para la primera tanda. | Publicada |
| CyberTray | Estantería con accesos a apps, carpetas y enlaces, categorías y el estado del sistema visible. | No es necesario para la primera tanda. | Publicada |
| CyberWall | Panel de actividad con conexiones y decisiones de permiso o bloqueo reconocibles en un entorno de demo. | Detalle publicado: Monitor de tráfico, registro de conexiones y menú de bandeja. | Publicada |
| CyberClock | Modo completo maximizado usando siempre la esfera analógica predeterminada (`clockDesign: 1`, **Segments / Segmentos**), con el reloj como protagonista y los controles de sus herramientas visibles. | Una composición de dos o tres widgets flotantes reales, por ejemplo temporizador, cronómetro y calendario. | Publicada |
| CyberFiles | Doble panel con pestañas independientes, árbol de ubicaciones, barra de direcciones y vista de detalles con columnas; una selección o transferencia entre paneles visible. | A decidir cuando se publique. | **Diferida** — sin ficha pública |
| CyberGo | Lista o calendario con tareas y eventos de demo, grupos y colores, y Quick Add con una frase natural visible en el idioma de la toma. | A decidir cuando se publique. | **Diferida** — alpha |
| CyberPDF | Lector con el PDF de Proyecto Orión abierto, marcadores personales e índice en el panel lateral y un resaltado amarillo guardado visible. | No es necesario para la primera tanda. | **Publicada — capturas publicadas** |
| CyberWords | Panel junto al cursor sobre una palabra de un documento de Proyecto Orión, con la ficha abierta y traducción, definiciones y sinónimos legibles en el idioma de la toma. | A decidir cuando se publique. | **Diferida** — sin ficha pública ni capturas; pre-release |

Las 6 vistas de detalle de la segunda entrega son, por ahora, las de CyberSnap, CyberPaste, CyberNotes, CyberManager, CyberWall y CyberClock. Las de las apps diferidas se decidirán al publicarlas. «Publicada» se refiere a la ficha de la app en el sitio. Las diez fichas publicadas muestran capturas reales EN/ES desde el 2026-11-27.

## Datos de demostración

Usar contenido preparado para las capturas y reutilizarlo entre apps cuando tenga sentido:

- Proyecto ficticio: **Proyecto Orión / Project Orion**.
- CyberNotes: carpetas Proyecto, Ideas y Referencia; entre 6 y 10 notas. Una nota titulada Plan de la semana / Weekly plan con tres tareas y un fragmento de código sencillo.
- CyberPaste: entre 8 y 12 clips de varios tipos. Usar texto, imágenes, archivos y enlaces de demostración.
- CyberFeeds: tres carpetas, varias fuentes y entre 8 y 12 artículos. Abrir un artículo propio de contenido atemporal. **Evitar títulos con número de versión o fechas**: el piloto retirado mostraba «CyberFeeds 1.21: a calmer way to keep up» con fecha de septiembre de 2026, una referencia que quedó desactualizada en cuanto avanzó la versión estable.
- CyberFiles: carpetas y archivos de Proyecto Orión con nombres aptos para publicación, en ambos paneles; sin rutas personales.
- CyberGo: tareas y eventos de Proyecto Orión creados con Quick Add en el idioma de la toma; nombres genéricos en recordatorios.
- CyberPDF: un PDF de Proyecto Orión con marcadores personales e índice, y un resaltado amarillo. Los borradores validados se promovieron el 2026-12-07, cuando la app pasó a tener ficha pública.
- CyberWords: una palabra concreta de un documento de Proyecto Orión, con la ficha visible en el idioma de la toma. La escena debe mostrar también la aplicación de origen para que se entienda el panel junto al cursor. Sin cadenas de versión en el contenido visible.
- CyberLauncher y CyberTray: accesos reconocibles y ordenados. Mostrar únicamente apps y archivos aptos para publicación.
- CyberViewer y CyberSnap: reutilizar una imagen propia y un pequeño documento de demo, para que la suite comparta un lenguaje visual.
- CyberManager y CyberWall: usar una sesión de prueba con nombres y rutas aptos para publicación. Las métricas deben proceder de la app y pueden variar entre tomas.
- CyberClock: nombres genéricos para alarmas, tareas o notas del calendario.

Preparar los datos antes de capturar. Revisar que no aparezcan correos personales, claves, documentos privados o rutas que identifiquen al usuario. **No incluir cadenas de versión en el contenido visible**: las versiones cambian y el dato se registra fuera de la imagen.

Confirmar antes de cada pareja que la versión estable permite cambiar el idioma desde la propia interfaz. Si una app no ofrece español en esa versión, registrar la incidencia y aplazar la pareja; no fabricar una traducción.

## Cómo obtener los originales

1. Usar la versión estable publicada de cada app y anotar su versión en la ficha de producción. Capturar EN y ES en la misma sesión y con la misma versión.
2. Elegir el tema oscuro nativo de cada app como base principal y conservar la misma escala de Windows, tamaño de ventana y disposición entre idiomas. Para cada app compatible con la paleta de temas de la suite (`Default`/oscuro, `Gris` y `Claro`), capturar además al menos una vista bilingüe representativa en tema **Gris** y otra en tema **Claro** (usando los tokens de contraste cálido del sistema, nunca blanco puro `#FFFFFF`).
3. Ajustar la ventana para que el contenido importante se lea bien. Las ventanas compactas y los widgets deben conservar su tamaño y proporción naturales.
4. Capturar la ventana completa en PNG, con sus bordes y controles. Para mostrar un menú o aviso se puede usar una captura con retardo. La herramienta [Recortes de Windows](https://support.microsoft.com/es-es/windows/apps/use-snipping-tool-to-capture-screenshots) permite capturar una ventana o un área y usar retardo; también sirve para capturar la propia interfaz de CyberSnap.
5. Cambiar el idioma dentro de la app y repetir el mismo encuadre y contenido de demo. Traducir también el contenido preparado cuando sea parte importante de la escena.
6. Conservar los originales PNG por separado, fuera de `public/`; **no se publican** ni se dejan allí como referencia temporal. El directorio público del sitio recibe solo las imágenes finales optimizadas.
7. Registrar versión, idioma, tema, escala y fecha en la ficha de producción, sin añadir esos rótulos sobre la imagen.

### Recapturar el Recortador de vídeo de CyberSnap (ES)

La fila del recortador en [screenshots-log.md](./screenshots-log.md) no cuadra con su pareja: EN mide 1078x905 y ES 1678x1138. Para rehacer la ES:

1. Usar la misma build que registra la fila (hoy 1.25.1) y el mismo vídeo de demo de la toma EN. **Ese vídeo no está en el repositorio**: hay que recuperarlo de la sesión original o grabar uno nuevo; si se graba otro, hay que regenerar también la EN para que la escena coincida.
2. Poner la interfaz en español y abrir el recortador con el mismo clip, fotograma visible, posición de reproducción y estado (marcas de entrada y salida, bucle, pestaña y controles) que la EN.
3. Ajustar la ventana hasta que la captura mida 1078x905 píxeles, la misma proporción que la EN (1,19). No recortar ni escalar la imagen después.
4. Capturar la ventana completa en PNG, sin barra de tareas ni escritorio, y conservar el original fuera de `public/`.
5. Exportar a WebP de alta calidad, comprobar que sigue en 1078x905 y sustituir `public/screenshots/cybersnap/video-trimmer-es.webp`.
6. Actualizar en el log el tamaño, el peso, la fecha y la versión de la fila, y retirar la nota que pone el 100% de ES en duda. Ejecutar `node scripts/verify-docs.mjs` antes de publicar.

## Tratamiento para el sitio

- La app debe ocupar la mayor parte de la imagen, con un margen discreto y fondo oscuro neutro cuando haga falta.
- Como punto de partida, componer las principales en 16:9 a 1920 x 1080 px, o 1600 x 900 px si el original no permite más resolución. La legibilidad tiene prioridad sobre el formato. **El 16:9 no es obligatorio:** si la ventana completa no cabe sin recortar, conservar su proporción nativa; el sitio debe dejar de forzar `aspect-video`.
- El original de ventana puede tener otra proporción. Ajustar el lienzo o el marco, manteniendo toda la interfaz y sus proporciones. No estirar controles ni cortar partes de la ventana para llenar el espacio.
- Los detalles y widgets pueden conservar su proporción nativa. Mostrar dos o tres ventanas reales juntas solo cuando eso ayude a entender una función.
- Usar bordes y sombra discretos. Mantener el fondo limpio, con la atención sobre la app. Prescindir de una barra de tareas añadida, titulares incrustados o decoraciones que reduzcan el espacio de la interfaz. **Contraejemplo histórico (piloto retirado):** la antigua `cyberfeeds-main.png` tenía fondo de escritorio azul, barra de tareas añadida y la ventana reducida; además pesaba 500 KB en PNG frente a los 245 KB del original de ventana.
- Exportar para la web en WebP de alta calidad, preferiblemente sin pérdida para interfaces. Objetivo orientativo: menos de 500 KB por imagen, siempre que el texto conserve nitidez. Medición previa sobre el original de ventana retirado `cyberfeeds-ui-source.png` (1600 x 1005): PNG 245 KB, WebP sin pérdida 127 KB, WebP q90 99 KB. Sirve como estimación, no como archivo disponible en el repositorio. El objetivo es realista en interfaces oscuras planas; en vistas con gráficas o fotografías puede superarse, y entonces conviene WebP q90 con revisión de la nitidez del texto antes de subir el límite, no volver al PNG.
- Preparar un texto alternativo y un pie de imagen breves en EN/ES, describiendo la acción visible. Los campos `screenshotAlt` y `screenshotCaption` existen desde el 2026-11-16 y están rellenos en la ficha de CyberPaste.

## Nombres y ubicación

Las principales finales irán en:

```text
public/screenshots/<slug>/main-en.webp
public/screenshots/<slug>/main-es.webp
```

Para los detalles, usar el mismo sufijo de idioma:

| App | Nombre base |
| --- | --- |
| CyberSnap | `ocr-en.webp`, `ocr-es.webp` |
| CyberPaste | `clip-detail-en.webp`, `clip-detail-es.webp` |
| CyberNotes | `floating-note-en.webp`, `floating-note-es.webp` |
| CyberManager | `disk-performance-en.webp`, `disk-performance-es.webp` |
| CyberWall | `connection-prompt-en.webp`, `connection-prompt-es.webp` |
| CyberClock | `floating-widgets-en.webp`, `floating-widgets-es.webp` |

La extensión puede ser `.png` si se mantiene ese formato.

**Estado actual (2026-12-07).** Hay **90 WebP publicados** en `public/screenshots/`, repartidos en las 11 apps con ficha, más un `.gitkeep`. Cada una tiene `main-en.webp` y `main-es.webp`; CyberSnap (11 vistas), CyberLauncher (6), CyberClock y CyberPaste (4 cada una) y el resto amplían la galería. Los 11 JSON publicados tienen `screenshot` con par EN/ES; los tres JSON sin publicar (CyberGo, CyberFiles, CyberWords) siguen con `null`. Los dos borradores de CyberFiles están en `docs/draft-screenshots/`, nunca en `public/`. El piloto retirado se recuperó del historial de Git solo como referencia y no se reutilizó; no queda migración de archivos antiguos pendiente.

`public/admin/config.yml` define `media_folder: public/screenshots` y `public_path: /screenshots` a nivel global. Desde el 2026-11-16 la colección `apps` **anula esos valores** con `media_folder: public/screenshots/{{slug}}` y `public_folder: /screenshots/{{slug}}`: las subidas caen directamente en la carpeta de su app y el valor guardado en el JSON es la ruta pública. `CyberApp.screenshot` acepta un nombre suelto (se resuelve dentro de `/screenshots/<slug>/`) o una ruta absoluta (lo que escribe el CMS).

## Adaptaciones del sitio aplicadas

**Aplicadas el 2026-11-16.** El bloqueo técnico del lote queda resuelto: el sitio ya está preparado para recibir capturas por idioma, sin recortes y con ampliación accesible. Falta solo producir las imágenes.

- **Datos:** `CyberApp.screenshot` pasa a `screenshot?: { en: string | null; es: string | null } | null`. Los 11 JSON publicados guardan el par EN/ES y los 3 sin publicar siguen con `null`, así que no hubo migración de strings antiguos. Se añaden `screenshotAlt?: LocalizedText` y `screenshotCaption?: LocalizedText`.
- **CMS:** el campo `screenshot` es ahora un objeto con `en` y `es` (`widget: file`), más `screenshotAlt` y `screenshotCaption` por idioma (`widget: string`). La colección `apps` usa `media_folder` con `{{slug}}`.
- **`AppPage.astro`:** elige la imagen según `lang` (un idioma sin imagen conserva la ilustración conceptual, no muestra la del otro idioma); envuelve en `<figure>` / `<figcaption>`; **elimina `object-cover` y las dimensiones fijas `1280x720`**, de modo que la ventana completa se ve con su proporción natural y nunca se recorta; el `alt` usa `screenshotAlt` y cae a `${app.name} — ${app.tagline[lang]}`; la ampliación usa `<dialog>` nativo (teclado y Escape sin dependencias). El bloque conceptual se conserva **debajo** de la imagen cuando existen ambas.
- **Aviso visible:** mientras no haya captura, la ficha muestra bajo la ilustración la línea «Conceptual illustration above — real screenshots coming soon.» / «Ilustración conceptual arriba — capturas reales próximamente.». Sin ella, la ilustración conceptual parecía una captura real y no había señal de que las capturas estuvieran previstas.

Verificado el 2026-11-16 con una captura de prueba en CyberClock solo en inglés: la página EN muestra la imagen completa sin recorte, con su pie y su diálogo; la página ES, sin imagen en ese idioma, mantiene la ilustración conceptual con su aviso. Build de 528 páginas, `verify-publication` y `verify-doc-anchors` sin errores.

Cuando se reanude el plan, el orden restante es:

1. **Producir** las imágenes con el proceso de «Cómo obtener los originales».
2. **Publicar** cada pareja EN/ES desde el CMS: subir `main-en.webp` y `main-es.webp` a la carpeta del slug, rellenar el `alt` y el pie en los dos idiomas.
3. **Verificar** en escritorio y móvil que no hay recorte, que EN y ES muestran su propia imagen y que el bloque conceptual sigue debajo.
4. Solo entonces, la galería de detalles de la segunda entrega.

La segunda entrega añadirá una pequeña galería de detalles con miniaturas y pies de imagen.

## Registro de producción (ficha)

La versión anterior hablaba de una «ficha de producción» sin definir dónde estaba. Para que un lote de 40 imágenes sea verificable, `docs/screenshots-log.md` ya existe y se mantiene con una fila por imagen: app, vista, idioma, versión de la app, tema, escala de Windows, fecha, archivo final, peso, texto alternativo, pie y estado (pendiente / capturada / validada / publicada). Es un archivo interno: no se publica y esos rótulos no se añaden sobre la imagen.

## Piloto: CyberFeeds (retirado y rehecho el 2026-11-27)

**Estado del piloto anterior: rechazado y retirado; no se reaprovechó.** Problemas objetivos del piloto anterior:

1. La antigua `cyberfeeds-main.png` era una composición de escaparate: fondo de escritorio azul, barra de tareas añadida y ventana reducida. Incumplía «sin barra de tareas añadida ni decoraciones», reducía el espacio de la interfaz y duplicaba el peso del PNG.
2. El artículo de demo anunciaba «CyberFeeds 1.21: a calmer way to keep up» con fecha de 2026. Era contenido fechado y versionado, que quedó desactualizado al avanzar la versión estable. **Medido el 2026-11-15: CyberFeeds va por `v1.32.0`**, once versiones por encima de la 1.21 del piloto; la advertencia queda confirmada por los datos, no solo por la razón.
3. Solo había interfaz en inglés; no existía pareja ES y `cyberfeeds.json` servía el mismo archivo en ambos idiomas, con un `alt` genérico.
4. El original `cyberfeeds-ui-source.png` (1600 x 1005) era la ventana completa, pero no 16:9: con el `object-cover` de entonces se habría recortado.

**Retirada realizada el 2026-11-07.** Se eliminaron `public/screenshots/cyberfeeds/cyberfeeds-main.png`, `public/screenshots/cyberfeeds/cyberfeeds-ui-source.png` y `scripts/compose-cyberfeeds-screenshot.mjs`; `cyberfeeds.json` volvió a `screenshot: null` y la ficha pública muestra de nuevo `feed-flow`. No quedó ningún PNG de trabajo en `public/screenshots/`; el piloto se rehízo después con WebP, como se registra en el registro de producción. Si hace falta consultar la versión retirada, puede recuperarse del historial de Git, pero no se reutilizará.

**Cómo se rehízo:** con la interfaz estable, las adaptaciones del sitio ya aplicadas y datos de demo atemporales, se capturó EN y ES en la misma sesión, con la ventana completa, sin fondo ni barra de tareas, y se exportó a WebP. Se revisó la pareja en la ficha de la app a anchos de escritorio y móvil, además de la vista ampliada: legibilidad, integridad de la ventana, proporciones, idioma y peso. Los archivos antiguos no volvieron al directorio público.

Cuando las interfaces estén estables, la muestra esté validada y las adaptaciones del sitio estén aplicadas, continuar con CyberSnap, CyberPaste y CyberNotes, después con las otras seis apps publicadas y, al final, con CyberFiles y CyberGo cuando se publiquen.

## Valoración de viabilidad (actualizada el 2026-11-15)

- **Viable y ejecutado para las 11 apps publicadas.** El formato y el peso son alcanzables (WebP sin pérdida 127 KB en la medición previa). Los cambios del sitio se concentran en tres archivos, sin dependencias nuevas, y ya existe un CMS y un `explainer` de respaldo para todas las apps publicadas.
- **Condicionante técnico. Resuelto el 2026-11-16.** Las adaptaciones del sitio ya están aplicadas: la imagen se elige por idioma, se muestra sin recorte con su pie y su ampliación accesible, y el CMS sube cada archivo a la carpeta de su app. Producir imágenes ya no obliga a rehacer nada del sitio.
- **Condicionante de calendario.** La condición principal para empezar es que las interfaces se consideren finales y solo queden cambios menores a medio plazo. Medido el 2026-11-15: **8 de las 12 apps publicaron versión en los 8 días siguientes al 7 de noviembre**. La condición está lejos de cumplirse y conviene decirlo sin rodeos: el plan se reanuda con el ritmo de releases, no antes. Hasta entonces, el plan sirve como referencia, el sitio usa bloques conceptuales y los README mantienen su placeholder.
- **Límites de realismo.** 40 imágenes finales con su par de textos es un lote largo para una sola persona: mantener el orden piloto → 3 apps → resto, con la ficha de producción como control. Las versiones cambian rápido, así que capturar cada pareja EN/ES en una sola sesión y no fijar imágenes de apps alpha o sin ficha pública. El 16:9 debe ser orientativo, no una regla que recorte ventanas reales.
- **Actualización de esta revisión (2026-11-15).** Se vuelve a comprobar todo el estado contra el código, se corrige la versión de CyberFiles (`0.6.3` → `v0.9.0`), se documenta que el sitio es bilingüe desde sus orígenes y que por tanto el archivo único es un bloqueo real, se registra el ritmo de releases de la primera quincena de noviembre como evidencia cuantificada de que la condición de inicio no se cumple, y se confirma que la advertencia sobre cadenas de versión se ha materializado (CyberFeeds `v1.21` → `v1.32.0`). Sin cambios en el alcance entonces: 24 principales + 12 detalles = 36 imágenes. En ese momento no quedaba ninguna captura publicada; la producción se reanudó el 27-nov.
- **Actualización de esta revisión (2026-11-16).** Se aplican las adaptaciones del sitio que el plan exigía: `screenshot` por idioma en los datos y en el CMS, `screenshotAlt` y `screenshotCaption`, presentación de la ventana completa sin `object-cover` ni dimensiones fijas, `<figure>`/`<figcaption>` y ampliación con `<dialog>` nativo, y un aviso visible en las fichas que aclara que la ilustración es conceptual y que las capturas reales llegan pronto. Verificado con una captura de prueba en CyberClock (solo EN): la imagen sale entera, con pie y con diálogo; la ficha ES mantiene la ilustración y su aviso. El único condicionante vivo es la estabilidad de las interfaces.
- **Actualización de esta revisión (2026-12-01).** La suite pasó de 12 a 14 apps: CyberPDF es público y CyberWords se publicó con `v0.1.0` (pre-release) y wiki bilingüe. Se corrigen los recuentos (28 README, 14 JSON de apps), las versiones de CyberGo (`v0.1.0-alpha.9`) y CyberFiles (`v0.12.0`), y el total potencial pasa a 28 principales + 12 detalles = 40 imágenes. Se añaden CyberPDF y CyberWords a «Qué mostrar» y a los datos de demostración, con producción diferida porque ninguno tiene ficha pública. Al revisar el documento se constató que las 10 apps ya publicadas tienen capturas desde el 27-nov; esta revisión corrige el estado y no produce imágenes nuevas.

## Pendientes actuales

- **Cobertura multi-tema (Gris y Claro):** añadir al menos una captura bilingüe en tema **Gris** y otra en tema **Claro** por cada aplicación de la suite compatible con los tres temas (`Default`/oscuro, `Gris` y `Claro`). El seguimiento por app, vista, idioma y tema está en `docs/screenshots-log.md`, bloque «Pendientes de cobertura multi-tema».
- **Apps en fase final de interfaz:** completar las capturas finales de **CyberFiles** en cuanto cierre su ronda de cambios (actualmente guardadas solo como borrador en `docs/draft-screenshots/`). Las de CyberPDF se publicaron el 2026-12-07 junto con su ficha.
- **Capturas nuevas de CyberWords:** no hay ningún borrador. Definida su vista principal en «Qué mostrar», queda a la espera de interfaz estable y ficha pública, como el resto de apps sin publicar.
- **Ilustración de wikis y documentación:** incorporar capturas de contexto bilingües en las 14 wikis, priorizando `How-Do-You-Use` / `-es` y las páginas de ajustes o flujos donde el texto no baste. Los README solo añadirán una imagen adicional si aclara una opción no evidente; se registra aparte y se respeta el máximo de dos capturas por sección. El seguimiento por app está en `docs/screenshots-log.md`, bloque «Pendientes de ilustración documental».
