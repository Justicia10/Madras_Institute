import type { Metadata } from 'next'

import { IntroScene } from '@/components/animation/IntroScene'
import { HomeHero } from '@/components/sections/HomeHero'
import {
  ClosingSection,
  LatestWritingsSection,
  PhilosophySection,
  PillarsSection,
  ProgramsSection,
  TwoSpiritsSection,
} from '@/components/sections/HomeSections'
import { JsonLd } from '@/components/ui/primitives'
import { SITE_DESCRIPTION, SITE_NAME } from '@/content/institution'
import { getFeaturedPost, getLatestPosts, getPrograms } from '@/lib/queries'
import { absoluteUrl } from '@/lib/urls'

export const revalidate = 300

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default async function HomePage() {
  const [programs, featured, latest] = await Promise.all([
    getPrograms(),
    getFeaturedPost(),
    getLatestPosts(5),
  ])

  return (
    <>
      <IntroScene />
      <HomeHero />
      <PhilosophySection />
      <TwoSpiritsSection />
      <PillarsSection />
      <ProgramsSection programs={programs} />
      <LatestWritingsSection featured={featured} posts={latest} />
      <ClosingSection />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': absoluteUrl('/#organization'),
              name: SITE_NAME,
              url: absoluteUrl('/'),
              logo: absoluteUrl('/icons/icon-512.png'),
              description: SITE_DESCRIPTION,
            },
            {
              '@type': 'WebSite',
              '@id': absoluteUrl('/#website'),
              url: absoluteUrl('/'),
              name: SITE_NAME,
              inLanguage: 'id-ID',
              publisher: { '@id': absoluteUrl('/#organization') },
              potentialAction: {
                '@type': 'SearchAction',
                target: `${absoluteUrl('/tulisan')}?q={search_term_string}`,
                'query-input': 'required name=search_term_string',
              },
            },
          ],
        }}
      />
    </>
  )
}
