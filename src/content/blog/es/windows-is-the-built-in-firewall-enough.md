---
title: '¿Basta con el Firewall de Windows? Reglas por aplicación y denegación por defecto'
description: 'El Firewall de Windows bloquea puertos, pero no pregunta qué programa se conecta. La denegación por defecto por aplicación cambia eso y mantiene los servicios básicos.'
category: 'security'
published: 2026-12-31
updated: 2026-12-31
readingTime: 5
keywords:
  - Firewall de Windows
  - firewall de denegación por defecto
  - firewall por aplicación
  - CyberWall
  - reglas de firewall
featured: false
app: cyberwall
image: '/screenshots/cyberwall/main-es.webp'
imageAlt: 'Panel Firewall de CyberWall con interruptor verde de Protección Activa, gráfico de tráfico en vivo de 60 s, grupos de reglas Permitidas y Bloqueadas, banderas por país y consumo activo.'
---

El Firewall de Windows protege tu PC desde hace años y no está roto. Bloquea las conexiones entrantes por defecto, permite los servicios que Windows necesita y mantiene el sistema operativo utilizable desde el primer día. Para el uso diario habitual, eso es suficiente.

El problema aparece cuando haces otra pregunta: ¿qué programas de esta máquina pueden llegar a internet y desde cuándo? Las reglas por puerto y protocolo responden mal a esa pregunta. Un navegador, un instalador, un actualizador silencioso y una descarga nueva pueden usar el mismo puerto, así que una regla que confía en el puerto confía en todos los programas que lo usan.

## El Firewall integrado no está roto

Windows Firewall ya hace el trabajo pesado. Filtra el tráfico, resiste los reinicios y no necesita ningún componente de terceros para funcionar. Lo que no hace es decidir por aplicación. Sus reglas se escriben para puertos, protocolos y rutas de programa que configuras tú, y la mayoría de la gente nunca las escribe.

Esa es la diferencia real entre un firewall que existe y un firewall sobre el que puedes razonar. La denegación por defecto por aplicación traslada la decisión del puerto al programa y te pregunta cuando aparece algo nuevo.

## Qué cambia con la denegación por defecto

La denegación por defecto invierte la opción inicial. En lugar de permitir el tráfico hasta que una regla diga lo contrario, los programas desconocidos quedan bloqueados hasta que autorizas ese ejecutable concreto. El cambio es práctico en cuatro puntos:

- Un programa nuevo no llega a internet solo por ejecutarse. Tiene que ganarse el acceso, una vez, con una decisión que tomas tú.
- Ves el intento. El aviso nombra el programa, su ruta y el destino, así que la decisión es informada y no automática.
- Las reglas quedan ligadas al ejecutable. Dos programas con el mismo nombre de archivo no se sobrescriben entre sí, porque cada regla lleva un hash de la ruta completa.
- Al desactivar la protección, se restaura tu directiva original en lugar de dejar la máquina bloqueada.

## Windows Firewall bloquea primero, CyberWall decide

[CyberWall](/es/apps/cyberwall/) no sustituye al Firewall de Windows. Usa el motor de filtrado que ya viene con Windows y aplica cada decisión como una regla del Firewall avanzado de Windows.

1. Una aplicación intenta conectarse y el Firewall de Windows bloquea el intento.
2. CyberWall detecta el intento bloqueado mediante eventos de descarte de WFP y comprueba si ya existe una regla para ese ejecutable.
3. Si no existe regla, aparece un aviso con la identidad de la aplicación, la dirección remota y la dirección de la conexión.
4. Tu respuesta se convierte en una regla del Firewall de Windows. Permitir siempre y Bloquear guardan una regla persistente. Permitir una vez concede acceso durante unos 10 minutos. Descartar el aviso, o dejarlo caducar, no guarda ninguna regla.

Como la decisión es una regla del Firewall de Windows, sobrevive a un reinicio de CyberWall y puede inspeccionarse en la interfaz de Windows. No hay ningún filtro WFP personalizado ni ningún controlador de kernel de terceros que instalar.

## Por qué DNS, DHCP, NTP y loopback siguen permitidos

Un firewall estricto que rompa la resolución de nombres sería inutilizable. CyberWall mantiene las reglas básicas de los servicios mientras la protección está activa:

- **DNS (puerto 53)** para resolver los nombres en direcciones.
- **DHCP (puertos 67 y 68)** para que la máquina pueda obtener una dirección en una red.
- **NTP (puerto 123)** para mantener el reloj sincronizado.
- **Loopback (127.0.0.0/8 y ::1)** para que los servicios locales puedan hablar entre sí.

Estas reglas permanecen también cuando se desactiva la protección. Windows necesita una regla de permiso explícita para el tráfico de loopback, así que eliminarlas rompería las aplicaciones que hablan con `127.0.0.1` mientras se desactiva el filtro.

## Qué enfoque encaja con tu PC

El Firewall integrado encaja bien si confías en todos los programas que instalas y apenas cambias lo que se ejecuta en la máquina. La denegación por defecto por aplicación encaja mejor cuando aparece software nuevo con frecuencia, cuando quieres saber qué programa llama a casa o cuando prefieres decidir una vez y mantener la decisión.

- Usa el Firewall integrado por sí solo si tu conjunto de software es estable y nunca quieres avisos.
- Usa un firewall por aplicación si instalas con frecuencia, pruebas software o trabajas con herramientas que se conectan en segundo plano.
- Mantén los dos. La capa por aplicación decide por ejecutable, y el Firewall de Windows lo aplica.

Si quieres ver cómo funciona un aviso en la práctica, lee [cómo leer un aviso de conexión de CyberWall](/es/blog/how-to-read-a-cyberwall-connection-prompt/). La versión corta: nada se guarda hasta que respondes, y ignorar un aviso deja la aplicación bloqueada en lugar de permitirla en silencio.
