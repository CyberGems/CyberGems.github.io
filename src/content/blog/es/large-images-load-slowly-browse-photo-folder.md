---
title: 'Las imágenes grandes se cargan despacio: cómo recorrer una carpeta de fotos sin esperar'
description: 'Un visor lento suele cargar todo el archivo antes de mostrar nada. Transmisión, miniaturas y una carpeta a la vez mantienen el recorrido rápido.'
category: 'media'
published: 2026-12-22
updated: 2026-12-22
readingTime: 5
keywords:
  - imágenes grandes
  - visor de fotos
  - recorrer carpetas de fotos
  - visor de imágenes Windows
  - CyberViewer
featured: false
app: cyberviewer
image: '/screenshots/cyberviewer/main-light-es.webp'
imageAlt: 'Espacio con pestañas de CyberViewer en tema Claro mostrando una fotografía de un faro nórdico, barra lateral de miniaturas y controles de edición rápida.'
---

Una carpeta con cientos de archivos grandes puede hacer que un visor parezca lento aunque el PC sea rápido. La causa habitual es cargar la imagen completa en memoria antes de mostrar nada, y decodificar las miniaturas de todos los archivos de la carpeta de golpe.

CyberViewer transmite los datos de la imagen a través de un protocolo local en lugar de leer el archivo completo primero, y carga la barra lateral de miniaturas de forma perezosa. La imagen activa aparece primero, y los archivos vecinos se completan después.

## Abre la carpeta, no cada archivo

1. Abre el primer archivo, o abre la carpeta, y deja que la barra lateral escanee en segundo plano. Un indicador de radar muestra el progreso del escaneo, y la imagen activa tiene prioridad sobre las miniaturas por lotes.
2. Muévete con las flechas o haz clic en una miniatura. El orden sigue el orden de carpeta que elijas: nombre, fecha de modificación, fecha de creación, tamaño o tipo, ascendente o descendente.
3. Usa `B` o `0` para ajustar la imagen a la ventana, `A` para el tamaño original y la rueda del ratón para ampliar en torno al puntero.
4. Pulsa `Enter` para pantalla completa, mueve el ratón para recuperar los controles y pulsa `Esc` para salir.

## Amplia sin perder el lugar

- La ampliación va del 5 % al 2000 %, con ajustes a la ventana y a 1:1, y desplazamiento con arrastre para imágenes mayores que el visor.
- El punto bajo el puntero se mantiene en su lugar al escalar, así que ampliar un detalle no te manda a una esquina.
- Cambiar de imagen conserva la ampliación elegida cuando el zoom de navegación está fijado en conservarla, o vuelve a ajustar o a 1:1 cuando prefieres un inicio consistente.
- Los GIF animados se reproducen en el visor principal y en la miniatura activa de la barra lateral, y pueden desactivarse para mostrar un fotograma estático.

## Mantén la carpeta honesta

- El historial reciente conserva hasta 10 archivos y 10 carpetas, y la pestaña Inicio reúne las acciones Abrir, Pegar imagen y Enlace de YouTube en un solo lugar.
- Pega una imagen del portapapeles con `Ctrl+V` para mirarla sin guardarla primero. Los elementos recientes permanecen en Archivo > Recientes para reabrirlos rápido.
- Marca las mejores fotos con `F` y abre la vista de Favoritos desde la estrella de la barra de título, así una carpeta de cientos puede reducirse a las que importan.

## Cuando un archivo no se abre

CyberViewer muestra un aviso de pantalla completa con el motivo, en lugar de una ventana en blanco. Archivos corruptos, contenedores no admitidos y pestañas restauradas que ya no existen aparecen ahí, con **Localizar archivo** para un archivo movido o renombrado y **Abrir otro archivo** para cargar algo distinto. Las flechas de navegación siguen disponibles, así que un archivo malo nunca bloquea el resto de la carpeta.

Las imágenes grandes deberían abrirse en cuanto puedan, no después de decodificar todo el archivo. Transmitir primero, miniaturas después y una carpeta a la vez es lo que mantiene el recorrido ágil.
