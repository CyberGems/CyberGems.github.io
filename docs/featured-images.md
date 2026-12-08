# Generador de Featured Images para CyberGems

Documento interno de `CyberGems/CyberGems.github.io`. Describe el generador automatizado de imágenes destacadas (`featured images`) para portada en la web y en la cabecera de los READMEs de cada aplicación.

Las capturas de documentación y wikis en `public/screenshots/` permanecen limpias, sin marcos ni fondos añadidos, tal como define [screenshots.md](file:///C:/CyberGems/_Website/docs/screenshots.md). El generador de featured images toma esas mismas capturas reales EN/ES e íconos oficiales y los compone dentro de una plantilla única renderizada con Playwright y Sharp.

## Arquitectura y archivos

El flujo vive completo en `scripts/featured/` dentro de este repositorio:

- `scripts/featured/template.html`: escena HTML/CSS/SVG de `1600×960` px con fondo transparente. Incluye el chasis de ultrabook en aluminio titanio/grafito con cubierta trasera y plano en perspectiva unidos sin cortes, fondo de pantalla abstracto propio de CyberGems, barra de tareas minimalista con hora neutra (`10:20`, sin año fijo) e ícono activo de la app.
- `scripts/featured/featured.config.json`: configuración declarativa por aplicación. Define el preset de composición, el ícono de la barra de tareas y las rutas con marcador `{lang}` hacia `public/screenshots/<slug>/`.
- `scripts/featured/render-featured.mjs`: script CLI que lee la configuración, convierte los recursos a `data:` URI para evitar bloqueos locales de Chromium, renderiza a doble densidad (`deviceScaleFactor: 2`) con transparencia (`omitBackground: true`) y exporta PNG y WebP a `1600×960` px con Sharp.
- `package.json`: expone el comando `npm run featured`.

## Presets de composición

Cada aplicación elige uno de los presets definidos en `template.html`, conservando siempre la relación de aspecto original de cada ventana sin recortar ni estirar controles:

- `blank`: escritorio vacío (plantilla base sin ventanas de aplicación).
- `single`: una ventana principal centrada al 85% del área útil del escritorio.
- `duo`: ventana principal desplazada arriba a la izquierda y segunda ventana compacta en primer plano abajo a la derecha.
- `trio-fan`: ventana principal centrada al frente con dos vistas secundarias abiertas detrás a izquierda y derecha.
- `trio-columns`: tres ventanas o paneles alineados en columnas lado a lado (disponible para futuras vistas compactas o verticales).
- `fullscreen`: superposición a pantalla completa borde a borde dentro de la laptop, cubriendo el fondo base y la barra de tareas sin marco de ventana (ideal para capturas de overlay como CyberSnap).
- `maximized`: ventana maximizada borde a borde sobre el área de trabajo, respetando visible la barra de tareas inferior con la hora e ícono activo (ideal para launchers de pantalla completa como CyberTray y CyberLauncher).

## Inventario por aplicación

Las 10 aplicaciones publicadas en el sitio ya tienen su entrada bilingüe configurada en `scripts/featured/featured.config.json`:

| App | Preset | Capturas usadas (`{lang}` = `en`, `es`) | Estado |
| --- | --- | --- | --- |
| CyberClock | `maximized` | `main-{lang}.webp` | Configurada |
| CyberFeeds | `single` | `main-{lang}.webp` | Configurada |
| CyberLauncher | `maximized` | `main-{lang}.webp` | Configurada |
| CyberManager | `duo` | `main-{lang}.webp`, `compact-{lang}.webp` | Configurada |
| CyberNotes | `single` | `main-{lang}.webp` | Configurada |
| CyberPaste | `duo` | `main-{lang}.webp`, `compact-{lang}.webp` | Configurada |
| CyberSnap | `fullscreen` | `main-{lang}.webp` | Configurada |
| CyberTray | `maximized` | `main-{lang}.webp` | Configurada |
| CyberViewer | `single` | `main-{lang}.webp` | Configurada |
| CyberWall | `trio-fan` | `main-{lang}.webp`, `traffic-{lang}.webp`, `connections-{lang}.webp` | Configurada |
| CyberFiles, CyberGo, CyberPDF, CyberWords | Pendiente | A definir cuando tengan capturas reales publicadas | Diferida |

Para incorporar una aplicación diferida, basta con añadir sus capturas reales EN/ES en `public/screenshots/<slug>/`, confirmar su ícono en `public/icons/apps/<slug>.png` y agregar su bloque bajo `apps` en `featured.config.json`.

## Uso del comando `npm run featured`

Desde la raíz de `_Website`:

```powershell
# Generar todas las apps configuradas en EN y ES dentro de public/featured/
npm run featured

# Regenerar solo una o varias apps en ambos idiomas
npm run featured -- --apps cybernotes,cyberpaste --langs en,es

# Generar pruebas en carpeta temporal con plantilla vacía y comparativa claro/oscuro
npm run featured -- --apps cyberfeeds --langs es --blank --compare --out C:\CyberGems\_AgentsTemp\_Website\featured-prototype\out
```

Opciones disponibles del script:

- `--apps <slug1,slug2>`: filtra una o varias aplicaciones. Si se omite, procesa todas las definidas en `featured.config.json`.
- `--langs <en,es>`: idiomas a renderizar (por defecto `en,es`).
- `--out <ruta>`: carpeta de salida relativa a `_Website` o absoluta (por defecto `public/featured`, con archivos `<slug>-en.webp` y `<slug>-es.webp`, publicados en `https://cybergems.org/featured/<slug>-{en,es}.webp`).
- `--format <both|webp|png>`: formatos a exportar (por defecto `webp`).
- `--blank`: exporta también `template-blank.png` y `template-blank.webp`.
- `--compare`: genera `comparison-light-dark.png` (fondo claro `#ffffff` frente a oscuro `#0d1117`) y `seam-closeup-light-dark.png` (zoom en la unión pantalla/chasis) para validar contraste y acabado.
- `--export-screen <ruta>`: exporta únicamente el área interior de la pantalla (`1520×920` px) con el fondo de CyberGems y la barra de tareas (combinable con `--apps <slug>`), útil para capturar overlays de escritorio directamente sobre la plantilla.

## Flujo recomendado para actualizar capturas

1. Actualizar primero las capturas reales EN/ES de la aplicación origen en `public/screenshots/<slug>/`.
2. Si la app cambia de formato o suma una vista secundaria (por ejemplo pasar de `single` a `duo`), actualizar su bloque en `scripts/featured/featured.config.json`.
3. Ejecutar `npm run featured -- --apps <slug> --langs en,es --compare` (hacia carpeta temporal si es prueba, o hacia la carpeta final al publicar).
4. Inspeccionar visualmente las salidas y la comparativa claro/oscuro antes de publicarlas en el sitio y en los `README.md` y `README.es.md` del repositorio de la app.

## Reglas específicas de captura

- **`CyberClock`:** la captura principal debe usar siempre la esfera analógica predeterminada (`clockDesign: 1`, **Segments / Segmentos**) y el preset `maximized` respetando visible la barra de tareas inferior.
- **`CyberTray` y `CyberLauncher`:** usan el preset `maximized` ocupando toda el área de trabajo por encima de la barra de tareas.
- **`CyberSnap`:** la captura de overlay se renderiza directamente sobre el fondo exportado con `--export-screen` y se compone en la laptop con el preset `fullscreen`.

## Dónde se integran automáticamente

- **`_Website` (`AppPage.astro` y `AppCard.astro`):** detectan en compilación la existencia de `public/featured/<slug>-{en,es}.webp`. En `AppPage.astro` aparece como primera diapositiva de la galería `#screenshots` / `#capturas`; en `AppCard.astro` se muestra como vista previa de la tarjeta en el inicio.
- **Repositorios de las apps (`README.md` y `README.es.md`):** enlazan la imagen alojada en `https://cybergems.org/featured/<slug>-{en,es}.webp` debajo del subtítulo principal y antes del índice. Así basta con regenerar los WebP en `_Website` para actualizar web y READMEs sin duplicar binarios.

## Indicaciones rápidas para futuras sesiones

Puedes pedir cualquiera de estas tareas directamente a un agente en otra sesión:

- **Actualizar una app tras cambiar su interfaz:**
  «Acabo de actualizar las capturas de `<App>` en `public/screenshots/<slug>/`. Sigue `docs/featured-images.md` para regenerar su featured image en EN y ES, verifica la comparativa claro/oscuro y actualiza la portada en `_Website` y en los READMEs de `<App>`.»
- **Cambiar el preset o las vistas mostradas de una app:**
  «Cambia el preset de `<App>` en `scripts/featured/featured.config.json` a `<single/duo/trio-fan>` usando `<archivo1>` y `<archivo2>`, regenera según `docs/featured-images.md` y muéstrame el resultado.»
- **Generar por primera vez todas las featured images de la suite:**
  «Ejecuta el proceso de `docs/featured-images.md` para generar las featured images EN/ES de las 10 apps publicadas, verifica algunas en claro/oscuro y explícame cómo integrarlas en `_Website` y los READMEs.»
- **Ajustar el diseño de la laptop base para todas las apps:**
  «Modifica `scripts/featured/template.html` siguiendo `docs/featured-images.md` para ajustar `<cambio en wallpaper/bisel/barra/hora>`, verifica `seam-closeup-light-dark.png` y `comparison-light-dark.png`, y regenera las featured images.»
