---
title: 'Cambia de lector RSS en dos minutos: importa tu OPML y sigue'
description: 'Cambiar de lector RSS suele significar volver a añadir cincuenta fuentes a mano. Importa tu OPML, revisa las carpetas y haz una primera actualización.'
category: 'productivity'
published: 2026-12-26
updated: 2026-12-26
readingTime: 5
keywords:
  - importar OPML
  - cambiar de lector RSS
  - importación OPML
  - migración de lector RSS
  - CyberFeeds
featured: false
app: cyberfeeds
image: '/screenshots/cyberfeeds/welcome-es.webp'
imageAlt: 'Ventana de tres paneles de CyberFeeds con tarjetas de fotografía editorial, insignia Video, grupos de carpetas y el panel Espacio de lectura.'
---

Cambiar de lector RSS suele significar volver a añadir cincuenta fuentes a mano, una URL a la vez. La estructura de carpetas desaparece, se cuelan duplicados y el cambio tarda más que el lector que se deja atrás. El OPML existe exactamente para eso, y la mayoría de los lectores lo exportan con un clic.

CyberFeeds importa el OPML con su estructura de carpetas, omite los duplicados y deja la primera actualización en tus manos. El cambio lleva minutos, y la biblioteca llega organizada tal como ya la conoces.

## Exporta primero, en el lector actual

1. Abre tu lector actual y exporta tu lista de fuentes como un archivo `.opml`.
2. Guarda el archivo en un sitio que puedas encontrar. Es lo único que el cambio necesita.
3. No des suscripciones todavía. Una importación fallida no debería costarte la única copia de la lista.

## Importa en CyberFeeds

1. Abre **Configuración → Copia de seguridad y datos → Listas de fuentes** y elige **Importar OPML**.
2. Selecciona el archivo exportado. Tus fuentes y carpetas aparecen automáticamente y se omiten los duplicados.
3. Ejecuta **Actualizar** para descargar los artículos más recientes, así la biblioteca no está vacía al abrirla por primera vez.
4. Haz una **Copia de seguridad** cuando la lista parezca correcta. Es el seguro más barato contra una importación defectuosa.

## Comprueba antes de borrar nada

- Abre la barra lateral y confirma que las carpetas coinciden con el lector anterior. Las carpetas llegan con la importación, así que una carpeta ausente suele significar que la exportación fue incompleta, no que la importación la descartó.
- Busca en la barra lateral por título o URL para encontrar una fuente que debería estar. Las carpetas con coincidencias se expanden mientras buscas, así que una fuente oculta es fácil de ver.
- Previsualiza una fuente que no esperabas antes de suscribirte a más. La vista previa muestra el título, la descripción, la última actualización y el número de artículos, así que una fuente equivocada se ve antes de unirse a la lista.

## Añade las fuentes que se te pasaron

- Pega la dirección de un sitio web en lugar de una URL de fuente. CyberFeeds descubre las fuentes RSS y Atom de la página y enumera lo que encuentra.
- Para YouTube, pega la URL de un canal, un identificador como `youtube.com/@ChannelName`, la URL de un vídeo o una lista. CyberFeeds la resuelve a la fuente, sin buscar el ID del canal a mano.
- Para Reddit, escribe `r/subreddit` o `u/username`. CyberFeeds pasa del RSS a la API JSON cuando hace falta.

## Que no se quede desactualizada

- El intervalo de sondeo por defecto es de 15 minutos. Auméntalo si lees por rachas, y redúcelo si una fuente tiene que llegar rápido.
- Pausa una fuente o una carpeta cuando no la quieras, y reanúdala después. Pausar detiene la descarga, no la suscripción.
- Ejecuta **Feeds Doctor** cuando una fuente deja de actualizarse. Informa de fuentes rotas, problemas de redirección y errores de SSL, y muestra el último error de la fuente.

Un cambio solo está hecho cuando la lista antigua ha desaparecido del lector anterior y el nuevo lee igual. Importa, actualiza, haz copia de seguridad y luego borra la copia antigua.
