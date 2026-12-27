import { readdir } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { getWebpWidths, publicFile, webpParam } from '../../utils/images';

/** Genera en el build las versiones WebP de las fotos de `public/images`. */
export const getStaticPaths = (async () => {
  const files = await readdir(publicFile('/images'), { recursive: true });
  // Los `imgi_*` de general/ son copias que no usa ninguna página
  const sources = files.filter((f) => /\.jpe?g$/i.test(f) && !f.includes('imgi_')).map((f) => `/images/${f}`);
  const paths = await Promise.all(
    sources.map(async (src) =>
      (await getWebpWidths(src)).map((width) => ({ params: { file: webpParam(src, width) }, props: { src, width } }))
    )
  );
  return paths.flat();
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { src, width } = props as { src: string; width: number };
  const webp = await sharp(publicFile(src)).rotate().resize({ width }).webp({ quality: 75 }).toBuffer();
  return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp' } });
};
