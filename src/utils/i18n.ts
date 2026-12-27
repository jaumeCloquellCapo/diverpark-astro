import es from '../locales/es.json';
import ca from '../locales/ca.json';
import en from '../locales/en.json';

const messages: Record<string, Record<string, unknown>> = { es, ca, en };

function get(obj: Record<string, unknown>, path: string): string | undefined {
  const keys = path.split('.');
  let current: unknown = obj;
  for (const key of keys) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === 'string' ? current : undefined;
}

/** Get translated string. Supports interpolation: t(locale, 'key', 'val0', 'val1') replaces {0}, {1} in the string. */
export function t(locale: string, path: string, ...params: string[]): string {
  const localeMessages = messages[locale] ?? messages.es;
  let out = get(localeMessages as Record<string, unknown>, path) ?? get(messages.es as Record<string, unknown>, path) ?? path;
  params.forEach((p, i) => {
    out = out.replace(new RegExp(`\\{${i}\\}`, 'g'), p);
  });
  return out;
}

/** Lista de textos traducidos (p. ej. secciones o preguntas frecuentes de una página). Vacía si no existe. */
export function tList<T extends Record<string, string>>(locale: string, path: string): T[] {
  let current: unknown = messages[locale] ?? messages.es;
  for (const key of path.split('.')) current = (current as Record<string, unknown> | undefined)?.[key];
  return Array.isArray(current) ? (current as T[]) : [];
}

/** Enlace de WhatsApp con un mensaje de `whatsapp.*` en el idioma de la página. */
export function whatsappLink(locale: string, message: 'general' | 'service' | 'castle', ...params: string[]): string {
  return `https://wa.me/34625458704?text=${encodeURIComponent(t(locale, `whatsapp.${message}`, ...params))}`;
}

/** Base path for current locale: '' for es, '/ca' for ca, '/en' for en. */
export function getBasePath(locale: string): string {
  return locale === 'es' ? '' : `/${locale}`;
}

/**
 * Full path for a route in the current locale. path should be '' for home or '/contacto', etc.
 * Siempre con barra final, igual que la URL canónica: sin ella GitHub Pages responde con un 301.
 */
export function switchLocalePath(basePath: string, path: string): string {
  const route = path.replace(/^\/+|\/+$/g, '');
  return route ? `${basePath}/${route}/` : `${basePath}/`;
}
