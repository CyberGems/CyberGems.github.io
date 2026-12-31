---
title: 'Pantalla de bloqueo frente a cifrado completo: qué protege de verdad una nota en disco'
description: 'Un bloqueo solo controla el acceso mientras la aplicación está abierta. El cifrado completo cambia lo que se guarda en disco, y la diferencia importa en un PC compartido.'
category: 'privacy'
published: 2026-12-23
updated: 2026-12-23
readingTime: 5
keywords:
  - cifrar notas
  - cifrado de notas
  - seguridad de notas locales
  - CyberNotes
  - bloqueo con contraseña
featured: false
app: cybernotes
image: '/screenshots/cybernotes/lock-screen-es.webp'
imageAlt: 'Pantalla de bloqueo de CyberNotes con halo del icono de marca, saludo, campo de contraseña y botón Desbloquear.'
---

Un bloqueo con contraseña en una aplicación de notas no es lo mismo que cifrado, y la diferencia solo aparece cuando alguien abre los archivos en lugar de la aplicación. Una pantalla de bloqueo impide ver las notas mientras la aplicación está cerrada. No cambia lo que se guarda en disco.

CyberNotes tiene ambas opciones, y son ajustes separados. Una contraseña maestra o un PIN con bloqueo automático controlan el acceso mientras la aplicación está abierta. El cifrado completo convierte la base de datos, las imágenes y las copias nuevas en almacenamiento cifrado, de modo que los archivos no pueden leerse sin la contraseña.

## Qué hace una pantalla de bloqueo

1. Ajusta una contraseña o un PIN en **Configuración → Seguridad**. Un PIN va de 4 a 8 dígitos, y las credenciales se cifran con bcrypt antes de guardarse.
2. Ajusta el bloqueo automático de 1 minuto a 24 horas. Tras ese periodo de inactividad aparece la pantalla de bloqueo y las notas quedan inaccesibles.
3. El escudo de privacidad se activa cuando la aplicación se oculta, se minimiza, se envía a la bandeja o se cambia a otra, así que el contenido no queda en pantalla.
4. Se genera un código de recuperación para cada credencial. Guárdalo en un sitio seguro, lejos de este ordenador, porque es de un solo uso y se reemplaza al usarse.

Tras cinco intentos erróneos en diez minutos, cada fallo posterior espera 30 segundos, duplicándose hasta 30 minutos. Ese freno se aplica a intentos de contraseña y de recuperación por igual.

## Qué añade el cifrado completo

El cifrado es opcional, desactivado por defecto y solo disponible en Windows. Requiere una contraseña de al menos 12 caracteres. Un PIN no puede activarlo.

- La base de datos, incluidas notas, carpetas, borradores, historial de revisiones y configuración, se cifra con SQLCipher.
- Cada imagen de la carpeta de datos se cifra.
- Cada copia `.cnbak` nueva escrita con el cifrado activado se cifra.
- La clave maestra se protege con Argon2id en dos ranuras independientes, una para tu contraseña y otra para el código de recuperación. Ninguna credencial se guarda, y la contraseña no puede recuperarse desde el archivo de claves.

Activar o desactivar vuelve a cifrar todo el perfil en el mismo sitio y verifica cada imagen antes de que el cambio surta efecto, así que una conversión fallida deja el estado anterior intacto. Conserva una copia de seguridad verificada y suficiente espacio libre para una segunda copia durante la conversión.

## Qué sigue sin cifrarse

El cifrado no cubre las copias `.json` simples hechas antes de activarlo, las exportaciones Markdown y HTML, el portapapeles ni nada en pantalla mientras la aplicación está desbloqueada. Las copias programadas hechas con la aplicación bloqueada se omiten en lugar de escribirse sin cifrar.

Ese límite es la parte honesta. Una aplicación bloqueada con archivos sin cifrar sigue siendo legible desde el disco. Un perfil cifrado no lo es, y perder la contraseña y el código de recuperación significa perder el acceso.

## ¿Cuál necesitas?

- Usa una contraseña y bloqueo automático cuando el riesgo sea alguien sentado en el PC mientras te alejas. El escudo de privacidad y el bloqueo automático cubren eso.
- Usa cifrado completo cuando el riesgo sean los archivos mismos: un PC compartido, un disco que pueda copiarse o copias de seguridad que salgan de la máquina.
- Guarda el código de recuperación en un sitio seguro y separado del ordenador. Es la única vía de regreso si se pierde la contraseña.
