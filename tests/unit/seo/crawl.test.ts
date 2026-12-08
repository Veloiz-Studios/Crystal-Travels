import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';

describe('SEO & Bot Crawling metadata routes', () => {
  it('robots allows public routes while blocking admin and api endpoints', () => {
    const config = robots();
    expect(config.sitemap).toContain('/sitemap.xml');
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    expect(rules[0]?.allow).toBe('/');
    expect(rules[0]?.disallow).toEqual(expect.arrayContaining(['/admin', '/api/']));
  });

  it('sitemap includes all public routes cleanly', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.endsWith('/services'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/fleet'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/packages'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/book'))).toBe(true);
    expect(urls.some((u) => u.includes('/admin'))).toBe(false);
  });
});
