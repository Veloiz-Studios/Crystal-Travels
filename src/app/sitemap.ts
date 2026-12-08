import type { MetadataRoute } from 'next';
import { getPublicEnv } from '@/lib/config/env';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicEnv().NEXT_PUBLIC_APP_URL.replace(/\/+$/, '');
  const now = new Date();

  const entries: Array<{
    path: string;
    changeFrequency: 'daily' | 'weekly' | 'monthly';
    priority: number;
  }> = [
    { path: '', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/book', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/fleet', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/packages', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/services', changeFrequency: 'monthly', priority: 0.85 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.75 },
    { path: '/gallery', changeFrequency: 'weekly', priority: 0.7 },
  ];

  return entries.map((entry) => ({
    url: `${baseUrl}${entry.path}`,
    lastModified: now,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}
