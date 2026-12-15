import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/branding'

const paths = ['', '/features', '/how-it-works', '/pricing', '/about', '/contact', '/privacy', '/terms']

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-15')
  return paths.map((path) => ({
    url: `${SITE_URL}${path || '/'}`,
    lastModified,
  }))
}
