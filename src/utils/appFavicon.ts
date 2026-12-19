import path from 'node:path';
import sharp from 'sharp';
import type { CyberApp } from '../data/apps';

export interface AppFavicon {
  href: string;
  sizes: string;
}

/**
 * Returns the app's official icon as a favicon, using its intrinsic size.
 * An unreadable icon falls back to the generic CyberGems favicon.
 */
export async function getAppFavicon(app: CyberApp | undefined): Promise<AppFavicon | undefined> {
  if (!app?.icon) return undefined;
  try {
    const iconPath = path.resolve('public', app.icon.replace(/^\/+/, ''));
    const { width, height } = await sharp(iconPath).metadata();
    if (!width || !height) return undefined;
    return { href: app.icon, sizes: `${width}x${height}` };
  } catch {
    return undefined;
  }
}
