// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// URLs de la web antigua que siguen en Google. GitHub Pages no permite 301 propios:
// Astro genera una página que redirige al momento a la nueva.
const oldAttractions = {
  'castillos-pequenos': 'castillos-pequenos',
  'castillos-pequeños': 'castillos-pequenos',
  'castillos-grandes': 'castillos-grandes',
  'castillos-agua': 'castillos-acuaticos',
  'castillos-tobogan': 'castillos-tobogan',
  'toro-mecanico': 'toro-mecanico',
  'magos': 'animaciones',
  'animaciones': 'animaciones',
  'fiesta-espuma': 'fiesta-agua',
};
/** @type {Record<string, string>} */
const redirects = {};
for (const base of ['', '/ca', '/en']) {
  redirects[`${base}/atracciones`] = `${base}/`;
  redirects[`${base}/contact`] = `${base}/contacto/`;
  redirects[`${base}/aboutus`] = `${base}/sobre-nosotros/`;
  for (const [from, to] of Object.entries(oldAttractions)) {
    redirects[`${base}/atracciones/${from}`] = `${base}/${to}/`;
  }
}

// https://astro.build/config
export default defineConfig({
  site: 'https://diverpark.net',
  output: 'static',
  // Conserva los espacios entre enlaces y botones contiguos (Astro 7 los elimina por defecto)
  compressHTML: true,
  redirects,

  i18n: {
    locales: ['es', 'ca', 'en'],
    defaultLocale: 'es',
    routing: {
      prefixDefaultLocale: false,
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'es',
        locales: {
          es: 'es-ES',
          ca: 'ca-ES',
          en: 'en-US',
        },
      },
      // El aviso legal lleva noindex: no debe aparecer en el sitemap
      filter: (page) => !page.includes('/aviso-legal'),
    }),
  ],
});