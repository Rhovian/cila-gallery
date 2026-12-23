import type { APIRoute } from 'astro';
import { collections, rooms } from '~/content';
import { workUrl, worksOf } from '~/content/catalogue';

export const GET: APIRoute = ({ site }) => {
  const paths = [
    '/', '/gallery/', '/about/', '/cv/', '/contact/',
    ...collections.flatMap((c) => [`/gallery/${c.id}/`, ...worksOf(c).map((w) => workUrl(c, w.id))]),
    ...rooms.map((r) => `/gallery/${r.id}/room/`)
  ];
  const urls = paths.map((path) => `<url><loc>${new URL(path, site)}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
};
