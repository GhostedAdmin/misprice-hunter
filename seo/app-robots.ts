// READY TO DEPLOY — copy this file to: app/robots.ts
// Generates /robots.txt. Allows all crawlers; keeps /api/ out of search.
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
    sitemap: 'https://misprice-hunter.vercel.app/sitemap.xml',
  };
}
