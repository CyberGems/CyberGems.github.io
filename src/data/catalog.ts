import type { CyberApp, Lang, LocalizedText } from './apps';

export const catalogGroups = [
  { id: 'all', label: { en: 'All apps', es: 'Todas las aplicaciones' } },
  { id: 'productivity', label: { en: 'Productivity', es: 'Productividad' } },
  { id: 'media', label: { en: 'Capture & media', es: 'Capturas y contenido' } },
  { id: 'system', label: { en: 'System & security', es: 'Sistema y seguridad' } },
];

const tasks: Record<string, { group: string; label: LocalizedText }> = {
  cybersnap: { group: 'media', label: { en: 'Screen capture', es: 'Capturas de pantalla' } },
  cybermanager: { group: 'system', label: { en: 'PC performance', es: 'Rendimiento del PC' } },
  cybertray: { group: 'productivity', label: { en: 'Quick access', es: 'Accesos rápidos' } },
  cyberfeeds: { group: 'media', label: { en: 'RSS & reading', es: 'RSS y lectura' } },
  cybernotes: { group: 'productivity', label: { en: 'Notes & ideas', es: 'Notas e ideas' } },
  cyberpaste: { group: 'productivity', label: { en: 'Clipboard history', es: 'Historial del portapapeles' } },
  cyberwall: { group: 'system', label: { en: 'Firewall', es: 'Firewall' } },
  cyberviewer: { group: 'media', label: { en: 'Images & editing', es: 'Imágenes y edición' } },
  cyberlauncher: { group: 'productivity', label: { en: 'App launcher', es: 'Lanzador de aplicaciones' } },
  cyberclock: { group: 'productivity', label: { en: 'Clock & timers', es: 'Reloj y temporizadores' } },
  cyberpdf: { group: 'productivity', label: { en: 'PDF reader', es: 'Lector de PDF' } },
};

export function appTask(slug: string) {
  return tasks[slug] ?? { group: 'other', label: { en: 'Windows tool', es: 'Herramienta para Windows' } };
}

const keywords: Record<string, LocalizedText> = {
  cybersnap: { en: 'record screen screenshot capture video screen recorder', es: 'grabar pantalla captura de pantalla grabación vídeo pantallazo' },
  cyberpaste: { en: 'copy paste clipboard history OCR', es: 'copiar pegar portapapeles historial OCR' },
  cyberviewer: { en: 'photos pictures image viewer', es: 'fotos fotografías visor de imágenes' },
  cyberwall: { en: 'block internet network connections firewall', es: 'bloquear internet red conexiones cortafuegos' },
  cyberclock: { en: 'alarm timer stopwatch', es: 'alarma temporizador cronómetro' },
  cybernotes: { en: 'write sticky notes', es: 'escribir notas adhesivas apuntes' },
  cybermanager: { en: 'slow PC task manager', es: 'PC lento administrador de tareas' },
  cyberlauncher: { en: 'launch programs commands', es: 'ejecutar programas comandos' },
  cyberfeeds: { en: 'read news feeds', es: 'leer noticias fuentes' },
  cybertray: { en: 'tray shortcuts favorites', es: 'bandeja accesos directos favoritos' },
  cyberpdf: { en: 'read pdf documents viewer annotate highlight bookmark print', es: 'leer pdf documentos visor anotar resaltar marcador imprimir' },
};

export function searchFields(app: CyberApp, lang: Lang) {
  return {
    'data-search': [app.name, appTask(app.slug).label[lang], keywords[app.slug]?.[lang], app.tagline[lang]].join(' '),
    'data-features': [app.stack, app.license, app.winget, ...app.features.map(feature => feature[lang])].join('\n'),
  };
}

export function portableLabel(name: string) {
  return 'Portable (.' + name.split('.').pop()?.toLowerCase() + ')';
}
