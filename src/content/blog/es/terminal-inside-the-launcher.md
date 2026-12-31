---
title: 'Una terminal dentro del lanzador: busca primero, ejecuta después'
description: 'Abrir una terminal para ejecutar un comando cuesta tres pasos. Una terminal integrada con sesiones persistentes de PowerShell y CMD mantiene el comando junto a la búsqueda.'
category: 'productivity'
published: 2026-12-28
updated: 2026-12-28
readingTime: 5
keywords:
  - terminal
  - PowerShell
  - terminal de lanzador
  - paleta de comandos
  - CyberLauncher
featured: false
app: cyberlauncher
image: '/screenshots/cyberlauncher/terminal-es.webp'
imageAlt: 'Terminal Cyber integrada en CyberLauncher ejecutando comandos de PowerShell y pruebas dentro del espacio de trabajo.'
---

Abrir una terminal para ejecutar un comando cuesta tres pasos: encontrar la terminal, abrirla y escribir. El propio comando es la parte fácil. Una terminal dentro del lanzador elimina los dos primeros pasos, así que la búsqueda y el comando se quedan en la misma ventana.

CyberLauncher incluye un Cyber Terminal con sesiones persistentes de PowerShell y CMD. Todo lo escrito va a la shell, exactamente como en una ventana independiente, con historial nativo y funciones de la shell.

## Ábrela sin salir del lanzador

1. Pulsa `Ctrl+J`, haz clic en el botón de terminal de la barra superior, abre **Más opciones → Terminal Cyber** o encuéntrala en la paleta de comandos con `Ctrl+K`.
2. Ciérrala con `Ctrl+J` de nuevo, o con `Alt+Q`.

## Cambia de shell sin perder el historial

- Pulsa `Alt+1` para PowerShell y `Alt+2` para CMD, o cambia desde la barra de herramientas. Cada sesión conserva su propio historial, y la shell recuerda lo que escribiste.
- `↑` y `↓` recorren el historial nativo, `Alt+I` interrumpe el comando en primer plano y `Alt+C` y `Alt+V` copian y pegan.
- `Alt+O` abre la carpeta de la sesión en el Explorador, y `Alt+E` abre una terminal externa en la carpeta actual.
- `Alt+L` limpia la pantalla, `Alt+R` reinicia una sesión terminada y `Esc` envía Escape a la shell.

## Úsala para trabajo real

```
notepad
calc
dir
git status
```

Estos se ejecutan exactamente como en una ventana independiente de PowerShell o CMD, con tuberías, scripts por lotes y programas interactivos admitidos. Un comando que ejecutas cada día se queda a un atajo en lugar de a una aplicación.

## Mantén la terminal ordenada

- Las sesiones persisten, así que un comando largo no pierde su salida al cambiar de vista.
- Cierra la terminal para volver a la búsqueda, y el estado de búsqueda sigue ahí cuando vuelves.
- Usa la terminal para comandos rápidos y el índice de archivos para encontrar archivos, así cada herramienta hace lo que le viene bien.

## Antes de depender de ella

1. Confirma la shell que necesitas. PowerShell y CMD se comportan distinto, y la sesión recuerda cuál elegiste.
2. Prueba un comando que conoces, como `dir`, antes de escribir algo destructivo.
3. Mantén el lanzador visible al ejecutar algo que necesitas vigilar, y usa Ocultar al perder el foco solo cuando quieres que desaparezca.

Una terminal que vive en el lanzador convierte una tarea de tres pasos en uno. Busca primero, ejecuta después, y el comando se queda donde lo encontraste.
