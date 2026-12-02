import type { MetadataRoute } from 'next';
import { getPublicEnv } from '@/lib/config/env';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicEnv().NEXT_PUBLIC_APP_URL.replace(/\/+$/, '');
  const routes = ['', '/services', '/fleet', '/packages', '/gallery', '/about', '/contact', '/book'];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' || route === '/book' ? 1.0 : 0.8,
  }));
}
