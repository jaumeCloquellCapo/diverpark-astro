import path from 'node:path';
import sharp from 'sharp';

/** Anchos (px) de las versiones WebP. Nunca se amplía por encima del original. */
const WIDTHS = [400, 800, 1200];

/** Ruta en disco de una imagen de `public/`, a partir de su URL (`/images/...`). */
export function publicFile(src: string): string {
  return path.join(process.cwd(), 'public', src);
}

/** Anchos disponibles para una imagen: los estándar menores que el original, y el propio original si es pequeño. */
export async function getWebpWidths(src: string): Promise<number[]> {
  const { width = 0 } = await sharp(publicFile(src)).metadata();
  const widths = WIDTHS.filter((w) => w < width);
  if (width <= WIDTHS[WIDTHS.length - 1]) widths.push(width);
  return widths;
}

/** `/images/a/foto.jpg` + 400 → `a/foto-400` (parámetro de la ruta /images-webp/[...file].webp). */
export function webpParam(src: string, width: number): string {
  return src.replace(/^\/images\//, '').replace(/\.jpe?g$/i, '') + `-${width}`;
}

export async function getWebpSrcset(src: string): Promise<string> {
  const widths = await getWebpWidths(src);
  return widths.map((w) => `${encodeURI(`/images-webp/${webpParam(src, w)}.webp`)} ${w}w`).join(', ');
}
