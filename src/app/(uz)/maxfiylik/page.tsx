import type { Metadata } from 'next'
import { PrivacyPage } from '@/components/privacy-page'
import { CONTENT } from '@/content'

export const metadata: Metadata = {
  title: `${CONTENT.uz.privacy.title} | Ustaxona`,
  description: CONTENT.uz.privacy.description,
  alternates: { canonical: '/maxfiylik', languages: { uz: '/maxfiylik', ru: '/ru/konfidencialnost' } },
}

export default function Page() {
  return <PrivacyPage lang="uz" />
}
