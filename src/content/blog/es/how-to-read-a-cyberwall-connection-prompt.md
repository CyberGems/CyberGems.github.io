---
title: 'Cómo leer un aviso de conexión de CyberWall: permitir una vez, siempre o bloquear'
description: 'Un aviso de CyberWall nombra la aplicación, su ruta y el destino. Descubre qué guardan Permitir una vez, Permitir siempre, Bloquear y Descartar, y qué guarda ignorarlo.'
category: 'security'
published: 2026-12-31
updated: 2026-12-31
readingTime: 5
keywords:
  - aviso CyberWall
  - aviso de firewall
  - permitir una vez
  - permitir siempre
  - bloquear aplicación
featured: false
app: cyberwall
image: '/screenshots/cyberwall/prompt-es.webp'
imageAlt: 'Avisos de conexión de CyberWall comparando un aviso saliente individual para CyberStudio Sync con un stack de tres avisos, contador, barra de desplazamiento y botones Permitir todos y Bloquear todos en la cabecera.'
---

Un aviso es el momento en que CyberWall te entrega la decisión. Aparece porque un programa intentó conectarse y todavía no existe ninguna regla para él. Léelo con calma, porque lo que elijas determina si se guarda alguna regla.

Mientras el aviso está abierto, no se crea nada. La conexión sigue bloqueada por la denegación por defecto hasta que respondes, y la respuesta es lo único que cambia el estado. Ese es todo el modelo: el firewall bloquea primero y tu decisión es lo único que modifica la situación.

## Qué muestra el aviso

Un buen aviso responde a la pregunta antes de decidir. CyberWall muestra:

- El icono y el nombre de la aplicación, resueltos a partir de los metadatos del propio programa.
- La ruta completa del ejecutable, que es la clave que usará la regla.
- La dirección remota y el puerto, para que veas hacia dónde va la conexión.
- El protocolo y la dirección, de entrada o de salida.
- Una bandera del país de destino, consultada de forma local sin enviar la dirección a ningún servicio externo.

Si alguno de esos datos no encaja con el programa que acabas de iniciar, esa es información útil. Un navegador que llega a tu propia dirección es lo esperado. Un proceso auxiliar que no iniciaste llegando a una dirección desconocida merece un examen más cercano.

## Las cuatro respuestas, y qué guarda cada una

Solo dos respuestas crean una regla persistente. Las otras dos dejan la aplicación bloqueada.

- **Permitir siempre** guarda una regla de permiso persistente para esa ruta de ejecutable. La siguiente conexión pasa sin aviso, también después de reiniciar.
- **Permitir una vez** concede acceso durante unos 10 minutos y no guarda ninguna regla persistente. Es la opción correcta mientras pruebas algo que aún no quieres confiar.
- **Bloquear** guarda una regla de bloqueo persistente. El programa queda bloqueado hasta que cambies o elimines la regla.
- **Descartar** cierra el aviso sin guardar nada. La aplicación sigue bloqueada por la denegación por defecto y la decisión espera en el Centro de notificaciones como elemento pendiente, donde puedes permitirla o bloquearla después.

## Ignorar un aviso no crea ninguna regla

Esta es la conducta que más se adivina mal. Dejar caducar un aviso no bloquea el programa de forma permanente, y tampoco lo permite. Deja la decisión abierta.

- El aviso se cierra tras un tiempo configurable, 5 minutos por defecto y ajustable de 30 segundos a 30 minutos.
- No se guarda ninguna regla. La aplicación sigue bloqueada por la denegación por defecto y aparece como **Esperando tu decisión** en el Centro de notificaciones.
- En el siguiente intento de conexión, tras un intervalo de 60 segundos, el aviso vuelve a aparecer.

Si prefieres silencio, activa **Bloqueo automático de avisos sin respuesta** en Configuración. Con el bloqueo automático activado, un aviso sin respuesta se convierte en una regla de bloqueo persistente al vencer el temporizador. Está desactivado por defecto, porque una regla de bloqueo que nunca elegiste es más difícil de explicar después que un aviso que ignoraste.

## Programas auxiliares que viajan juntos

Algunos programas lanzan ayudantes que parecen desconocidos. CyberWall resuelve los ejecutables auxiliares conocidos para que no tengas que aprobar cada ayudante a mano:

- Git y sus ayudantes como `git-remote-https`, `git-remote-http` y `ssh`.
- Los procesos anfitriones de Edge WebView2, mapeados de vuelta a la aplicación que los incrusta.
- Actualizadores e instaladores que pertenecen a un programa que ya permitiste.

Si el aviso es de un ayudante de algo que confías, permite el programa principal y deja que la resolución de compañeros haga el resto. Si el ayudante no está en la lista conocida, decide por sus propios méritos.

## Una regla sencilla de decisión

Empieza por el programa que conoces y decide después sobre el destino.

1. Si reconoces el programa y el destino, elige **Permitir siempre** y deja de ver el aviso.
2. Si reconoces el programa pero no el destino, elige **Permitir una vez** y comprueba qué hizo.
3. Si no reconoces ninguno de los dos, elige **Bloquear** e investiga antes de permitir nada.

Cuando dudes, descarta. Un aviso descartado no te cuesta nada más que un segundo vistazo, y la decisión pendiente queda disponible hasta que decidas. Para los modos que dejan de preguntar del todo, lee [Killswitch y Bloquear sin preguntar](/es/blog/cyberwall-killswitch-and-block-without-asking/).
