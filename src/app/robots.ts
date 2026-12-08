import type { MetadataRoute } from 'next';
import { getPublicEnv } from '@/lib/config/env';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getPublicEnv().NEXT_PUBLIC_APP_URL.replace(/\/+$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/', '/api/'],
      },
      {
        userAgent: ['Googlebot', 'Bingbot'],
        allow: '/',
        disallow: ['/admin', '/admin/', '/api/'],
      },
    ],
    host: baseUrl,
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
