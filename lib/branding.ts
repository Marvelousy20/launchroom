import type { Metadata } from 'next'

export const SITE_NAME = 'Lauunchroom'
export const SITE_URL = 'https://lauunchroom.com'
export const SUPPORT_EMAIL = 'support@lauunchroom.com'

export function publicMetadata(path: string, title: string, description: string): Metadata {
  const pageTitle = title === SITE_NAME ? SITE_NAME : `${title} · ${SITE_NAME}`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: pageTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      type: 'website',
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: ['/opengraph-image'],
    },
  }
}

export const privateMetadata: Metadata = {
  robots: { index: false, follow: false },
}
