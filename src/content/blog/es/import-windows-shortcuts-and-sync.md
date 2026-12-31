---
title: 'Importa tus atajos de Windows y sincroniza sin perder tu orden'
description: 'Reconstruir un lanzador a mano pierde una tarde. Importa desde el Escritorio, el menú Inicio y las aplicaciones de Store con una revisión previa, y sincroniza sin borrar nada.'
category: 'productivity'
published: 2026-12-26
updated: 2026-12-26
readingTime: 5
keywords:
  - importar atajos
  - Importar y sincronizar Windows
  - juegos de Steam
  - aplicaciones de Microsoft Store
  - CyberTray
featured: false
app: cybertray
image: '/screenshots/cybertray/settings-es.webp'
imageAlt: 'Ventana de Configuración de CyberTray en la pestaña General con opciones de vista predeterminada, vigilante desactivado por defecto, gestión de datos y comportamiento de ventana.'
---

Reconstruir un lanzador a mano pierde una tarde. Cada acceso directo que arrastras es un minuto, y el orden que construyes tarda otra hora en corregirse. Windows ya tiene la mayoría de esos atajos, así que el cambio debería empezar desde ellos.

CyberTray lee los atajos que Windows ya tiene y los trae a la estantería, con una revisión previa antes de que nada entre en la biblioteca. Las sincronizaciones posteriores son aditivas, así que una importación nunca borra ni reordena lo que ya organizaste.

## Importa con una revisión previa

1. Abre el botón **Importar** de la barra de herramientas de la estantería, que abre Importar y sincronizar de Windows directamente.
2. Elige la fuente: Escritorio, menú Inicio, cualquier carpeta personalizada o aplicaciones de Microsoft Store.
3. Elige la carpeta de destino y revisa qué elementos conservar. Nada entra en la biblioteca hasta que confirmas.

Esa revisión es el punto clave. Un menú Inicio lleno de utilidades que nunca usas no debería convertirse en una estantería llena de utilidades que nunca usas.

## Las sincronizaciones posteriores se mantienen aditivas

- Los elementos nuevos se añaden, y los destinos cambiados se actualizan. Las carpetas, los atajos, los favoritos y las estadísticas de uso se mantienen como los dejaste.
- Los nombres y los iconos siguen la fuente a menos que los hayas personalizado, así que una aplicación renombrada se actualiza sin perder tus cambios.
- Los atajos que desaparecen del disco se informan, nunca se eliminan automáticamente. Borrar un acceso directo es tu decisión, no la de la sincronización.
- La última importación puede revertirse con un clic, desde el panel de importación o desde la notificación de éxito tras aplicarla.

## Iconos, aplicaciones de Store y Steam

- Los atajos importados muestran el logotipo real de la aplicación a resolución completa, hasta 256 px, sin la flecha de acceso directo. Las aplicaciones de Store toman su logotipo del manifiesto de la propia aplicación, así que las fichas se mantienen nítidas a cualquier tamaño de icono.
- Los atajos de escritorio de aplicaciones de Store se resuelven al identificador de la aplicación desde dentro del `.lnk`, así que esas entradas siguen funcionando tras borrar el archivo del escritorio.
- Los atajos de Steam se resuelven al ejecutable real del juego, con la ruta del juego en el subtítulo en lugar de una cadena opaca `steam://`. Los juegos que no están instalados conservan la entrada original de Steam y siguen lanzándose a través de Steam.
- **Actualizar icono** en el menú contextual de un acceso directo descarta la extracción en caché y vuelve a resolver, lo que resulta útil tras una actualización de la aplicación que cambia su logotipo.

## Cuándo usar el vigilante de elementos nuevos

El vigilante ofrece añadir atajos a medida que aparecen, sin abrir la estantería. Vigila el Escritorio, el menú Inicio y las aplicaciones de Microsoft Store, cada uno con su propio interruptor, y el aviso aparece abajo a la derecha en el monitor donde está tu cursor sin robar el foco.

- Está **desactivado por defecto**. Actívalo en Configuración, pestaña General, o con el botón del vigilante en la barra de herramientas de la estantería.
- Todo lo que dejes sin decidir espera en el centro de notificaciones, donde puedes añadir, descartar o borrar todo de golpe.
- Los anuncios se deduplican por destino de lanzamiento, así que un instalador que suelta el mismo acceso directo en el Escritorio y en el menú Inicio pregunta una vez, no dos.

## Exporta cuando estés listo

Exporta toda la configuración de atajos, con iconos integrados, como archivo de copia de seguridad JSON. Importar restaura todos los atajos, las categorías y la configuración. Esto es distinto de Importar y sincronizar de Windows, que lee los atajos ya instalados en el sistema.

Importa primero, revisa una vez, y luego sincroniza. La estantería crece desde lo que Windows ya tiene, y tu orden sobrevive a cada sincronización.
