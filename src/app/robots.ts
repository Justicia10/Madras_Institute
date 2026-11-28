import type { MetadataRoute } from 'next'

import { absoluteUrl, getSiteUrl } from '@/lib/urls'

export default function robots(): MetadataRoute.Robots {
  const isProduction = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : true
  return {
    rules: isProduction
      ? [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/next', '/offline'] }]
      : // Deployment preview tidak boleh diindeks.
        [{ userAgent: '*', disallow: '/' }],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: getSiteUrl(),
  }
}
