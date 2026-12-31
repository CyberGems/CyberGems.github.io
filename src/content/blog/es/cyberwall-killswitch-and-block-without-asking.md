---
title: 'Killswitch y Bloquear sin preguntar: cuando CyberWall deja de preguntar'
description: 'Preguntar para conectar, Bloquear sin preguntar, Killswitch y Desactivado son cuatro niveles de control. Descubre cuándo el silencio es mejor que un aviso.'
category: 'security'
published: 2026-12-31
updated: 2026-12-31
readingTime: 5
keywords:
  - killswitch CyberWall
  - bloquear sin preguntar
  - modos de firewall
  - denegación por defecto
  - bloqueo total
featured: false
app: cyberwall
image: '/screenshots/cyberwall/alerts-es.webp'
imageAlt: 'Alertas flotantes sin permiso de CyberWall mostrando un aviso de primera actividad de red, una alerta de autobloqueo con el botón Permitir este programa y un stack del monitor de aplicaciones con cambio de versión e internet restablecido.'
---

Preguntar para conectar es el valor por defecto porque los avisos son útiles. Te dicen qué quiere hacer un programa antes de permitirlo. Pero un aviso en mitad de un juego a pantalla completa o de una presentación es el peor momento posible para tomar una decisión de firewall.

CyberWall tiene cuatro modos, y se diferencian en una sola cosa: si los programas desconocidos tienen oportunidad de preguntar. El modo no cambia lo que pueden hacer los programas permitidos. Cambia si los programas desconocidos quedan bloqueados en silencio o reciben primero un aviso.

## Los cuatro modos en resumen

| Modo | Qué reciben los programas desconocidos | Qué reciben los programas permitidos |
|---|---|---|
| Preguntar para conectar | Un aviso y luego tu decisión | Acceso normal |
| Bloquear sin preguntar | Bloqueo silencioso, sin aviso | Acceso normal |
| Killswitch | Bloqueo total, sin aviso | Sin acceso |
| Desactivado | Sin filtrado | Acceso normal |

El selector de modo está en la barra de herramientas de la ventana principal. El menú de la bandeja solo activa o desactiva la protección, así que un cambio de modo es siempre una acción deliberada en la ventana principal.

## Preguntar para conectar: el valor diario

Este es el modo para el trabajo normal. Un programa sin regla te avisa y tu respuesta se convierte en una regla. Permitir siempre y Bloquear son persistentes. Permitir una vez dura unos 10 minutos. Descartar un aviso, o dejarlo caducar, no guarda ninguna regla y deja la aplicación bloqueada hasta que decidas.

Usa este modo cuando instalas software, pruebas algo nuevo o simplemente quieres saber qué está haciendo un programa en línea. Es el único modo que mantiene la decisión en tus manos.

## Bloquear sin preguntar: horas tranquilas

Bloquear sin preguntar es el modo para cuando los avisos serían molestos. Los programas desconocidos quedan bloqueados en silencio, mientras que todos los programas que ya has permitido siguen funcionando con normalidad.

- Durante un juego o una presentación, cuando un aviso rompería la inmersión o una sesión a pantalla completa.
- Mientras estás fuera del escritorio y no quieres que se acumule una lista de avisos esperando por ti.
- Cuando pruebas si un programa nuevo necesita realmente la red.

Vuelve a Preguntar para conectar cuando vuelvas. Cualquier programa que necesitara acceso durante el periodo de silencio volverá a avisarte, y podrás decidir entonces con toda la información.

## Killswitch: bloqueo total

Killswitch bloquea todo el tráfico de red, incluidos los programas que ya has permitido. No se muestran avisos y no hay nada que decidir. Es una herramienta de emergencia, no un modo diario.

- Úsalo cuando sospechas que algo va mal y quieres sacar la máquina de la red de inmediato.
- Úsalo antes de entregar el PC a otra persona o mientras limpias una instalación sospechosa.
- Sal de él volviendo a otro modo en la ventana principal. Tus reglas siguen ahí cuando regreses.

Killswitch es el ajuste más fuerte que ofrece CyberWall, y el más fácil de entender mal. No bloquea solo los programas desconocidos. Bloquea todo, así que un navegador, un actualizador y tu cliente de correo dejan de funcionar hasta que sales del modo.

## Desactivar la protección restaura tu directiva

Desactivar la protección no es lo mismo que olvidar tus reglas. Al desactivarla, CyberWall restaura la directiva de perfil original y elimina las reglas por aplicación que aplicó, de modo que un programa que bloqueaste no quede bloqueado por accidente.

La restauración se aplica en un orden fijo y luego se verifica:

1. Primero se restaura el acceso saliente en todos los perfiles, para que la máquina pueda volver a llegar a internet de inmediato.
2. Encima se aplica la acción entrante que se capturó al activar la protección.
3. La directiva efectiva se lee de nuevo a través de la API del firewall y se comprueba.

Si la restauración no puede confirmarse, se conservan las reglas de aplicación en lugar de adivinar, y el fallo se comunica en el siguiente inicio. Las reglas básicas de DNS, DHCP, NTP y loopback permanecen en cualquier caso.

Para entender por qué la aplicación necesita permisos de administrador para hacer todo esto de forma segura, lee [por qué CyberWall necesita administrador](/es/blog/why-cyberwall-needs-administrator/). La versión corta es que cambiar la directiva del firewall es una operación privilegiada y CyberWall prefiere preguntarte una vez antes que adivinar.
