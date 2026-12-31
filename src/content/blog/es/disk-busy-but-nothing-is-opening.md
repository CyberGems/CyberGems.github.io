---
title: 'Tu disco está ocupado pero no abres nada: cómo leer la actividad del disco'
description: 'Un LED de disco ocupado no dice si está leyendo, escribiendo o atascado. Aprende a leer el tiempo activo, la respuesta y la cola.'
category: 'performance'
published: 2026-12-30
updated: 2026-12-30
readingTime: 5
keywords:
  - disco ocupado
  - actividad de disco
  - disco lento
  - CyberManager
  - rendimiento de disco
  - tiempo de respuesta
featured: false
app: cybermanager
image: '/screenshots/cybermanager/disks-es.webp'
imageAlt: 'Pestaña Discos de Rendimiento de CyberManager con curvas de 120 muestras de tiempo activo y velocidad de lectura/escritura, tiempo de respuesta, cola y totales de sesión.'
---

La luz de actividad del disco parpadea, el PC se siente lento y nada de lo que abriste lo explica. Un disco ocupado es un síntoma con tres causas distintas: algo leyendo, algo escribiendo o una cola de solicitudes esperando detrás de otras anteriores. La luz por sí sola no puede distinguirlas.

La vista Discos de CyberManager muestrea cada 500 ms, de forma independiente de la lista de procesos, y conserva 120 muestras, unos 60 segundos de historial. Eso basta para ver si el disco está trabajando, saturado o simplemente esperando.

## Un LED ocupado no es un diagnóstico

- Verde significa lectura, rojo escritura y ámbar ambas, durante la última muestra de 500 ms.
- El LED se atenúa cuando el disco está inactivo o no disponible. Un valor que falta se muestra como no disponible, no como cero, para que no confundas un error con un descanso.
- Haz clic en el LED, en la tarjeta de disco o pulsa `Ctrl+4` para abrir la vista Discos. Abrirla desde el widget restaura la ventana principal.

## Lee los números, no el LED

- **Tiempo activo** muestra lo ocupado que está el disco y su historial de porcentaje.
- **Velocidad de transferencia** separa los historiales de lectura y escritura, con las velocidades actuales de cada dirección.
- **Tiempo de respuesta** es la latencia de cada solicitud, y la **longitud de la cola** muestra cuántas solicitudes están esperando. Una cola larga con baja velocidad de transferencia es un disco atascado, no un disco ocupado.
- **Totales de sesión** acumulan los bytes leídos y escritos desde que empezó la monitorización, así que un pico corto y una carga constante se ven distintos.

## Combinado o un disco físico

1. Empieza con **Todos los discos combinados** para la vista general. El tiempo activo combinado es la media de los discos disponibles.
2. Elige un disco físico cuando un solo disco parece el responsable. Las letras de unidad identifican los volúmenes que pertenecen a cada disco, y un disco físico puede tener varios volúmenes.
3. Compara el tiempo activo con el tiempo de respuesta. Actividad alta con respuesta baja es trabajo. Actividad baja con respuesta alta es un problema.

## Cuando el disco es el verdadero problema

- Si la cola se mantiene larga y el tiempo de respuesta sube mientras las velocidades se mantienen bajas, deja de añadir carga y comprueba si el disco está fallando o sobrecargado.
- Si un proceso domina la CPU mientras el disco está en silencio, la lentitud no es trabajo de disco. Revisa la lista de procesos antes de cambiar nada.
- Si el LED está atenuado y los números no están disponibles, es posible que el disco no esté informando. Es un problema distinto de un disco ocupado, y merece un vistazo más cercano.

La actividad del disco solo sirve cuando separa lectura, escritura y espera. Lee primero la cola y el tiempo de respuesta, y la luz se convierte en un detalle en lugar de una suposición.
