---
title: 'Por qué CyberWall necesita administrador (y no usa controlador de kernel)'
description: 'CyberWall pide Administrador porque cambiar la directiva del firewall es privilegiado. Filtra con WFP y aplica reglas como entradas del Firewall de Windows.'
category: 'security'
published: 2026-12-31
updated: 2026-12-31
readingTime: 5
keywords:
  - CyberWall administrador
  - Windows Filtering Platform
  - WFP
  - controlador de kernel
  - reglas de Firewall de Windows
featured: false
app: cyberwall
image: '/screenshots/cyberwall/settings-es.webp'
imageAlt: 'Pestaña Configuración de CyberWall con la sección General y apariencia, idioma de la interfaz, tarjetas de tema, diez muestras de acento y controles de configuración rápida.'
---

La primera ejecución de CyberWall pide permisos de Administrador, y esa petición es la parte que menos confianza inspira. Merece la pena entenderla antes de hacer clic en nada, porque el motivo es mecánico y no de conveniencia.

CyberWall cambia la directiva del firewall de todos los perfiles de Windows mientras la protección está activa. Esa operación es privilegiada por diseño en Windows, y un programa que no puede hacerla no puede filtrar nada. Pedir una vez, al inicio, es la versión honesta de esa restricción.

## Por qué CyberWall pide Administrador

Tres cosas requieren elevación, y las tres se refieren al firewall en sí:

- **Cambiar la directiva de perfil.** Mientras la protección está activa, todos los perfiles quedan en bloquear entrada y bloquear salida, para que los programas desconocidos se detengan antes de llegar a la red.
- **Aplicar reglas por aplicación.** Cada decisión que tomas se convierte en una regla del Firewall avanzado de Windows, y crear esas reglas necesita permisos de administrador.
- **Activar la subcategoría de auditoría.** Los eventos de descarte de WFP solo llegan mientras la subcategoría de auditoría de Seguridad está activada, y ese interruptor también es privilegiado.

Si CyberWall se ejecutara sin elevación, podría mostrarte una ventana amable y no hacer nada. Los permisos de administrador son lo que hace real el filtrado.

## Sin controlador de kernel, por diseño

La mayoría de los firewalls instala un controlador de kernel para ver el tráfico pronto. CyberWall no lo hace. Trabaja en dos niveles que ya existen en Windows:

- **Nivel de kernel: WFP.** CyberWall lee los eventos de descarte de WFP, incluidos los eventos de auditoría que registra el Firewall de Windows al bloquear una conexión. La detección es en tiempo real y alcanza a programas de línea de comandos de vida corta como `git`, `curl`, `dotnet` y `ssh` en milisegundos.
- **Nivel de usuario: Firewall avanzado de Windows.** Cada decisión se aplica como una regla en el firewall integrado, con `netsh` y PowerShell como respaldo. No hay ningún filtro WFP personalizado que instalar ni nada que desinstalar del kernel.

Un respaldo de sondeo TCP cubre los casos en que se pierde un evento, así que un programa que se conecta y se desconecta rápido también se detecta. El compromiso es deliberado: sin controlador hay menos superficie para que un fallo derribe todo el sistema, y cada regla sigue siendo visible en la interfaz del Firewall de Windows.

## Qué cambia mientras la protección está activa

Mientras la protección funciona, la subcategoría de auditoría que alimenta los eventos de descarte está activada y la directiva de perfil queda en bloquear. Ambas se restauran cuando CyberWall se detiene, de modo que el registro de Seguridad no sigue creciendo después.

Las reglas básicas de los servicios son la excepción. DNS, DHCP, NTP y loopback siguen permitidos, y esas reglas permanecen incluso cuando se desactiva la protección, porque Windows necesita una regla de permiso explícita para el tráfico de loopback. Eliminarlas rompería las aplicaciones que hablan con `127.0.0.1` mientras se desactiva el filtro.

## Si CyberWall se detiene de forma inesperada

Una directiva de denegación por defecto es una configuración persistente de Windows, así que un fallo podría dejar la máquina sin conexión. CyberWall se protege de eso con una tarea programada llamada **CyberWall Recovery**:

- La tarea comprueba un archivo de latido cada dos minutos mientras la protección está activa.
- Si CyberWall se está ejecutando, la tarea no hace nada.
- Si CyberWall se detuvo de forma inesperada, la tarea restaura una directiva utilizable, bloquear entrada y permitir salida, y elimina las reglas de bloqueo y Killswitch que quedaran.
- La tarea se desarma cuando CyberWall se cierra con normalidad, de modo que nunca interfiere con un apagado normal.

Si la restauración no puede confirmarse, la tarea permanece armada y vuelve a intentarlo, y se te avisa en el siguiente inicio en lugar de dejarte con una máquina que no llega a internet sin que lo sepas.

## Modo normal o modo de servicio de Windows

La mayoría de la gente ejecuta CyberWall como una aplicación normal. Pide Administrador a través de UAC al inicio y el filtrado funciona mientras la aplicación está abierta.

Existe un modo de servicio de Windows para las máquinas donde el filtrado debe sobrevivir a la sesión del usuario. El servicio se ejecuta como SYSTEM y se encarga del trabajo de filtrado, de modo que la aplicación no necesita estar abierta para que la directiva se mantenga. Es una decisión deliberada para máquinas compartidas o desatendidas, no un requisito para el uso diario.

Para saber qué hacer cuando aparece un aviso, lee [cómo leer un aviso de conexión de CyberWall](/es/blog/how-to-read-a-cyberwall-connection-prompt/). La versión corta es que el aviso es donde el permiso de Administrador se convierte en una decisión que controlas tú.
